"use client";

import Link from "next/link";
import { useState } from "react";
import { homeFor } from "@/lib/navigation";
import { useAuth } from "./auth-provider";

export function Brand() {
  return (
    <Link className="brand" href="/">
      <svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
        <rect width="28" height="28" rx="5" fill="var(--ink)" />
        <path d="M8 4v20" stroke="var(--pen-soft)" strokeWidth="1.6" />
        <path
          d="m12 15 3.2 3.6L22 10"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      Mini LMS
    </Link>
  );
}

export function SiteHeader() {
  const { user, signOut } = useAuth();
  const [failed, setFailed] = useState(false);

  async function leave() {
    setFailed(false);
    try {
      await signOut();
    } catch {
      setFailed(true);
    }
  }

  return (
    <header className="site-header wrap">
      <Brand />
      <nav aria-label="Tài khoản">
        {user ? (
          <>
            <Link className="account" href={homeFor(user.role)}>
              {user.displayName}
            </Link>
            <button className="button quiet" type="button" onClick={() => void leave()}>
              {failed ? "Thử đăng xuất lại" : "Đăng xuất"}
            </button>
          </>
        ) : (
          <>
            <Link className="button quiet" href="/login">
              Đăng nhập
            </Link>
            <Link className="button header-register" href="/register">
              Đăng ký
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
