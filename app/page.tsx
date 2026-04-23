"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { getUser } from "@/lib/getUser";

import { AddCourseDialog } from "@/components/add-course-dialog";
import { CourseCard } from "@/components/course-card";
import { Button } from "@/components/ui/button";

type Course = {
  id: string;
  title: string;
  subject: string;
};

// const { data } = await supabase.auth.getUser();
// console.log(data);

export default function DashboardPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();


  const init = async () => {
    const currentUser = await getUser();

    if (!currentUser) {
      router.push("/login");
      return;
    }

    setUser(currentUser);
    await fetchCourses(currentUser.id);
  };


  const fetchCourses = async (userId: string) => {
    setLoading(true);

    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCourses(data);
    }

    setLoading(false);
  };

  useEffect(() => {
    init();
  }, []);


  const addCourse = async (title: string, subject: string) => {
  const user = await getUser();

  console.log("USER:", user);

  const payload = {
    title,
    subject,
    user_id: user.id,
  };

  console.log("INSERT PAYLOAD:", payload);

  const { data, error } = await supabase
    .from("courses")
    .insert([payload])
    .select() 
    .single();

  console.log("SUPABASE RESPONSE:", { data, error });

  if (error) {
    console.error("INSERT ERROR:", error);
    return;
  }

  setCourses((prev) => [data, ...prev]); // now works
  };


  const deleteCourse = async (id: string) => {
    const { error } = await supabase
      .from("courses")
      .delete()
      .eq("id", id);

    if (!error) {
      setCourses((prev) => prev.filter((c) => c.id !== id));
    }
  };


  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };


  if (loading || !user) {
    return (
      <div className="p-8 text-muted-foreground">
        Loading dashboard...
      </div>
    );
  }

  return (
    <main className="p-8 max-w-6xl mx-auto min-h-screen">

      {/* HEADER */}
      <div className="mb-14 border-b pb-6">
        <div className="flex items-start justify-between gap-6">

          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Your Courses
            </h1>

            <p className="text-sm text-muted-foreground mt-2">
              Welcome back, {user.email}
            </p>
          </div>

          <div className="flex gap-3">
            <AddCourseDialog onAdd={addCourse} />

            <Button variant="outline" onClick={logout}>
              Logout
            </Button>
          </div>

        </div>
      </div>

      {/* CONTENT */}
      {courses.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-28 text-center rounded-lg border border-dashed p-12">
          <div className="text-muted-foreground text-base">
            No courses yet
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Create your first course to start learning
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              title={course.title}
              subject={course.subject}
              onDelete={deleteCourse}
            />
          ))}
        </div>
      )}

    </main>
  );
}