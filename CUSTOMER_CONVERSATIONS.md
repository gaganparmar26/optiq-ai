# Customer Conversations

## Interview rules

Conduct three real conversations, each lasting 10 to 15 minutes, with a developer, founder, or engineering lead who pays for LLM APIs. Do not invent names, roles, spend figures, or quotes. Obtain permission before attributing a quote, even with initials. Each completed interview note must be 150 to 300 words.

## Suggested 10 to 15 minute interview flow

Use these as neutral prompts. Ask follow up questions based on the participant's own experience rather than leading them toward a preferred answer.

1. What LLM powered feature or workflow are you currently running in production?
2. Which providers and models does it use, approximately how much does the team spend on LLM APIs each month, and how do you review the bill?
3. Tell me about the last time the LLM bill changed more than expected. What did you do?
4. Have you tried model switching, prompt caching, batching, or routing? What made you trust or reject the change?
5. What information would you need before acting on a cost estimate or model recommendation?
6. Which part of the current workflow takes the most time or creates the most uncertainty?
7. What would make a tool like Optiq AI useful enough to use again? What would make you avoid it?

Record the participant's own wording for direct quotes. Ask permission before recording or attributing quotes. Separate observed facts from your interpretation, and write down one product decision only when the conversation genuinely changes your understanding.

## Interview 1: Y.P.

**Date:** December 16, 2026  
**Role:** Quality Analyst, CX and AI Output Evaluation  
**Company stage:** Mid market / Enterprise  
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

## Interview 2: R.S.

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

## Interview 3: A.G.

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
