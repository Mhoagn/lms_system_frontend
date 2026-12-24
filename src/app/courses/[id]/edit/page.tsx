import type { Metadata } from "next";
import { EditCourseView } from "./edit-course-view";

export const metadata: Metadata = { title: "Sửa khóa học" };

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditCourseView id={id} />;
}
