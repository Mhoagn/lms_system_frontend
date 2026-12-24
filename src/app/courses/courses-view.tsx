"use client";

import Link from "next/link";
import { Loaded } from "@/components/loaded";
import { RequireAuth } from "@/components/require-auth";
import { formatDay, type CourseSummary } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import styles from "./courses.module.css";

export function CoursesView() {
  return (
    <RequireAuth roles={["STUDENT", "INSTRUCTOR"]}>
      {(user) => (user.role === "INSTRUCTOR" ? <InstructorCourses /> : <StudentCourses name={user.displayName} />)}
    </RequireAuth>
  );
}

/** Placeholder until students can enrol (phase 1, step 3). */
function StudentCourses({ name }: { name: string }) {
  return (
    <div className="empty">
      <h1>Chào {name}</h1>
      <p>Bạn chưa có khóa học nào. Phần ghi danh bằng mã đang được làm, khi xong sẽ nằm ở trang này.</p>
    </div>
  );
}

function InstructorCourses() {
  const request = useApi<CourseSummary[]>("/api/courses");
  return (
    <Loaded request={request}>
      {(courses) =>
        courses.length === 0 ? (
          <div className="empty">
            <h1>Bạn chưa có khóa học nào</h1>
            <p>Tạo khóa đầu tiên rồi xếp bài học vào từng tuần. Khóa mới là bản nháp, sinh viên chưa thấy.</p>
            <Link className="button" href="/courses/new">Tạo khóa học</Link>
          </div>
        ) : (
          <>
            <div className={styles.top}>
              <h1>Khóa học của tôi</h1>
              <Link className="button" href="/courses/new">Tạo khóa học</Link>
            </div>
            <ul className={styles.shelf}>
              {courses.map((course) => <li key={course.id}><Cover course={course} /></li>)}
            </ul>
          </>
        )
      }
    </Loaded>
  );
}

/** A course drawn as an exercise book with its name label. */
function Cover({ course }: { course: CourseSummary }) {
  return (
    <Link className={styles.cover} data-status={course.status} href={`/courses/${course.id}`}>
      <span className={styles.label}>
        <span className={styles.title}>{course.title}</span>
        <span className={styles.line}>Bắt đầu {formatDay(course.startDate)}</span>
        <span className={styles.line}>{course.totalWeeks} tuần, {course.lessonCount} bài học</span>
      </span>
      {course.status === "DRAFT" && <span className={styles.draft}>Nháp</span>}
    </Link>
  );
}
