import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { question, userAnswer, correctAnswer } = await req.json();

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "You are a helpful tutor. Explain clearly and concisely why the correct answer is right and why the student's answer is wrong.",
        },
        {
          role: "user",
          content: `
Question:
${question}

Student Answer:
${userAnswer}

Correct Answer:
${correctAnswer}

Explain in a simple, helpful way:
- Why the correct answer is right
- Why the student's answer is wrong
`,
        },
      ],
    });

    const text = completion.choices[0].message.content;

    return NextResponse.json({ explanation: text });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Failed to generate explanation" },
      { status: 500 }
    );
  }
}
