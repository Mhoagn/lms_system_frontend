"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { check, Field, FormMessage, problems, useSubmit } from "@/components/form";
import { api, type User } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

export function RegisterForm() {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const { form, pending, message, fields, submit } = useSubmit();

  useEffect(() => {
    if (user) {
      router.replace(homeFor(user.role));
    }
  }, [user, router]);

  return (
    <form
      ref={form}
      noValidate
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          async ({ email, password, displayName }) =>
            signIn(await api<User>("/api/auth/register", { method: "POST", body: { email, password, displayName } })),
          ({ email, password, displayName }) =>
            problems({
              displayName: check.displayName(displayName),
              email: check.email(email),
              password: check.newPassword(password),
            }),
        );
      }}
    >
      <FormMessage>{message}</FormMessage>
      <Field
        label="Tên hiển thị"
        name="displayName"
        autoComplete="name"
        maxLength={150}
        error={fields.displayName}
        hint="Giảng viên thấy tên này trong danh sách lớp."
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={254}
        error={fields.email}
        hint="Khi đăng nhập, hãy gõ đúng chữ hoa, chữ thường như ở đây."
      />
      <Field
        label="Mật khẩu"
        name="password"
        type="password"
        autoComplete="new-password"
        error={fields.password}
        hint="Ít nhất 8 ký tự."
      />
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Đang tạo tài khoản…" : "Tạo tài khoản"}
      </button>
    </form>
  );
}
