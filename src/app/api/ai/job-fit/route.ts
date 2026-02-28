export const runtime = "nodejs";

const HARRISON_SKILLS = `
## Harrison's Core Skills & Experience

**AI/ML Engineering:**
- Production LLM systems (Claude, GPT-4, Llama)
- RAG pipelines, vector databases, embeddings
- Streaming APIs, SSE, real-time AI responses
- Prompt engineering, few-shot learning, chain-of-thought
- AI agent architectures (built persistent Matua agent)

**Full-Stack Development:**
- Next.js 14/15/16, TypeScript, React, Node.js
- Tailwind CSS, Shadcn UI, Radix UI
- REST APIs, PostgreSQL, SQLite, localStorage
- Vercel deployments, CI/CD, GitHub Actions

**Research & Analysis:**
- 3 peer-reviewed publications (exercise physiology)
- Statistical analysis, data modeling
- Scientific methodology, literature review
- Master's degree (MSEH) from AUT, New Zealand

**Current Role:** AI Ops Lead at Supermix
**Experience level:** 2-3 years in AI/full-stack (transitioned from sports science)
**Location:** Vancouver, BC — prefers remote or Vancouver hybrid
**Salary expectation:** not specified
**Availability:** actively interviewing

**Portfolio:** 24+ production apps in ~90 days (Nov 2025–Feb 2026)
**GitHub:** github.com/harry-supermix
`;

export async function POST(req: Request) {
  try {
    const { company, role, jobDescription } = await req.json();

    if (!role || !jobDescription) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "API key not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const prompt = `Analyze how well Harrison Dudley-Rode matches this job opportunity.

## Harrison's Profile
${HARRISON_SKILLS}

## Job: ${role} at ${company || "the company"}
${jobDescription}

Respond with a JSON object ONLY (no markdown, no explanation outside JSON):
{
  "overallScore": <0-100 integer>,
  "verdict": "<one of: Strong Match | Good Match | Partial Match | Stretch Role>",
  "summary": "<2-3 sentence honest assessment>",
  "strengths": [
    { "point": "<specific strength>", "evidence": "<what in Harrison's background supports this>" }
  ],
  "gaps": [
    { "point": "<gap or concern>", "severity": "<minor|moderate|major>" }
  ],
  "talkingPoints": [
    "<specific angle Harrison should emphasize in this interview>"
  ],
  "redFlags": [
    "<anything that might disqualify or concern the hiring manager>"
  ],
  "salaryContext": "<any salary signals from the JD worth noting>"
}

Keep strengths to 3-5, gaps to 1-4, talkingPoints to 3, redFlags to 0-3. Be honest — a score of 50 means genuine mismatch. Score 80+ means Harrison is a strong candidate.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 1200,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return new Response(JSON.stringify({ error: err }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text || "";

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return new Response(JSON.stringify({ error: "Failed to parse AI response" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const result = JSON.parse(jsonMatch[0]);
    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
