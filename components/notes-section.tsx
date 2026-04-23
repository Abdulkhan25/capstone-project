"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { getUser } from "@/lib/getUser";

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

type Note = {
  id: string;
  content: string;
  created_at: string;
};

export function NotesSection({ courseId }: { courseId: string }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);

  // 📥 FETCH NOTES (user-scoped via RLS)
  const fetchNotes = async () => {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("course_id", courseId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setNotes(data);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchNotes();
  }, [courseId]);

  // ➕ ADD NOTE (USER-OWNED)
  const addNote = async () => {
    if (!content.trim()) return;

    const user = await getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("notes")
      .insert([
        {
          content,
          course_id: courseId,
          user_id: user.id, // 🔐 REQUIRED for RLS
        },
      ])
      .select()
      .single();

    if (!error && data) {
      setNotes((prev) => [data, ...prev]);
      setContent("");
    }
  };

  // ❌ DELETE NOTE
  const deleteNote = async (id: string) => {
    const { error } = await supabase
      .from("notes")
      .delete()
      .eq("id", id);

    if (!error) {
      setNotes((prev) => prev.filter((note) => note.id !== id));
    }
  };

  return (
    <div className="space-y-6">

      {/* INPUT */}
      <div className="space-y-3">
        <textarea
          className="w-full border rounded-md p-3 min-h-[120px]"
          placeholder="Paste or write your notes here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <Button onClick={addNote} disabled={!content.trim()}>
          Save Note
        </Button>
      </div>

      {/* LIST */}
      {loading ? (
        <p className="text-muted-foreground">Loading notes...</p>
      ) : notes.length === 0 ? (
        <p className="text-muted-foreground">
          No notes yet. Add some to get started.
        </p>
      ) : (
        <div className="space-y-4">
          {notes.map((note) => (
            <div
              key={note.id}
              className="border rounded-md p-4 relative group"
            >
              {/* DELETE */}
              <button
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition"
                onClick={() => deleteNote(note.id)}
              >
                <Trash2 className="w-4 h-4 text-red-500" />
              </button>

              <p className="text-sm whitespace-pre-wrap">
                {note.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}