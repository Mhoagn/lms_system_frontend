import type { Metadata } from "next";
import Link from "next/link";
import { AdminContact } from "@/components/admin-contact";
import { AuthPage } from "@/components/auth-page";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <AuthPage
      title="Tạo tài khoản sinh viên"
      footer={
        <>
          <p>
            Đã có tài khoản? <Link href="/login">Đăng nhập</Link>
          </p>
          <p>
            Bạn là giảng viên? <AdminContact />
          </p>
        </>
      }
    >
      <RegisterForm />
    </AuthPage>
  );
}
