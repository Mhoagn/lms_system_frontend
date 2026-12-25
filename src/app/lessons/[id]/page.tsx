import type { Metadata } from "next";
import { LessonView } from "./lesson-view";

export const metadata: Metadata = { title: "Học bài" };

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LessonView key={id} id={id} />;
}
