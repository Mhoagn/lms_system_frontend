"use client";

import { RequireAuth } from "@/components/require-auth";

/** Placeholder until the course API exists (phase 1, step 2). */
export function CoursesView() {
  return (
    <RequireAuth roles={["STUDENT", "INSTRUCTOR"]}>
      {(user) => (
        <div className="empty">
          <h1>Chào {user.displayName}</h1>
          <p>
            {user.role === "INSTRUCTOR"
              ? "Bạn đã đăng nhập bằng tài khoản giảng viên. Phần tạo khóa học đang được làm, khi xong sẽ nằm ở trang này."
              : "Bạn chưa có khóa học nào. Phần ghi danh bằng mã đang được làm, khi xong sẽ nằm ở trang này."}
          </p>
        </div>
      )}
    </RequireAuth>
  );
}
