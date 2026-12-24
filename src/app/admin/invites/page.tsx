import type { Metadata } from "next";
import { InvitesView } from "./invites-view";

export const metadata: Metadata = { title: "Mời giảng viên" };

export default function InvitesPage() {
  return <InvitesView />;
}
