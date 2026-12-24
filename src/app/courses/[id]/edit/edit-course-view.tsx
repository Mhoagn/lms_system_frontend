"use client";

import { useRouter } from "next/navigation";
import { Loaded } from "@/components/loaded";
import { RequireAuth } from "@/components/require-auth";
import { api } from "@/lib/api";
import { coursePath, type Course } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import { CourseForm } from "../../course-form";

export function EditCourseView({ id }: { id: string }) {
  return <RequireAuth roles={["INSTRUCTOR"]}>{() => <EditCourse id={id} />}</RequireAuth>;
}

function EditCourse({ id }: { id: string }) {
  const router = useRouter();
  const request = useApi<Course>(coursePath(id));
  return (
    <Loaded request={request}>
      {(course) => (
        <>
          <h1>Sửa khóa học</h1>
          <CourseForm
            course={course}
            submitLabel="Lưu thay đổi"
            cancelHref={`/courses/${course.id}`}
            onSave={async (input) => {
              await api(coursePath(course.id), { method: "PUT", body: input });
              router.push(`/courses/${course.id}`);
            }}
          />
        </>
      )}
    </Loaded>
  );
}
