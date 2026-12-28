"use client";

import { useRef, useState } from "react";
import { FormMessage } from "@/components/form";
import { api } from "@/lib/api";
import { coursePath, formatDay, type Course } from "@/lib/courses";
import { messageOf } from "@/lib/use-api";
import styles from "./course.module.css";

/** A draft can be published here. A published course shows its join code instead. */
export function PublishCourse({ course, onChange }: { course: Course; onChange: () => Promise<void> }) {
  const hasLessons = course.weeks.some((week) => week.lessons.length > 0);
  // The key starts over when the first lesson is added or the last one deleted, so no old error or question stays.
  return <Panel key={String(hasLessons)} course={course} hasLessons={hasLessons} onChange={onChange} />;
}

function Panel({
  course,
  hasLessons,
  onChange,
}: {
  course: Course;
  hasLessons: boolean;
  onChange: () => Promise<void>;
}) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [justPublished, setJustPublished] = useState(false);

  if (course.joinCode) {
    return <JoinCode code={course.joinCode} takeFocus={justPublished} />;
  }

  async function publish() {
    setBusy(true);
    setError("");
    try {
      await api(`${coursePath(course.id)}/publish`, { method: "POST" });
      setJustPublished(true);
    } catch (problem) {
      setError(messageOf(problem));
    }
    // Also after an error: the course may have changed in another tab.
    await onChange();
    setBusy(false);
    setAsking(false);
  }

  return (
    <div className={styles.publish}>
      <p className={styles.draft}>Bản nháp, sinh viên chưa thấy</p>
      {!hasLessons ? (
        <p className="note">Thêm ít nhất một bài học thì mới mở khóa được.</p>
      ) : asking ? (
        <div className={styles.confirm} role="group" aria-label="Xác nhận mở khóa học">
          <p>
            <strong>Mở khóa học này?</strong> Tuần 1 sẽ mở vào ngày {formatDay(course.startDate)}.
          </p>
          <p>
            Mở rồi thì không quay lại bản nháp được, không đổi được ngày bắt đầu và số tuần, cũng không xóa được bài
            học. Bạn vẫn sửa được nội dung và thêm bài mới.
          </p>
          <div className={styles.confirmActions}>
            <button className="button small" type="button" disabled={busy} onClick={() => void publish()}>
              {busy ? "Đang mở…" : "Mở khóa học"}
            </button>
            <button
              className="button quiet small"
              type="button"
              disabled={busy}
              autoFocus
              onClick={() => setAsking(false)}
            >
              Để sau
            </button>
          </div>
        </div>
      ) : (
        <button className="button" type="button" onClick={() => setAsking(true)}>
          Mở khóa học
        </button>
      )}
      <FormMessage>{error}</FormMessage>
    </div>
  );
}

function JoinCode({ code, takeFocus }: { code: string; takeFocus: boolean }) {
  const text = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState<"no" | "yes" | "failed">("no");

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied("yes");
    } catch {
      if (text.current) {
        window.getSelection()?.selectAllChildren(text.current);
      }
      setCopied("failed");
    }
  }

  return (
    <section className={styles.join} aria-label="Mã ghi danh">
      <p>Mã ghi danh</p>
      <div className={styles.joinRow}>
        <code ref={text} className={styles.code}>
          {code}
        </code>
        <button className="button outline small" type="button" autoFocus={takeFocus} onClick={() => void copy()}>
          {copied === "yes" ? "Đã sao chép" : "Sao chép mã"}
        </button>
      </div>
      <p className="note" role="status">
        {copied === "failed"
          ? "Trình duyệt không cho sao chép tự động. Mã đã được bôi đen, hãy nhấn Ctrl+C."
          : "Gửi mã này cho sinh viên của bạn. Mã phân biệt chữ hoa và chữ thường."}
      </p>
    </section>
  );
}
