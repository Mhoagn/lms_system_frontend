"use client";

import { useState } from "react";
import { Field, FormMessage, problems, useSubmit } from "@/components/form";
import { Loaded } from "@/components/loaded";
import { api } from "@/lib/api";
import type { CourseSummary, Enrollment } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import { Cover } from "./cover";
import styles from "./courses.module.css";

export function StudentCourses() {
  const request = useApi<CourseSummary[]>("/api/courses");
  return (
    <Loaded request={request}>
      {(courses) => (
        <>
          <h1>Khóa học của tôi</h1>
          <JoinCourse onJoined={request.reload} />
          {courses.length === 0 ? (
            <p className={styles.none}>Bạn chưa vào khóa học nào. Nhập mã giảng viên gửi để bắt đầu.</p>
          ) : (
            <ul className={styles.shelf}>
              {courses.map((course) => (
                <li key={course.id}>
                  <Cover course={course} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Loaded>
  );
}

function JoinCourse({ onJoined }: { onJoined: () => Promise<void> }) {
  const [done, setDone] = useState("");
  const { form, pending, message, fields, submit } = useSubmit();

  return (
    <form
      ref={form}
      noValidate
      method="post"
      className={styles.join}
      onSubmit={(event) => {
        event.preventDefault();
        setDone("");
        void submit(
          async ({ joinCode }) => {
            const { course, alreadyEnrolled } = await api<Enrollment>("/api/enrollments", {
              method: "POST",
              body: { joinCode },
            });
            form.current?.reset();
            await onJoined();
            setDone(alreadyEnrolled ? `Bạn đã ở trong khóa ${course.title} rồi.` : `Bạn đã vào khóa ${course.title}.`);
          },
          ({ joinCode }) => problems({ joinCode: joinCode.trim() ? "" : "Hãy nhập mã ghi danh." }),
        );
      }}
    >
      <div className={styles.joinRow}>
        <Field
          label="Mã ghi danh"
          name="joinCode"
          className={styles.code}
          maxLength={50}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          error={fields.joinCode}
          hint="Mã có 8 ký tự, phân biệt chữ hoa và chữ thường."
        />
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Đang vào…" : "Vào khóa học"}
        </button>
      </div>
      <FormMessage>{message}</FormMessage>
      <p className={styles.joined} role="status">
        {done}
      </p>
    </form>
  );
}
