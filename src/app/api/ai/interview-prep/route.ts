export const runtime = "nodejs";

const HARRISON_CONTEXT = `
Harrison Dudley-Rode — AI Ops Lead at Supermix, Vancouver BC
- Background: Sports scientist → AI engineer (unusual transition worth leveraging)
- 3 peer-reviewed publications in exercise physiology
- Built 24+ production apps in ~90 days with AI co-developer (Matua agent)
- Key projects: Durability Analyzer (research → product), Model Faceoff, Prompt Lab, Legal Flow, Research Canvas
- Skills: Claude/OpenAI APIs, Next.js, TypeScript, RAG, streaming, production LLM ops
- Actively interviewing for AI engineering / ML ops / full-stack AI roles
`;

export async function POST(req: Request) {
  try {
    const { company, role, jobDescription, focusAreas = [] } = await req.json();

    if (!role) {
      return new Response(JSON.stringify({ error: "Role is required" }), {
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

    const focusStr = focusAreas.length > 0
      ? `Focus especially on: ${focusAreas.join(", ")}.`
      : "";

    const prompt = `Generate targeted interview prep for Harrison Dudley-Rode interviewing for ${role}${company ? ` at ${company}` : ""}.

${HARRISON_CONTEXT}

${jobDescription ? `Job Description:\n${jobDescription}\n` : ""}

${focusStr}

Return a JSON object ONLY:
{
  "questions": [
    {
      "category": "<Behavioral|Technical|Situational|Culture Fit|Role-Specific>",
      "question": "<the interview question>",
      "difficulty": "<Easy|Medium|Hard>",
      "whyAsked": "<why interviewers ask this for this role>",
      "harrisonAngle": "<specific angle Harrison should take based on his background>",
      "keyPoints": ["<key point to hit>", "..."]
    }
  ],
  "openingStatement": "<2-3 sentence compelling intro Harrison could use for 'tell me about yourself'>",
  "questionsToAsk": [
    "<smart question Harrison should ask the interviewer>"
  ],
  "watchOuts": [
    "<potential trap question or concern to address proactively>"
  ]
}

Generate 8-10 questions covering different categories. questionsToAsk: 3 smart ones. watchOuts: 2-3.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5",
        max_tokens: 2500,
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
