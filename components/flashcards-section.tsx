"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

type Flashcard = {
  front: string;
  back: string;
};

export function FlashcardsSection({ courseId }: { courseId: string }) {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(false);

  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  const generateFlashcards = async () => {
    setLoading(true);

    try {
      setCards([]);
      setFlipped({});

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
      const res = await fetch("/api/generate-flashcards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notes: notesText }),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error(result);
        alert(result.error || "Failed to generate flashcards");
        setLoading(false);
        return;
      }

      setCards(result.flashcards || []);
    } catch (err) {
      console.error(err);
      alert("Error generating flashcards");
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <Button onClick={generateFlashcards} disabled={loading}>
        {loading ? "Generating..." : "Generate Flashcards"}
      </Button>

      {cards.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {cards.map((card, i) => (
            <div
              key={i}
              onClick={() =>
                setFlipped((prev) => ({
                  ...prev,
                  [i]: !prev[i],
                }))
              }
              className="border rounded-md p-6 cursor-pointer hover:shadow-sm transition bg-white"
            >
              <p className="text-sm text-muted-foreground mb-2">
                Click to flip
              </p>

              {!flipped[i] ? (
                <p className="font-medium">{card.front}</p>
              ) : (
                <p className="text-sm text-gray-700">{card.back}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}