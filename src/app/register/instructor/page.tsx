import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth-page";
import { InstructorForm } from "./instructor-form";

// The address of this page holds the invite, so it must not be passed on to other sites or indexed.
export const metadata: Metadata = {
  title: "Đăng ký giảng viên",
  referrer: "no-referrer",
  robots: { index: false },
};

export default async function RegisterInstructorPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return (
    <AuthPage
      title="Tạo tài khoản giảng viên"
      footer={
        <p>
          Đã có tài khoản? <Link href="/login">Đăng nhập</Link>
        </p>
      }
    >
      <InstructorForm token={typeof token === "string" ? token : ""} />
    </AuthPage>
  );
}
