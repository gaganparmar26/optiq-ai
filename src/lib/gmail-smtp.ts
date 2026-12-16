import { randomUUID } from "node:crypto";
import { connect as tlsConnect, type TLSSocket } from "node:tls";

export type GmailMessageContent = {
  subject: string;
  text: string;
  html: string;
};

export class GmailSmtpError extends Error {
  readonly smtpCode?: number;

  constructor(message: string, smtpCode?: number) {
    super(message);
    this.name = "GmailSmtpError";
    this.smtpCode = smtpCode;
  }
}

type SmtpReply = {
  code: number;
};

type ReplyWaiter = {
  resolve: (reply: SmtpReply) => void;
  reject: (error: Error) => void;
};

class GmailSmtpConnection {
  private input = "";
  private responseLines: string[] = [];
  private readonly replies: SmtpReply[] = [];
  private readonly waiters: ReplyWaiter[] = [];
  private failure: Error | null = null;

  constructor(private readonly socket: TLSSocket) {
    socket.setTimeout(20_000);
    socket.on("data", (chunk: Buffer) => this.consume(chunk.toString("utf8")));
    socket.on("error", (error: Error) => this.fail(error));
    socket.on("timeout", () => {
      const error = new GmailSmtpError("Gmail SMTP connection timed out.");
      this.fail(error);
      socket.destroy(error);
    });
    socket.on("close", () => {
      if (!this.failure) {
        this.fail(new GmailSmtpError("Gmail SMTP connection closed."));
      }
    });
  }

  private consume(chunk: string) {
    this.input += chunk;
    let lineEnd = this.input.indexOf("\r\n");

    while (lineEnd !== -1) {
      const line = this.input.slice(0, lineEnd);
      this.input = this.input.slice(lineEnd + 2);

      if (/^\d{3}[ -]/.test(line)) {
        this.responseLines.push(line);

        if (/^\d{3} /.test(line)) {
          const reply: SmtpReply = {
            code: Number(line.slice(0, 3)),
          };
          this.responseLines = [];
          const waiter = this.waiters.shift();

          if (waiter) {
            waiter.resolve(reply);
          } else {
            this.replies.push(reply);
          }
        }
      }

      lineEnd = this.input.indexOf("\r\n");
    }
  }

  private fail(error: Error) {
    if (this.failure) return;
    this.failure = error;
    for (const waiter of this.waiters.splice(0)) {
      waiter.reject(new GmailSmtpError("Gmail SMTP connection failed."));
    }
  }

  async waitUntilSecure() {
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        this.socket.off("secureConnect", onSecure);
        this.socket.off("error", onError);
        this.socket.off("close", onClose);
      };
      const onSecure = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new GmailSmtpError("Could not establish a secure Gmail SMTP connection."));
      };
      const onClose = () => {
        cleanup();
        reject(new GmailSmtpError("Gmail SMTP connection closed before TLS setup completed."));
      };

      this.socket.once("secureConnect", onSecure);
      this.socket.once("error", onError);
      this.socket.once("close", onClose);
    });
  }

  async readReply(): Promise<SmtpReply> {
    const queued = this.replies.shift();
    if (queued) return queued;
    if (this.failure) {
      throw new GmailSmtpError("Gmail SMTP connection failed.");
    }

    return new Promise<SmtpReply>((resolve, reject) => {
      this.waiters.push({ resolve, reject });
    });
  }

  private async write(value: string) {
    await new Promise<void>((resolve, reject) => {
      this.socket.write(value, (error?: Error | null) => {
        if (error) reject(new GmailSmtpError("Could not write to the Gmail SMTP connection."));
        else resolve();
      });
    });
  }

  async command(command: string, expectedCodes: number[], step: string) {
    if (/[\r\n]/.test(command)) {
      throw new GmailSmtpError("Invalid SMTP command.");
    }

    await this.write(command + "\r\n");
    const reply = await this.readReply();

    if (!expectedCodes.includes(reply.code)) {
      throw new GmailSmtpError(
        `Gmail SMTP rejected ${step} (code ${reply.code}).`,
        reply.code
      );
    }

    return reply;
  }

  async sendMessage(message: string) {
    await this.write(message + "\r\n.\r\n");
    const reply = await this.readReply();

    if (reply.code !== 250) {
      throw new GmailSmtpError(
        `Gmail SMTP rejected the email content (code ${reply.code}).`,
        reply.code
      );
    }
  }

  close() {
    this.socket.end();
  }

  destroy() {
    this.socket.destroy();
  }
}

function wrapBase64(value: string): string {
  const encoded = Buffer.from(value, "utf8").toString("base64");
  return encoded.match(/.{1,76}/g)?.join("\r\n") ?? "";
}

function dotStuff(value: string): string {
  return value.replace(/(^|\r\n)\./g, "$1..");
}

export function buildGmailMimeMessage(
  from: string,
  to: string,
  content: GmailMessageContent
): string {
  if (!from || /[\r\n<>]/.test(from) || !to || /[\r\n<>]/.test(to)) {
    throw new GmailSmtpError("A valid sender and recipient email address are required.");
  }

  const boundary = "optiq-ai-" + randomUUID();
  const subject = wrapBase64(content.subject);
  const text = wrapBase64(content.text);
  const html = wrapBase64(content.html);

  const message = [
    `From: Optiq AI <${from}>`,
    `To: ${to}`,
    `Subject: =?UTF-8?B?${subject}?=`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    `Date: ${new Date().toUTCString()}`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    text,
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    html,
    `--${boundary}--`,
    "",
  ].join("\r\n");

  return dotStuff(message);
}

export async function sendGmailSmtpMessage(
  to: string,
  content: GmailMessageContent
): Promise<void> {
  const username = process.env.GMAIL_USER?.trim();
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

  if (!username || !appPassword) {
    throw new GmailSmtpError("GMAIL_USER and GMAIL_APP_PASSWORD are required.");
  }

  if (
    !/^[^\s<>()[\]\\,;:"]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(username) ||
    /[\r\n]/.test(appPassword) ||
    appPassword.length < 12 ||
    !to ||
    /[\r\n<>]/.test(to)
  ) {
    throw new GmailSmtpError("Gmail sender credentials or recipient address are invalid.");
  }

  const socket = tlsConnect({
    host: "smtp.gmail.com",
    port: 465,
    servername: "smtp.gmail.com",
    rejectUnauthorized: true,
    minVersion: "TLSv1.2",
  });
  const connection = new GmailSmtpConnection(socket);

  try {
    await connection.waitUntilSecure();

    const greeting = await connection.readReply();
    if (greeting.code !== 220) {
      throw new GmailSmtpError(
        `Gmail SMTP greeting failed (code ${greeting.code}).`,
        greeting.code
      );
    }

    await connection.command("EHLO optiq-ai.local", [250], "EHLO");
    await connection.command("AUTH LOGIN", [334], "authentication");
    await connection.command(Buffer.from(username, "utf8").toString("base64"), [334], "username");
    await connection.command(Buffer.from(appPassword, "utf8").toString("base64"), [235], "App Password");
    await connection.command(`MAIL FROM:<${username}>`, [250], "sender");
    await connection.command(`RCPT TO:<${to}>`, [250, 251], "recipient");
    await connection.command("DATA", [354], "message data");

    const message = buildGmailMimeMessage(username, to, content);
    await connection.sendMessage(message);

    try {
      await connection.command("QUIT", [221], "connection close");
    } catch {
      // The email has already been accepted. A QUIT failure must not mark it unsent.
    }
  } catch (error) {
    connection.destroy();
    if (error instanceof GmailSmtpError) throw error;
    throw new GmailSmtpError("Gmail SMTP could not send the email.");
  } finally {
    connection.close();
  }
}

export function getGmailSmtpErrorMessage(error: unknown): string {
  if (error instanceof GmailSmtpError && error.smtpCode === 535) {
    return "Gmail rejected the App Password. Check GMAIL_USER and create a fresh Google App Password. Do not use your normal Gmail password.";
  }

  if (error instanceof GmailSmtpError && error.smtpCode === 534) {
    return "Gmail requires additional account security. Turn on 2 Step Verification and use a Google App Password.";
  }

  if (
    error instanceof GmailSmtpError &&
    typeof error.smtpCode === "number" &&
    error.smtpCode >= 400 &&
    error.smtpCode < 500
  ) {
    return "Gmail temporarily refused the email. Wait a little and try again.";
  }

  return "The report was saved, but Gmail could not send the email. Check GMAIL_USER, GMAIL_APP_PASSWORD, and the recipient address.";
}
