"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

export function StudyPlanSection({ courseId }: { courseId: string }) {
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const generatePlan = async () => {
    setLoading(true);
    setPlan("");

    try {
      // Get notes
      const { data: notesData } = await supabase
        .from("notes")
        .select("content")
        .eq("course_id", courseId);

      const notes = notesData?.map((n) => n.content).join("\n");

      if (!notes) {
        alert("Add notes first!");
        setLoading(false);
        return;
      }

      // Get quiz attempts (performance signal)
      const { data: attempts } = await supabase
        .from("quiz_attempts")
        .select("*")
        .eq("course_id", courseId)
        .order("created_at", { ascending: false });

      // Call smarter API
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notes,
          attempts: attempts || [],
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result?.error || "Failed to generate plan");
      }

      setPlan(result.plan || "");
    } catch (err) {
      console.error(err);
      alert("Failed to generate study plan");
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* ACTION BUTTON */}
      <Button onClick={generatePlan} disabled={loading}>
        {loading ? "Generating..." : "Generate Study Plan"}
      </Button>

      {/* OUTPUT */}
      {plan && (
        <div className="border rounded-md p-5 bg-white space-y-3">
          <h2 className="font-semibold text-lg">
            Your Personalized Study Plan
          </h2>

          <div className="text-sm whitespace-pre-wrap leading-relaxed text-gray-700">
            {plan}
          </div>
        </div>
      )}
    </div>
  );
}