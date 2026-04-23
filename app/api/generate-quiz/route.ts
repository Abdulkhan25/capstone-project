import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { notes } = await req.json();

    const prompt = `
Create 5 multiple choice questions based on the notes.

Return ONLY valid JSON:
[
  {
    "question": "",
    "options": ["", "", "", ""],
    "answer": ""
  }
]

Notes:
${notes}
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Return ONLY valid JSON. No markdown. No explanation. No backticks.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    });

    let text = completion.choices[0]?.message?.content || "";

    text = text.replace(/```json/g, "");
    text = text.replace(/```/g, "");
    text = text.trim();

    const parsed = JSON.parse(text);

    return NextResponse.json({ quiz: parsed });
  } catch (error: any) {
    console.error("QUIZ ERROR:", error);

    return NextResponse.json(
      { error: "Failed to generate quiz", details: error.message },
      { status: 500 }
    );
  }
}
