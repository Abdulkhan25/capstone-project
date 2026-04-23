"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

type Question = {
  question: string;
  options: string[];
  answer: string;
};

export function QuizSection({ courseId }: { courseId: string }) {
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const generateQuiz = async () => {
    setLoading(true);

    try {
      // reset state
      setQuiz([]);
      setAnswers({});
      setSubmitted(false);
      setScore(null);

      // 1. fetch notes
      const { data } = await supabase
        .from("notes")
        .select("content")
        .eq("course_id", courseId);

      const notesText = data?.map((n) => n.content).join("\n");

      if (!notesText) {
        alert("Add notes first!");
        setLoading(false);
        return;
      }

      // 2. call API
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notes: notesText }),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("API ERROR:", result);
        alert(result.error || "Failed to generate quiz");
        setLoading(false);
        return;
      }

      // 3. DIRECT SET (no parsing here anymore)
      setQuiz(result.quiz || []);
    } catch (err) {
      console.error("QUIZ ERROR:", err);
      alert("Something went wrong generating quiz.");
    }

    setLoading(false);
  };

  const submitQuiz = async () => {
    let correct = 0;

    quiz.forEach((q, i) => {
      if (answers[i] === q.answer) {
        correct++;
      }
    });

    const total = quiz.length;
    const percentage = (correct / total) * 100;

    setScore(correct);
    setSubmitted(true);

    // save attempt
    const user = (await supabase.auth.getUser()).data.user;

    if (user) {
      const { error } = await supabase.from("quiz_attempts").insert([
        {
          course_id: courseId,
          user_id: user.id,
          score: correct,
          total,
          percentage,
        },
      ]);

      if (error) {
        console.error("SAVE ERROR:", error);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Generate */}
      <Button onClick={generateQuiz} disabled={loading}>
        {loading ? "Generating..." : "Generate Quiz"}
      </Button>

      {/* Quiz */}
      {quiz.length > 0 && (
        <>
          <Button onClick={submitQuiz} disabled={submitted}>
            Submit Quiz
          </Button>

          {/* Score */}
          {submitted && score !== null && (
            <div className="p-4 border rounded-md bg-green-50">
              <p className="font-semibold">
                Score: {score} / {quiz.length}
              </p>
              <p className="text-sm text-muted-foreground">
                {Math.round((score / quiz.length) * 100)}%
              </p>
            </div>
          )}

          {/* Questions */}
          <div className="space-y-6">
            {quiz.map((q, i) => (
              <div key={i} className="border p-4 rounded-md">
                <p className="font-medium mb-3">
                  {i + 1}. {q.question}
                </p>

                <div className="space-y-2">
                  {q.options.map((opt, idx) => (
                    <div
                      key={idx}
                      onClick={() =>
                        !submitted &&
                        setAnswers((prev) => ({
                          ...prev,
                          [i]: opt,
                        }))
                      }
                      className={`text-sm border rounded p-2 cursor-pointer transition ${
                        answers[i] === opt
                          ? "bg-blue-100 border-blue-500"
                          : "hover:bg-gray-50"
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>

                {submitted && (
                  <p className="text-sm mt-2">
                    {answers[i] === q.answer ? "✅ Correct" : "❌ Incorrect"}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}