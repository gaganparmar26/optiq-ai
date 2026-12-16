# Customer Conversations

## Qualification context

These notes are based on the participant details and quotations supplied by the author. R.S. is the clearest match to the assignment's target: a founder who explicitly said the API spend comes out of pocket. A.G. is a full stack developer and the notes record spend across client projects, but the supplied details do not explicitly establish who pays or manages those API bills. Y.P. is described as an IT professional at an enterprise; the exact designation and billing responsibility are not captured, so this note should not be treated as a confirmed developer, founder, or engineering lead interview. No role, payer status, quote, or spend figure has been inferred to fill a gap.

## Interview 1: R.S.

**Date:** December 14, 2026  
**Role:** Founder, EdTech and coaching platform  
**Company stage:** Bootstrapped / Pre Seed  
**Duration:** 12 minutes  
**Approximate monthly LLM spend:** $180

R.S. runs an EdTech platform with a student doubt solving assistant, an MCQ generator that uses PDF notes, and feedback summaries based on students' weak topics. The product uses GPT 4o mini, GPT 4o, and Gemini 1.5 Flash.

Costs rise around exam time. Students often ask the same syllabus questions in slightly different words, and the system can process the same chapter material repeatedly. R.S. has added keyword matching for common doubts and moved simpler quiz generation to Gemini Flash. Detailed maths and physics explanations still use GPT 4o.

Three things stood out from R.S.'s experience:

> "During exam week, 200 students ask the exact same physics doubt in slightly different words, and we pay for the same API call 200 times."

> "As a coaching founder, my margins are tight—an unexpected ₹15,000 API spike in one month directly hurts profitability."

> "I'm not a full-time AI infra engineer; I need a dashboard that clearly tells me which feature is eating my budget and lets me cap daily spend."

**What surprised me:** Predictable monthly spending matters as much as cheaper models for a bootstrapped coaching business. R.S. also said the API spend comes out of pocket.

**What I would change in Optiq AI:** Give users clearer feature level cost visibility, budget alerts, and a way to estimate savings from caching repeated questions.

## Interview 2: A.G.

**Date:** December 15, 2026  
**Role:** Full Stack Web Developer, client SaaS and custom web applications  
**Company stage:** Pre Seed / Freelance studio  
**Duration:** 15 minutes  
**Approximate monthly LLM spend:** $550 across client projects

A.G. builds AI features for client apps, including chat widgets, lead qualification bots, and product description generators. The projects use GPT 4o, GPT 4o mini, and Groq's Llama 3.3 70B.

The challenge is tracking usage across multiple client apps. A traffic spike or a long system prompt can push costs up before anyone notices. A.G. currently writes routing rules in Node.js, sending shorter messages to Groq or a smaller model and complex requests to GPT 4o. That logic has to be maintained in each project.

A.G. made three points about what would make this easier:

> "Writing custom fallback and routing logic in every single Node.js project is repetitive boilerplate I hate maintaining."

> "When a client's chatbot suddenly gets spammed or a prompt has too much context, I only find out after the bill jumps."

> "If I can just swap the OpenAI `baseURL` in my existing code and get automatic cheaper-model routing plus per-project cost tracking, I'd use it immediately."

**What surprised me:** For a developer working across client apps, compatibility with the existing OpenAI SDK matters more than introducing another SDK.

**What I would change in Optiq AI:** Prioritize an OpenAI compatible proxy endpoint, separate project keys, and per project usage tracking. The goal is to make cost visibility possible without rewriting each app.

## Interview 3: Y.P.

**Date:** December 16, 2026  
**Role:** IT professional  
**Company:** TaskUs  
**Company stage:** Enterprise  
**Duration:** 14 minutes  
**Approximate monthly LLM spend:** $350 for internal QA auditing and automation tools

Y.P. works with AI tools that review support transcripts, check replies against policy rules, and score outputs for tone and accuracy. The team uses GPT 4o, GPT 4o mini, and Gemini 1.5 Pro. Reviewing long transcripts every week adds up, even though many tickets are routine.

The team currently samples around 15 to 20 percent of transcripts. It uses a smaller model for basic checks and keeps GPT 4o for escalations. The concern is that a cheaper model can miss a subtle policy issue in an unusual case.

A few points came up clearly in the conversation:

> "Most support tickets are basic password or order queries, yet we end up paying top-tier model rates just to verify standard compliance."

> "When we tested a cheaper model for quality scoring, it missed subtle policy violations in edge-case escalations."

> "We need automatic routing—send straightforward transcript checks to a cheaper model, and only escalate ambiguous cases to a stronger model."

**What surprised me:** One missed compliance issue can matter more to a QA team than the savings from using a cheaper model.

**What I would change in Optiq AI:** Make confidence based escalation a clear recommendation, with routine checks sent to a lower cost model and uncertain cases sent to a stronger one. Also explore prompt compression for long transcripts.
