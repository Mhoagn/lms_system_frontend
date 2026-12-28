"use client";

import Link from "next/link";
import { Loaded } from "@/components/loaded";
import { Tick } from "@/components/tick";
import { coursePath, formatDay, type Course, type Week } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import styles from "./course.module.css";

export function StudentCourse({ id }: { id: string }) {
  const request = useApi<Course>(coursePath(id));
  return (
    <Loaded request={request}>
      {(course) => (
        <>
          <Link className="back" href="/courses">
            Khóa học của tôi
          </Link>
          <h1 className={styles.title}>{course.title}</h1>
          <p className={styles.facts}>
            {course.totalWeeks} tuần, bắt đầu {formatDay(course.startDate)}
          </p>
          {course.description && <p className={styles.description}>{course.description}</p>}
          <Progress course={course} />
          <ol className={styles.book}>
            {course.weeks.map((week) => (
              <li key={week.weekNo} className={styles.week}>
                <div className={styles.margin}>
                  <h2>Tuần {week.weekNo}</h2>
                  <p>{week.open ? "đã mở" : `mở ${formatDay(week.opensOn)}`}</p>
                </div>
                <div className={styles.lines}>
                  <Lessons week={week} completed={course.completedLessonIds} />
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </Loaded>
  );
}

/** Counts every lesson of the course, also those of later weeks. */
function Progress({ course }: { course: Course }) {
  const total = course.weeks.reduce((sum, week) => sum + week.lessons.length, 0);
  const done = course.completedLessonIds.length;
  return (
    <div className={styles.progress}>
      <p id="progress">
        Đã học {done}/{total} bài
      </p>
      <progress value={done} max={total} aria-labelledby="progress" />
    </div>
  );
}

/** Lessons of a later week are only names. The backend refuses to send their content. */
function Lessons({ week, completed }: { week: Week; completed: string[] }) {
  if (week.lessons.length === 0) {
    return <p className={styles.nothing}>Chưa có bài học.</p>;
  }
  return (
    <ol className={styles.lessons}>
      {week.lessons.map((lesson) => (
        <li key={lesson.id}>
          {week.open ? (
            <Link href={`/lessons/${lesson.id}`}>{lesson.title}</Link>
          ) : (
            <span className={styles.closed}>
              <svg viewBox="0 0 24 24" width="18" height="18" role="img" aria-label="Chưa mở">
                <path d="M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z" />
              </svg>
              {lesson.title}
            </span>
          )}
          {completed.includes(lesson.id) && <Tick label="Đã học" />}
        </li>
      ))}
    </ol>
  );
}
