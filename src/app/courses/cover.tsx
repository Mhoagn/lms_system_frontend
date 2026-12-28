import Link from "next/link";
import { formatDay, type CourseSummary } from "@/lib/courses";
import styles from "./courses.module.css";

/** A course drawn as an exercise book with its name label. */
export function Cover({ course }: { course: CourseSummary }) {
  return (
    <Link className={styles.cover} data-status={course.status} href={`/courses/${course.id}`}>
      <span className={styles.label}>
        <span className={styles.title}>{course.title}</span>
        <span className={styles.line}>Bắt đầu {formatDay(course.startDate)}</span>
        <span className={styles.line}>
          {course.completedCount === null
            ? `${course.totalWeeks} tuần, ${course.lessonCount} bài học`
            : `Đã học ${course.completedCount}/${course.lessonCount} bài`}
        </span>
      </span>
      {course.status === "DRAFT" && <span className={styles.draft}>Nháp</span>}
    </Link>
  );
}
