"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AdminContact } from "@/components/admin-contact";
import { useAuth } from "@/components/auth-provider";
import { check, Field, FormMessage, problems, useSubmit } from "@/components/form";
import { api, ApiError, type User } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

type Invite =
  { state: "checking" } | { state: "ready"; email: string } | { state: "failed"; message: string; canRetry: boolean };

export function InstructorForm({ token }: { token: string }) {
  const router = useRouter();
  const { signIn } = useAuth();
  const { form, pending, message, fields, submit } = useSubmit();
  const [invite, setInvite] = useState<Invite>({ state: "checking" });

  const checkInvite = useCallback(async () => {
    if (!token) {
      setInvite({
        state: "failed",
        message: "Địa chỉ này thiếu mã mời. Hãy mở lại đúng link bạn nhận được.",
        canRetry: false,
      });
      return;
    }
    setInvite({ state: "checking" });
    try {
      const { email } = await api<{ email: string }>("/api/auth/instructor-invites/check", {
        method: "POST",
        body: { token },
      });
      setInvite({ state: "ready", email });
    } catch (error) {
      setInvite({
        state: "failed",
        message: error instanceof ApiError ? error.message : "Có lỗi ngoài dự kiến.",
        canRetry: !(error instanceof ApiError && error.code === "INVITE_INVALID"),
      });
    }
  }, [token]);

  useEffect(() => {
    void checkInvite();
  }, [checkInvite]);

  if (invite.state === "checking") {
    return (
      <p className="loading" role="status">
        Đang kiểm tra link mời…
      </p>
    );
  }
  if (invite.state === "failed") {
    return (
      <div className="empty" role="alert">
        <p className="form-message">{invite.message}</p>
        {invite.canRetry ? (
          <button className="button" type="button" onClick={() => void checkInvite()}>
            Kiểm tra lại
          </button>
        ) : (
          <p>
            <AdminContact />
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      ref={form}
      noValidate
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          async ({ password, displayName }) => {
            const user = await api<User>("/api/auth/register-instructor", {
              method: "POST",
              body: { token, password, displayName },
            });
            signIn(user);
            router.replace(homeFor(user.role));
          },
          ({ password, displayName }) =>
            problems({
              displayName: check.displayName(displayName),
              password: check.newPassword(password),
            }),
        );
      }}
    >
      <FormMessage>{message || fields.token || ""}</FormMessage>
      <Field
        label="Email"
        type="email"
        autoComplete="username"
        value={invite.email}
        readOnly
        hint="Quản trị viên đã mời địa chỉ này nên không đổi được."
      />
      <Field
        label="Tên hiển thị"
        name="displayName"
        autoComplete="name"
        maxLength={150}
        error={fields.displayName}
        hint="Sinh viên thấy tên này trên khóa học."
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
