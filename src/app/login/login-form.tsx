"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { Field, FormMessage, problems, useSubmit } from "@/components/form";
import { api, type User } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

export function LoginForm({ next }: { next: string | null }) {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const { form, pending, message, fields, submit } = useSubmit();

  // Runs after a login here, and also when someone who is already signed in opens this page.
  useEffect(() => {
    if (user) {
      router.replace(next ?? homeFor(user.role));
    }
  }, [user, next, router]);

  return (
    <form
      ref={form}
      noValidate
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          async ({ email, password }) =>
            signIn(await api<User>("/api/auth/login", { method: "POST", body: { email, password } })),
          ({ email, password }) =>
            problems({
              email: email ? "" : "Email không được để trống.",
              password: password ? "" : "Mật khẩu không được để trống.",
            }),
        );
      }}
    >
      <FormMessage>{message}</FormMessage>
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        error={fields.email}
      />
      <Field label="Mật khẩu" name="password" type="password" autoComplete="current-password" error={fields.password} />
      <button className="button" type="submit" disabled={pending}>
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
