"use client";

import Link from "next/link";
import { Field, FormMessage, problems, TextArea, useSubmit } from "@/components/form";
import type { Course } from "@/lib/courses";
import styles from "./course-form.module.css";

export type CourseInput = { title: string; description: string; startDate: string; totalWeeks: number };

/** The same form creates a course and edits one. */
export function CourseForm({
  course,
  submitLabel,
  cancelHref,
  onSave,
}: {
  course?: Course;
  submitLabel: string;
  cancelHref: string;
  onSave: (input: CourseInput) => Promise<void>;
}) {
  const { form, pending, message, fields, submit } = useSubmit();
  const scheduleFixed = course?.status === "PUBLISHED";

  return (
    <form
      ref={form}
      noValidate
      method="post"
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        void submit(
          ({ title, description, startDate, totalWeeks }) =>
            onSave({ title, description, startDate, totalWeeks: Number(totalWeeks) }),
          ({ title, startDate, totalWeeks }) => {
            const weeks = Number(totalWeeks);
            return problems({
              title: title.trim() ? "" : "Tên khóa học không được để trống.",
              startDate: startDate ? "" : "Hãy chọn đủ ngày, tháng, năm.",
              totalWeeks: Number.isInteger(weeks) && weeks >= 1 && weeks <= 30 ? "" : "Số tuần phải từ 1 đến 30.",
            });
          },
        );
      }}
    >
      <FormMessage>{message}</FormMessage>
      <Field
        label="Tên khóa học"
        name="title"
        maxLength={200}
        defaultValue={course?.title}
        error={fields.title}
        autoComplete="off"
      />
      <TextArea
        label="Mô tả (không bắt buộc)"
        name="description"
        rows={4}
        maxLength={5000}
        defaultValue={course?.description}
        error={fields.description}
        hint="Sinh viên đọc phần này trước khi học."
      />
      <div className={styles.schedule}>
        <Field
          label="Ngày bắt đầu"
          name="startDate"
          type="date"
          min="2000-01-01"
          max="2100-12-31"
          defaultValue={course?.startDate}
          readOnly={scheduleFixed}
          error={fields.startDate}
          hint={scheduleFixed ? undefined : "Tuần 1 mở vào ngày này."}
        />
        <Field
          label="Số tuần"
          name="totalWeeks"
          type="number"
          inputMode="numeric"
          min={1}
          max={30}
          defaultValue={course?.totalWeeks}
          readOnly={scheduleFixed}
          error={fields.totalWeeks}
          hint={scheduleFixed ? undefined : "Từ 1 đến 30."}
        />
      </div>
      {scheduleFixed && <p className="note">Khóa đã mở nên không đổi được ngày bắt đầu và số tuần.</p>}
      <div className={styles.actions}>
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Đang lưu…" : submitLabel}
        </button>
        <Link className="button quiet" href={cancelHref}>
          Hủy
        </Link>
      </div>
    </form>
  );
}
