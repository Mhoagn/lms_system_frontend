"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { check, Field, FormMessage, problems, useSubmit } from "@/components/form";
import { RequireAuth } from "@/components/require-auth";
import { api, ApiError, type CreatedInvite, type Invite } from "@/lib/api";
import styles from "./invites.module.css";

const PATH = "/api/admin/instructor-invites";
const STATUS: Record<Invite["status"], string> = {
  PENDING: "Đang chờ",
  ACCEPTED: "Đã đăng ký",
  REVOKED: "Đã hủy",
  EXPIRED: "Hết hạn",
};
const date = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

const messageOf = (error: unknown) =>
  error instanceof ApiError ? error.message : "Có lỗi ngoài dự kiến. Hãy tải lại trang.";

export function InvitesView() {
  return <RequireAuth roles={["ADMIN"]}>{() => <Invites />}</RequireAuth>;
}

function Invites() {
  const [invites, setInvites] = useState<Invite[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const [created, setCreated] = useState<CreatedInvite | null>(null);
  const { form, pending, message, fields, submit } = useSubmit();

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setInvites(await api<Invite[]>(PATH));
    } catch (error) {
      setLoadError(messageOf(error));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <>
      <h1>Mời giảng viên</h1>
      <p className={styles.intro}>Tạo link rồi tự gửi cho giảng viên. Mỗi link dùng một lần và hết hạn sau 7 ngày.</p>

      <form
        ref={form}
        noValidate
        method="post"
        className={styles.create}
        onSubmit={(event) => {
          event.preventDefault();
          void submit(
            async ({ email }) => {
              setCreated(null);
              setCreated(await api<CreatedInvite>(PATH, { method: "POST", body: { email } }));
              form.current?.reset();
              await load();
            },
            ({ email }) => problems({ email: check.email(email) }),
          );
        }}
      >
        <Field
          label="Email giảng viên"
          name="email"
          type="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={254}
          error={fields.email}
        />
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Đang tạo…" : "Tạo link mời"}
        </button>
        <div className={styles.formMessage}>
          <FormMessage>{message}</FormMessage>
        </div>
      </form>

      <div role="status">{created && <NewLink key={created.id} invite={created} />}</div>

      <h2 className={styles.heading}>Các lời mời</h2>
      {loadError ? (
        <div className="empty" role="alert">
          <p className="form-message">{loadError}</p>
          <button className="button outline" type="button" onClick={() => void load()}>
            Tải lại danh sách
          </button>
        </div>
      ) : !invites ? (
        <p className="loading">Đang tải danh sách…</p>
      ) : invites.length === 0 ? (
        <p className={styles.intro}>Chưa có lời mời nào. Nhập email ở trên để tạo lời mời đầu tiên.</p>
      ) : (
        <ul className={styles.list}>
          {invites.map((invite) => (
            <InviteRow
              key={invite.id}
              invite={invite}
              onRevoked={async () => {
                setCreated((current) => (current?.id === invite.id ? null : current));
                await load();
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function NewLink({ invite }: { invite: CreatedInvite }) {
  const link = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");

  async function copy() {
    link.current?.select();
    try {
      await navigator.clipboard.writeText(invite.link);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  }

  return (
    <section className={styles.created} aria-label="Link mời vừa tạo">
      <p>
        <strong>Đã tạo link cho {invite.email}.</strong> Hãy sao chép ngay, vì tải lại trang là không xem lại được.
      </p>
      <div className={styles.copy}>
        <div className="control">
          <input
            ref={link}
            readOnly
            value={invite.link}
            aria-label="Link mời"
            onFocus={(event) => event.target.select()}
          />
        </div>
        <button className="button" type="button" onClick={() => void copy()}>
          {copied === "yes" ? "Đã sao chép" : "Sao chép link"}
        </button>
      </div>
      {copied === "failed" && (
        <p className="note error">Trình duyệt không cho sao chép tự động. Link đã được bôi đen, hãy nhấn Ctrl+C.</p>
      )}
      <p className="note">Chỉ gửi riêng cho đúng người. Ai có link này đều tạo được tài khoản giảng viên.</p>
    </section>
  );
}

function InviteRow({ invite, onRevoked }: { invite: Invite; onRevoked: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function revoke() {
    setBusy(true);
    setError("");
    try {
      await api(`${PATH}/${invite.id}`, { method: "DELETE" });
      await onRevoked();
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
      setAsking(false);
    }
  }

  const when =
    invite.status === "ACCEPTED" && invite.acceptedAt
      ? `Đăng ký lúc ${date.format(new Date(invite.acceptedAt))}`
      : invite.status === "PENDING"
        ? `Dùng được đến ${date.format(new Date(invite.expiresAt))}`
        : `Mời lúc ${date.format(new Date(invite.createdAt))}`;

  return (
    <li className={styles.row}>
      <div className={styles.who}>
        <span className={styles.email}>{invite.email}</span>
        <span className="note">{when}</span>
        {error && (
          <span className="note error" role="alert">
            {error}
          </span>
        )}
      </div>
      <span className={styles.status} data-status={invite.status}>
        {STATUS[invite.status]}
      </span>
      <div className={styles.actions}>
        {invite.status === "PENDING" &&
          (asking ? (
            <>
              <button className="button danger small" type="button" disabled={busy} onClick={() => void revoke()}>
                {busy ? "Đang hủy…" : "Hủy lời mời"}
              </button>
              <button
                className="button quiet small"
                type="button"
                disabled={busy}
                autoFocus
                onClick={() => setAsking(false)}
              >
                Giữ lại
              </button>
            </>
          ) : (
            <button
              className="button outline small"
              type="button"
              aria-label={`Hủy lời mời của ${invite.email}`}
              onClick={() => setAsking(true)}
            >
              Hủy
            </button>
          ))}
      </div>
    </li>
  );
}
