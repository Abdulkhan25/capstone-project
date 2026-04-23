import OpenAI from "openai";
import { NextResponse } from "next/server";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(req: Request) {
  try {
    const { notes, attempts, quizzes } = await req.json();

    // 📊 Compute basic stats
    const totalAttempts = attempts?.length || 0;

    const avgScore =
      totalAttempts > 0
        ? attempts.reduce((acc: number, a: any) => acc + a.percentage, 0) /
          totalAttempts
        : 0;

    const recentAttempts = attempts
      ?.slice()
      .sort(
        (a: any, b: any) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )
      .slice(0, 5);

    const prompt = `
You are an expert AI tutor that creates highly personalized study plans.

Use REAL performance data (not generic advice).

---

STUDENT DATA:

Average Score: ${avgScore.toFixed(1)}%
Total Quiz Attempts: ${totalAttempts}

Recent Performance:
${JSON.stringify(recentAttempts, null, 2)}

Notes:
${notes}

---

TASK:

Create a structured study plan with:

1. 📊 Performance Summary
   - What the student is doing well
   - What is weak

2. ⚠️ Weak Areas
   - Identify patterns in mistakes
   - Infer topics of weakness from quiz performance

3. 🎯 Prioritized Study Plan
   - What to study first (highest impact first)
   - Why each item matters

4. 📅 Daily Plan (3–5 days)
   - Actionable study steps per day

5. 🧠 Study Strategy Tips
   - Memory techniques
   - How to improve retention

Keep it concise but very practical.
Do NOT be generic.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You are a strict but helpful AI tutor. You focus on actionable learning improvement.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const text = completion.choices[0]?.message?.content;

    return NextResponse.json({ plan: text });
  } catch (error: any) {
    console.error("STUDY PLAN ERROR:", error);

    return NextResponse.json(
      { error: error.message || "Failed to generate study plan" },
      { status: 500 }
    );
  }
}