"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { getUser } from "@/lib/getUser";

import { NotesSection } from "@/components/notes-section";
import { QuizSection } from "@/components/quiz-section";
import { ProgressSection } from "@/components/progress-section";
import { StudyPlanSection } from "@/components/study-plan-section";
import { FlashcardsSection } from "@/components/flashcards-section";

import { Button } from "@/components/ui/button";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type Course = {
  id: string;
  title: string;
  subject: string;
};

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // 📦 FETCH COURSE (RLS-safe + ownership enforced)
  const fetchCourse = async () => {
    try {
      setLoading(true);
      setErrorMsg("");

      if (!id) {
        setErrorMsg("Invalid course ID");
        setLoading(false);
        return;
      }

      const user = await getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id) // 🔐 CRITICAL FIX
        .single();

      if (error) {
        console.error("Course fetch error:", error);
        setErrorMsg("Course not found or access denied");
      }

      if (data) {
        setCourse(data);
      } else {
        setErrorMsg("Course not found");
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Something went wrong loading course");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourse();
  }, [id]);

  // ⏳ LOADING
  if (loading) {
    return (
      <p className="p-8 text-muted-foreground">
        Loading course...
      </p>
    );
  }

  // ❌ ERROR STATE
  if (errorMsg) {
    return (
      <div className="p-8 space-y-4">
        <p className="text-red-500">{errorMsg}</p>

        <Button onClick={() => router.push("/")}>
          Go back home
        </Button>
      </div>
    );
  }

  // ❌ SAFETY CHECK
  if (!course) {
    return (
      <p className="p-8 text-muted-foreground">
        Course not found
      </p>
    );
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">

      {/* HEADER */}
      <div className="mb-10">
        <Button
          variant="ghost"
          onClick={() => router.push("/")}
          className="mb-4"
        >
          ← Back
        </Button>

        <p className="text-sm text-muted-foreground uppercase">
          {course.subject}
        </p>

        <h1 className="text-3xl font-bold mt-1">
          {course.title}
        </h1>
      </div>

      {/* TABS */}
      <Tabs defaultValue="notes">

        <TabsList className="mb-6 flex flex-wrap gap-2">
          <TabsTrigger value="notes">Notes</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="study">Study Plan</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
        </TabsList>

        <TabsContent value="notes">
          <NotesSection courseId={course.id} />
        </TabsContent>

        <TabsContent value="quiz">
          <QuizSection courseId={course.id} />
        </TabsContent>

        <TabsContent value="progress">
          <ProgressSection courseId={course.id} />
        </TabsContent>

        <TabsContent value="study">
          <StudyPlanSection courseId={course.id} />
        </TabsContent>

        <TabsContent value="flashcards">
          <FlashcardsSection courseId={course.id} />
        </TabsContent>

      </Tabs>
    </main>
  );
}