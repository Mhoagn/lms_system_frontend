"use client";

import Link from "next/link";
import { Loaded } from "@/components/loaded";
import { Markdown } from "@/components/markdown";
import { RequireAuth } from "@/components/require-auth";
import { coursePath, formatDay, lessonPath, type Course, type Lesson } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import { CompleteLesson } from "./complete-lesson";
import styles from "./lesson.module.css";
import { WatchedVideo } from "./watched-video";

export function LessonView({ id }: { id: string }) {
  return <RequireAuth roles={["STUDENT"]}>{() => <LoadLesson id={id} />}</RequireAuth>;
}

function LoadLesson({ id }: { id: string }) {
  const request = useApi<Lesson>(lessonPath(id));
  return <Loaded request={request}>{(lesson) => <LoadCourse lesson={lesson} />}</Loaded>;
}

function LoadCourse({ lesson }: { lesson: Lesson }) {
  const request = useApi<Course>(coursePath(lesson.courseId));
  return (
    <Loaded request={request}>
      {(course) => <Reader lesson={lesson} course={course} onChange={request.reload} />}
    </Loaded>
  );
}

function Reader({ lesson, course, onChange }: { lesson: Lesson; course: Course; onChange: () => Promise<void> }) {
  // One list across all weeks, so the last lesson of a week leads to the first one of the next.
  const all = course.weeks.flatMap((week) =>
    week.lessons.map((item) => ({ ...item, open: week.open, opensOn: week.opensOn })),
  );
  const index = all.findIndex((item) => item.id === lesson.id);
  const previous = all[index - 1];
  const next = all[index + 1];
  const completed = course.completedLessonIds.includes(lesson.id);

  return (
    <>
      <Link className="back" href={`/courses/${course.id}`}>
        {course.title}
      </Link>
      <article className={styles.sheet}>
        <p className={styles.week}>Tuần {lesson.weekNo}</p>
        <h1 className={styles.title}>{lesson.title}</h1>
        {lesson.video && (
          <WatchedVideo
            lessonId={lesson.id}
            videoId={lesson.video.id}
            label={`Video: ${lesson.title}`}
            completed={completed}
            onCompleted={onChange}
          />
        )}
        {lesson.content.trim() ? (
          <Markdown>{lesson.content}</Markdown>
        ) : (
          !lesson.video && <p className="note">Bài này chưa có nội dung.</p>
        )}
        {!lesson.video && <CompleteLesson id={lesson.id} completed={completed} onChange={onChange} />}
      </article>
      <nav className={styles.turn} aria-label="Chuyển bài">
        {previous && (
          <Link className={styles.previous} href={`/lessons/${previous.id}`}>
            <span>Bài trước</span>
            {previous.title}
          </Link>
        )}
        {next?.open && (
          <Link className={styles.next} href={`/lessons/${next.id}`}>
            <span>Bài sau</span>
            {next.title}
          </Link>
        )}
        {next && !next.open && (
          <p className={styles.next}>
            <span>Bài sau, mở ngày {formatDay(next.opensOn)}</span>
            {next.title}
          </p>
        )}
      </nav>
    </>
  );
}
