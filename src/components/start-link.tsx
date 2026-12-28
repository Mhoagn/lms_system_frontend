"use client";

import Link from "next/link";
import { homeFor } from "@/lib/navigation";
import { useAuth } from "./auth-provider";

/** Sign-up for visitors, the way back in for people who are signed in. */
export function StartLink() {
  const { user } = useAuth();
  return user ? (
    <Link className="button" href={homeFor(user.role)}>
      Vào trang của tôi
    </Link>
  ) : (
    <Link className="button" href="/register">
      Tạo tài khoản sinh viên
    </Link>
  );
}
