import type { Metadata } from "next";
import { EditLessonView } from "./edit-lesson-view";

export const metadata: Metadata = { title: "Soạn bài" };

export default async function EditLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditLessonView id={id} />;
}
