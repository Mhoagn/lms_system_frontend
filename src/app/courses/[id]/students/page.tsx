import type { Metadata } from "next";
import { ClassListView } from "./class-list-view";

export const metadata: Metadata = { title: "Danh sách lớp" };

export default async function ClassListPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassListView id={id} />;
}
