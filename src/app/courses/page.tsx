import type { Metadata } from "next";
import { CoursesView } from "./courses-view";

export const metadata: Metadata = { title: "Khóa học của tôi" };

export default function CoursesPage() {
  return <CoursesView />;
}
