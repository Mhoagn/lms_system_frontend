import Link from "next/link";
import { formatDay, type CourseSummary } from "@/lib/courses";
import styles from "./courses.module.css";

/** A course drawn as an exercise book with its name label. Without href it cannot be opened. */
export function Cover({ course, href }: { course: CourseSummary; href?: string }) {
  const content = (
    <>
      <span className={styles.label}>
        <span className={styles.title}>{course.title}</span>
        <span className={styles.line}>Bắt đầu {formatDay(course.startDate)}</span>
        <span className={styles.line}>{course.totalWeeks} tuần, {course.lessonCount} bài học</span>
      </span>
      {course.status === "DRAFT" && <span className={styles.draft}>Nháp</span>}
    </>
  );
  return href ? (
    <Link className={styles.cover} data-status={course.status} href={href}>{content}</Link>
  ) : (
    <div className={styles.cover} data-status={course.status}>{content}</div>
  );
}
