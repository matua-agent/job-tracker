export const runtime = "nodejs";

const HARRISON_PROFILE = `
## About Harrison Dudley-Rode

**Background:** Harrison is an AI engineer with an unusual background — he started as a sports scientist with a Master's degree in exercise science (MSEH) from AUT, New Zealand, and worked as a Research Associate at SPRINZ (Sport Performance Research Institute NZ) with 2 peer-reviewed papers and a meta-analysis published. He then transitioned into AI engineering and software development.

**Current Role:** AI Ops Lead at Supermix — Managing LLM systems in production, shipping AI products, production operations

**Location:** Vancouver, BC, Canada

**Key Skills:**
- AI/ML: LLM systems, RAG pipelines, Claude API, OpenAI, streaming, prompt engineering, fine-tuning
- Full-Stack: Next.js 16, TypeScript, React, Node.js, PostgreSQL, Tailwind CSS  
- Tools: Vercel, GitHub Actions, Docker, Tailscale, SQLite
- Research: Exercise physiology, data analysis, peer-reviewed publication

**Published Research:**
1. "Carbohydrate ingestion during prolonged exercise blunts the reduction in power output at the moderate-to-heavy intensity transition" (2024, EJAP)
2. "Durability of the moderate-to-heavy intensity transition can be predicted using readily available markers of physiological decoupling" (2025, EJAP)
3. "Carbohydrate ingestion during prolonged exercise and net skeletal muscle glycogen utilization: a meta-analysis" (2026, JAP)

**Notable Projects (all live, shipped in ~90 days):**
- Durability Analyzer — research-backed training tool based on his published methodology (durability-app.vercel.app)
- Model Faceoff — real-time LLM benchmark, side-by-side Claude Haiku vs Sonnet (model-faceoff.vercel.app)
- Prompt Lab — 4-panel prompting technique comparison tool (prompt-lab-delta.vercel.app)
- Research Canvas — multi-agent parallel research + synthesis system
- Legal Flow — AI contract analysis pipeline (legal-flow.vercel.app)
- Finance App — full financial tracking with subscriptions, goals, budget (finance-app-tracker.vercel.app)
- Workout Tracker — training load analytics with CTL/ATL/TSB Banister model
- Job Tracker — this app — AI-powered job application pipeline

**Key differentiator:** Built "Matua" — a persistent AI agent (Claude + Codex) that functions as his co-developer. Harrison handles architecture and product direction; Matua handles implementation. This workflow enabled 24+ production apps in ~90 days.

**Contact:** harrison@dudleyrode.com | dudleyrode.com | github.com/harry-supermix
`;

export async function POST(req: Request) {
  try {
    const { company, role, jobDescription, tone = "professional" } = await req.json();

    if (!company || !role || !jobDescription) {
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

    const toneMap: Record<string, string> = {
      professional: "formal, confident, and concise",
      warm: "personable, enthusiastic, and genuine",
      technical: "precise, detailed, and technically credible",
    };
    const toneGuide = toneMap[tone as string] || "professional, confident, and concise";

    const prompt = `You are writing a cover letter for Harrison Dudley-Rode applying to ${company} for the ${role} position.

Here is Harrison's profile:
${HARRISON_PROFILE}

Here is the job description:
<job_description>
${jobDescription}
</job_description>

Write a compelling cover letter that:
1. Opens with a strong hook that references something specific about ${company} or the role
2. Connects Harrison's unique background (research → AI engineering) to what they need
3. Highlights 2-3 of his most relevant projects or achievements with specific details
4. Shows genuine enthusiasm for the specific role/company
5. Closes with confidence and a clear next step
6. Is ${toneGuide}
7. Is 3-4 paragraphs (not too long)
8. Does NOT use generic phrases like "I am writing to express my interest"

Write the full cover letter text only. No subject line, no [company name] brackets — use real names. Do not include date/address headers.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 1024,
        stream: true,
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

    // Stream SSE from Anthropic → client
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6).trim();
                if (data === "[DONE]") continue;
                try {
                  const parsed = JSON.parse(data);
                  if (parsed.type === "content_block_delta" && parsed.delta?.text) {
                    controller.enqueue(
                      encoder.encode(`data: ${JSON.stringify({ text: parsed.delta.text })}\n\n`)
                    );
                  }
                  if (parsed.type === "message_stop") {
                    controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                  }
                } catch {}
              }
            }
          }
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
