import type { Metadata } from "next";
import { NewCourseView } from "./new-course-view";

export const metadata: Metadata = { title: "Tạo khóa học" };

export default function NewCoursePage() {
  return <NewCourseView />;
}
