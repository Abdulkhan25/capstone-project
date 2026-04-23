import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { notes } = await req.json();

    const prompt = `
Create 8 high-quality study flashcards from these notes.

Return ONLY valid JSON in this format:
[
  {
    "front": "question or concept",
    "back": "clear explanation or answer"
  }
]

Make them:
- simple but meaningful
- focused on key concepts
- useful for memorization

NOTES:
${notes}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Return ONLY valid JSON. No markdown. No explanations.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
    });

    let text = completion.choices[0]?.message?.content || "";

    // clean (minimal safety layer)
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    const parsed = JSON.parse(text);

    return NextResponse.json({ flashcards: parsed });
  } catch (error: any) {
    console.error("FLASHCARDS ERROR:", error);

    return NextResponse.json(
      { error: "Failed to generate flashcards", details: error.message },
      { status: 500 }
    );
  }
}
