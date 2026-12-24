"use client";

import { useRouter } from "next/navigation";
import { RequireAuth } from "@/components/require-auth";
import { api } from "@/lib/api";
import type { CourseSummary } from "@/lib/courses";
import { CourseForm } from "../course-form";

export function NewCourseView() {
  const router = useRouter();
  return (
    <RequireAuth roles={["INSTRUCTOR"]}>
      {() => (
        <>
          <h1>Tạo khóa học</h1>
          <CourseForm
            submitLabel="Tạo khóa học"
            cancelHref="/courses"
            onSave={async (input) => {
              const { id } = await api<CourseSummary>("/api/courses", { method: "POST", body: input });
              // Replaces the form, so that going back does not show it filled in again.
              router.replace(`/courses/${id}`);
            }}
          />
        </>
      )}
    </RequireAuth>
  );
}
