"use client";

import Link from "next/link";
import { Loaded } from "@/components/loaded";
import { RequireAuth } from "@/components/require-auth";
import { classListPath, type ClassList } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import styles from "./class-list.module.css";

const day = new Intl.DateTimeFormat("vi-VN", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function ClassListView({ id }: { id: string }) {
  return <RequireAuth roles={["INSTRUCTOR"]}>{() => <LoadClassList id={id} />}</RequireAuth>;
}

function LoadClassList({ id }: { id: string }) {
  const request = useApi<ClassList>(classListPath(id));
  return (
    <Loaded request={request}>
      {(list) => (
        <>
          <Link className="back" href={`/courses/${list.courseId}`}>
            {list.courseTitle}
          </Link>
          <h1>Danh sách lớp</h1>
          {list.students.length > 0 ? <Students list={list} /> : <Nobody joinCode={list.joinCode} />}
        </>
      )}
    </Loaded>
  );
}

function Nobody({ joinCode }: { joinCode: string | null }) {
  return (
    <p className={styles.intro}>
      Chưa có sinh viên nào.{" "}
      {joinCode ? (
        <>
          Hãy gửi mã ghi danh <code className={styles.code}>{joinCode}</code> cho lớp của bạn.
        </>
      ) : (
        "Khóa học còn là bản nháp. Mở khóa học để có mã ghi danh."
      )}
    </p>
  );
}

function Students({ list }: { list: ClassList }) {
  return (
    <>
      <p className={styles.intro}>
        {list.students.length} sinh viên, khóa có {list.lessonCount} bài tính cả các tuần chưa mở. Ai học được ít bài
        nhất nằm trên cùng.
      </p>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Sinh viên</th>
            <th scope="col">Ghi danh</th>
            <th scope="col">Đã học</th>
          </tr>
        </thead>
        <tbody>
          {list.students.map((student) => (
            <tr key={student.studentId}>
              <th scope="row">{student.displayName}</th>
              <td>{day.format(new Date(student.enrolledAt))}</td>
              <td>
                <div className={styles.done}>
                  <span className={styles.count}>
                    {student.completedCount}/{list.lessonCount} bài
                  </span>
                  {/* The numbers next to it say the same. */}
                  <progress value={student.completedCount} max={list.lessonCount} aria-hidden="true" />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
