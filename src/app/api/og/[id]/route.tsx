import { ImageResponse } from "next/og";
import { formatUsd, getPublicReport } from "@/lib/public-reports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const alt = "Optiq AI LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const report = await getPublicReport(id).catch(() => null);

  if (!report) {
    return new Response("Report not found", { status: 404 });
  }

  const savings = formatUsd(report.totals.monthlySavings);
  const current = formatUsd(report.totals.currentMonthlyCost);
  const optimized = formatUsd(report.totals.optimizedMonthlyCost);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 76px",
          color: "#242A35",
          background: "linear-gradient(135deg, #F7F8FA 0%, #F0EAE2 100%)",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 54,
              height: 54,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 15,
              background: "#242A35",
              color: "#FFFFFF",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            O
          </div>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Optiq AI</div>
          <div
            style={{
              marginLeft: 18,
              fontSize: 17,
              letterSpacing: 3,
              color: "#C17A50",
              fontWeight: 700,
            }}
          >
            COST REPORT
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 26, color: "#777B83" }}>
            Estimated monthly AI savings
          </div>
          <div
            style={{
              fontSize: 104,
              lineHeight: 1,
              fontWeight: 700,
              color: "#C17A50",
            }}
          >
            {savings}
          </div>
          <div style={{ display: "flex", gap: 50, marginTop: 18 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 18, color: "#777B83" }}>Current spend</div>
              <div style={{ fontSize: 31, fontWeight: 700 }}>{current}/mo</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 18, color: "#777B83" }}>Optimized estimate</div>
              <div style={{ fontSize: 31, fontWeight: 700 }}>{optimized}/mo</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 18, color: "#777B83" }}>Workloads</div>
              <div style={{ fontSize: 31, fontWeight: 700 }}>
                {String(report.lines.length)}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #D9D3CA",
            paddingTop: 22,
            fontSize: 17,
            color: "#777B83",
          }}
        >
          <div>Transparent model pricing and workload assumptions</div>
          <div style={{ fontWeight: 700, color: "#242A35" }}>optiq.ai</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
