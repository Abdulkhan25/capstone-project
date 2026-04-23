"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Attempt = {
  id: string;
  score: number;
  total: number;
  percentage: number;
  created_at: string;
};

export function ProgressSection({ courseId }: { courseId: string }) {
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAttempts = async () => {
    const { data, error } = await supabase
      .from("quiz_attempts")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setAttempts(data);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchAttempts();
  }, [courseId]);

  // 📊 Calculate average
  const average =
    attempts.length > 0
      ? attempts.reduce((acc, a) => acc + a.percentage, 0) /
        attempts.length
      : 0;

  return (
    <div className="space-y-6">
      {/* SUMMARY */}
      <div className="border rounded-md p-4">
        <h2 className="font-semibold text-lg">Progress Overview</h2>

        <p className="text-sm text-muted-foreground mt-2">
          Average Score: {average.toFixed(1)}%
        </p>

        <p className="text-sm text-muted-foreground">
          Total Attempts: {attempts.length}
        </p>
      </div>

      {/* LIST */}
      {loading ? (
        <p className="text-muted-foreground">Loading progress...</p>
      ) : attempts.length === 0 ? (
        <p className="text-muted-foreground">
          No quiz attempts yet. Take a quiz to see progress.
        </p>
      ) : (
        <div className="space-y-3">
          {attempts.map((a) => (
            <div key={a.id} className="border rounded-md p-3">
              <p className="font-medium">
                Score: {a.score}/{a.total}
              </p>

              <p className="text-sm text-muted-foreground">
                {Math.round(a.percentage)}%
              </p>

              <p className="text-xs text-muted-foreground">
                {new Date(a.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}