"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fragment, useEffect } from "react";
import type { Role, User } from "@/lib/api";
import { homeFor } from "@/lib/navigation";
import { useAuth } from "./auth-provider";
import { SiteHeader } from "./site-header";

/**
 * Shows a page only to people who are signed in with one of these roles. This is for a clear interface;
 * the backend checks every request again.
 */
export function RequireAuth({ roles, children }: { roles: Role[]; children: (user: User) => React.ReactNode }) {
  const auth = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (auth.status === "guest") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [auth.status, pathname, router]);

  let content: React.ReactNode;
  if (auth.status === "signed-in") {
    content = roles.includes(auth.user.role) ? (
      // The key drops everything the page holds when another account signs in from a different tab.
      <Fragment key={auth.user.id}>{children(auth.user)}</Fragment>
    ) : (
      <div className="empty">
        <h1>Trang này không dành cho tài khoản của bạn</h1>
        <p>Bạn đang đăng nhập bằng {auth.user.email}.</p>
        <Link className="button" href={homeFor(auth.user.role)}>
          Về trang của tôi
        </Link>
      </div>
    );
  } else if (auth.status === "unreachable") {
    content = (
      <div className="empty" role="alert">
        <h1>Không kết nối được máy chủ</h1>
        <p>Máy chủ có thể đang khởi động lại. Hãy thử lại sau ít phút.</p>
        <button className="button" type="button" onClick={() => void auth.reload()}>
          Thử lại
        </button>
      </div>
    );
  } else {
    content = (
      <p className="loading" role="status">
        Đang mở trang…
      </p>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="wrap page">{content}</main>
    </>
  );
}
