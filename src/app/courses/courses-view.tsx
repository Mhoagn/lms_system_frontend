"use client";

import Link from "next/link";
import { Loaded } from "@/components/loaded";
import { RequireAuth } from "@/components/require-auth";
import type { CourseSummary } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import { Cover } from "./cover";
import styles from "./courses.module.css";
import { StudentCourses } from "./student-courses";

export function CoursesView() {
  return (
    <RequireAuth roles={["STUDENT", "INSTRUCTOR"]}>
      {(user) => (user.role === "INSTRUCTOR" ? <InstructorCourses /> : <StudentCourses />)}
    </RequireAuth>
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
            <Link className="button" href="/courses/new">
              Tạo khóa học
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.top}>
              <h1>Khóa học của tôi</h1>
              <Link className="button" href="/courses/new">
                Tạo khóa học
              </Link>
            </div>
            <ul className={styles.shelf}>
              {courses.map((course) => (
                <li key={course.id}>
                  <Cover course={course} />
                </li>
              ))}
            </ul>
          </>
        )
      }
    </Loaded>
  );
}
