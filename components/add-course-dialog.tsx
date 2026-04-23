"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { subjects } from "@/lib/subjects";

export function AddCourseDialog({
  onAdd,
}: {
  onAdd: (title: string, subject: string) => void;
}) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [error, setError] = useState("");

  const handleCreate = () => {
    // RESET ERROR
    setError("");

    // VALIDATION
    if (!title.trim()) {
      setError("Please enter a course name.");
      return;
    }

    if (!subject) {
      setError("Please select a subject.");
      return;
    }

    onAdd(title, subject);

    // RESET FIELDS
    setTitle("");
    setSubject("");
  };

  const isDisabled = !title.trim() || !subject;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Add Course</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Course</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Course Name */}
          <Input
            placeholder="Course name (e.g. Biology 101)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* Subject Dropdown */}
          <Select value={subject} onValueChange={setSubject}>
            <SelectTrigger>
              <SelectValue placeholder="Select subject" />
            </SelectTrigger>

            <SelectContent>
              {subjects.map((sub) => (
                <SelectItem key={sub} value={sub}>
                  {sub}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Error message */}
          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={isDisabled}
            className="w-full"
          >
            Create Course
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}