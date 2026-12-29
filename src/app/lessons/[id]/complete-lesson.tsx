"use client";

import { useState } from "react";
import { FormMessage } from "@/components/form";
import { Tick } from "@/components/tick";
import { api } from "@/lib/api";
import { completionPath } from "@/lib/courses";
import { messageOf } from "@/lib/use-api";
import styles from "./lesson.module.css";

/** Only for lessons that are text alone. The system completes lessons with a video itself, and later those with a quiz. */
export function CompleteLesson({
  id,
  completed,
  onChange,
}: {
  id: string;
  completed: boolean;
  onChange: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (busy) {
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api(completionPath(id), { method: completed ? "DELETE" : "PUT" });
      await onChange();
    } catch (problem) {
      setError(messageOf(problem));
    }
    setBusy(false);
  }

  return (
    <div className={styles.complete}>
      <p className={styles.done} role="status">
        {completed && (
          <>
            <Tick /> Đã học
          </>
        )}
      </p>
      {/* One button for both, and aria-disabled, so that the keyboard focus stays on it. */}
      <button
        className={completed ? "button quiet small" : "button"}
        type="button"
        aria-disabled={busy || undefined}
        onClick={() => void toggle()}
      >
        {completed ? "Bỏ đánh dấu" : "Đánh dấu đã học"}
      </button>
      <FormMessage>{error}</FormMessage>
    </div>
  );
}
