"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export function CourseCard({
  id,
  title,
  subject,
  onDelete,
}: {
  id: string;
  title: string;
  subject: string;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();

  return (
    <Card
      className="hover:shadow-md transition group relative cursor-pointer"
      onClick={() => router.push(`/course/${id}`)}
    >
      <CardContent className="p-6">
        {/* Delete button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition"
          onClick={(e) => {
            e.stopPropagation();
            const confirmDelete = window.confirm(
              "Are you sure you want to delete this course?"
            );
            if (confirmDelete) onDelete(id);
          }}
        >
          <Trash2 className="w-4 h-4 text-red-500" />
        </Button>

        <p className="text-xs text-muted-foreground uppercase">
          {subject}
        </p>

        <h2 className="text-lg font-semibold mt-1">{title}</h2>

        <p className="text-sm text-muted-foreground mt-2">
          Click to open course
        </p>
      </CardContent>
    </Card>
  );
}
