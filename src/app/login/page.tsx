import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth-page";
import { safeNext } from "@/lib/navigation";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const { next } = await searchParams;
  return (
    <AuthPage
      title="Đăng nhập"
      footer={
        <p>
          Chưa có tài khoản? <Link href="/register">Đăng ký tài khoản sinh viên</Link>
        </p>
      }
    >
      <LoginForm next={safeNext(typeof next === "string" ? next : null)} />
    </AuthPage>
  );
}
