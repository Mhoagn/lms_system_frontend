"use client";

import Link from "next/link";
import { useState } from "react";
import { Field, FormMessage, problems, useSubmit } from "@/components/form";
import { Loaded } from "@/components/loaded";
import { RequireAuth } from "@/components/require-auth";
import { api } from "@/lib/api";
import { coursePath, formatDay, moveLesson, type Course, type Week } from "@/lib/courses";
import { messageOf, useApi } from "@/lib/use-api";
import styles from "./course.module.css";
import { PublishCourse } from "./publish-course";
import { StudentCourse } from "./student-course";

export function CourseView({ id }: { id: string }) {
  return (
    <RequireAuth roles={["STUDENT", "INSTRUCTOR"]}>
      {(user) => (user.role === "INSTRUCTOR" ? <InstructorCourse id={id} /> : <StudentCourse id={id} />)}
    </RequireAuth>
  );
}

function InstructorCourse({ id }: { id: string }) {
  const request = useApi<Course>(coursePath(id));
  return (
    <Loaded request={request}>
      {(course) => (
        <>
          <Link className="back" href="/courses">
            Khóa học của tôi
          </Link>
          <div className={styles.head}>
            <h1>{course.title}</h1>
            <div className={styles.links}>
              {course.status === "PUBLISHED" && (
                <Link className="button outline" href={`/courses/${course.id}/students`}>
                  Danh sách lớp
                </Link>
              )}
              <Link className="button outline" href={`/courses/${course.id}/edit`}>
                Sửa thông tin
              </Link>
            </div>
          </div>
          <p className={styles.facts}>
            {course.totalWeeks} tuần, bắt đầu {formatDay(course.startDate)}
          </p>
          {course.description && <p className={styles.description}>{course.description}</p>}
          <PublishCourse course={course} onChange={request.reload} />
          <Weeks course={course} onChange={request.reload} />
        </>
      )}
    </Loaded>
  );
}

function Weeks({ course, onChange }: { course: Course; onChange: () => Promise<void> }) {
  const [moving, setMoving] = useState(false);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");

  async function move(lesson: Week["lessons"][number], position: number) {
    if (moving) {
      return;
    }
    setMoving(true);
    setProblem("");
    setStatus("");
    try {
      await moveLesson(lesson.id, position);
      setStatus(`Đã chuyển ${lesson.title} tới vị trí ${position}.`);
    } catch (error) {
      setProblem(messageOf(error));
    }
    await onChange();
    setMoving(false);
  }

  return (
    <>
      <p className={styles.spoken} role="status">
        {status}
      </p>
      <FormMessage>{problem}</FormMessage>
      <ol className={styles.book}>
        {course.weeks.map((week) => (
          <li key={week.weekNo} className={styles.week}>
            <div className={styles.margin}>
              <h2>Tuần {week.weekNo}</h2>
              <p>mở {formatDay(week.opensOn)}</p>
            </div>
            <div className={styles.lines}>
              {week.lessons.length > 0 && (
                <ol className={styles.lessons}>
                  {week.lessons.map((lesson, index) => (
                    <li key={lesson.id}>
                      <Link href={`/lessons/${lesson.id}/edit`}>{lesson.title}</Link>
                      {week.lessons.length > 1 && (
                        <span className={styles.arrows}>
                          <Arrow
                            label={`Đưa ${lesson.title} lên`}
                            path="m6 14 6-6 6 6"
                            off={index === 0}
                            onClick={() => void move(lesson, lesson.position - 1)}
                          />
                          <Arrow
                            label={`Đưa ${lesson.title} xuống`}
                            path="m6 10 6 6 6-6"
                            off={index === week.lessons.length - 1}
                            onClick={() => void move(lesson, lesson.position + 1)}
                          />
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              )}
              <AddLesson courseId={course.id} weekNo={week.weekNo} onAdded={onChange} />
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/** Uses aria-disabled, because a disabled button would lose the keyboard focus when a lesson reaches the end. */
function Arrow({ label, path, off, onClick }: { label: string; path: string; off: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-disabled={off || undefined}
      onClick={off ? undefined : onClick}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d={path} />
      </svg>
    </button>
  );
}

/** Stays open after each lesson, so the outline of a whole week can be typed in one go. */
function AddLesson({ courseId, weekNo, onAdded }: { courseId: string; weekNo: number; onAdded: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const { form, pending, message, fields, submit } = useSubmit();

  if (!open) {
    return (
      <button className={`button quiet small ${styles.addButton}`} type="button" onClick={() => setOpen(true)}>
        Thêm bài<span className={styles.spoken}> vào tuần {weekNo}</span>
      </button>
    );
  }
  return (
    <form
      ref={form}
      noValidate
      method="post"
      className={styles.add}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          async ({ title }) => {
            await api(`${coursePath(courseId)}/lessons`, { method: "POST", body: { title, weekNo } });
            form.current?.reset();
            form.current?.querySelector("input")?.focus();
            await onAdded();
          },
          ({ title }) => problems({ title: title.trim() ? "" : "Tên bài học không được để trống." }),
        );
      }}
    >
      <Field
        label={`Tên bài mới, tuần ${weekNo}`}
        name="title"
        maxLength={200}
        autoComplete="off"
        autoFocus
        error={fields.title}
      />
      <div className={styles.addActions}>
        <button className="button small" type="submit" disabled={pending}>
          {pending ? "Đang thêm…" : "Thêm bài"}
        </button>
        <button className="button quiet small" type="button" onClick={() => setOpen(false)}>
          Xong
        </button>
      </div>
      <FormMessage>{message}</FormMessage>
    </form>
  );
}
