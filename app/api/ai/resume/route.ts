import { NextResponse } from "next/server";
import type { AiResumeResult, ResumePayload } from "@/data/resume-engine";
import { generateTailoredResume } from "@/data/resume-engine";

function buildPrompt(payload: ResumePayload) {
  return `Create an ATS-friendly resume improvement for this candidate.

Return only valid JSON with this exact shape:
{
  "summary": "professional summary",
  "projects": ["project bullet 1", "project bullet 2"],
  "achievements": ["achievement bullet 1", "achievement bullet 2"],
  "atsKeywords": ["keyword 1", "keyword 2"],
  "coverLetterOpening": "short cover letter opening",
  "recruiterPitch": "one line recruiter fit summary",
  "interviewQuestions": ["question 1", "question 2"],
  "tailoringNotes": ["short tailoring note 1", "short tailoring note 2"]
}

Candidate:
Name: ${payload.name}
Target role: ${payload.role}
Target company: ${payload.company}
Email: ${payload.email}
Phone: ${payload.phone}
Location: ${payload.location}
Degree: ${payload.degree}
Branch: ${payload.branch}
Skills: ${payload.skills}
Projects: ${payload.projects}
Achievements: ${payload.achievements}
Internship: ${payload.internship}
Certificates: ${payload.certificates}
Job description: ${payload.jobDescription}`;
}

function extractOpenAIText(data: {
  output_text?: string;
  output?: Array<{ content?: Array<{ text?: string }> }>;
}) {
  if (data.output_text) return data.output_text;

  return (
    data.output
      ?.flatMap((item) => item.content ?? [])
      .map((content) => content.text)
      .filter(Boolean)
      .join("\n") ?? ""
  );
}

function parseJsonOutput(text: string) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned) as Partial<AiResumeResult>;

  return {
    summary: parsed.summary ?? "",
    projects: parsed.projects ?? [],
    achievements: parsed.achievements ?? [],
    atsKeywords: parsed.atsKeywords ?? [],
    coverLetterOpening: parsed.coverLetterOpening ?? "",
    recruiterPitch: parsed.recruiterPitch ?? "",
    interviewQuestions: parsed.interviewQuestions ?? [],
    tailoringNotes: parsed.tailoringNotes ?? []
  } satisfies AiResumeResult;
}

async function generateWithOpenAI(prompt: string) {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is missing. Add it to .env.local.");
  }

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      input: prompt,
      max_output_tokens: 900
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed: ${await response.text()}`);
  }

  return parseJsonOutput(extractOpenAIText(await response.json()));
}

async function generateWithGemini(prompt: string) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing. Add it to .env.local.");
  }

  const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed: ${await response.text()}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  return parseJsonOutput(text);
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ResumePayload;
    const prompt = buildPrompt(payload);
    const provider = process.env.AI_PROVIDER || "openai";
    const hasOpenAI = provider !== "gemini" && Boolean(process.env.OPENAI_API_KEY);
    const hasGemini = provider === "gemini" && Boolean(process.env.GEMINI_API_KEY);

    if (!hasOpenAI && !hasGemini) {
      return NextResponse.json({
        ok: true,
        provider: "built-in",
        result: generateTailoredResume(payload)
      });
    }

    const result = provider === "gemini" ? await generateWithGemini(prompt) : await generateWithOpenAI(prompt);

    return NextResponse.json({
      ok: true,
      provider,
      result
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "AI generation failed"
      },
      { status: 500 }
    );
  }
}
