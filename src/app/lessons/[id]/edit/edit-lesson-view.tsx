"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, FormMessage, problems, Select, TextArea, useSubmit } from "@/components/form";
import { Loaded } from "@/components/loaded";
import { Markdown } from "@/components/markdown";
import { RequireAuth } from "@/components/require-auth";
import { api } from "@/lib/api";
import { coursePath, lessonPath, type Course, type Lesson } from "@/lib/courses";
import { messageOf, useApi } from "@/lib/use-api";
import styles from "./edit-lesson.module.css";
import { LessonVideo } from "./lesson-video";

export function EditLessonView({ id }: { id: string }) {
  return <RequireAuth roles={["INSTRUCTOR"]}>{() => <LoadLesson id={id} />}</RequireAuth>;
}

function LoadLesson({ id }: { id: string }) {
  const request = useApi<Lesson>(lessonPath(id));
  return <Loaded request={request}>{(lesson) => <LoadCourse lesson={lesson} />}</Loaded>;
}

function LoadCourse({ lesson }: { lesson: Lesson }) {
  const request = useApi<Course>(coursePath(lesson.courseId));
  return <Loaded request={request}>{(course) => <Editor lesson={lesson} course={course} />}</Loaded>;
}

const LEAVE_QUESTION = "Bài này có thay đổi chưa lưu. Rời trang và bỏ các thay đổi đó?";
const LEAVE_UPLOAD_QUESTION = "Video đang tải lên. Rời trang và bỏ dở?";

function Editor({ lesson, course }: { lesson: Lesson; course: Course }) {
  const router = useRouter();
  const { form, pending, message, fields, submit } = useSubmit();
  const [content, setContent] = useState(lesson.content);
  const [view, setView] = useState<"write" | "preview">("write");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!dirty && !uploading) {
      return;
    }
    // Closing or reloading the tab.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    // Links inside the site, the header included. They do not reload the page, so beforeunload is not enough.
    const ask = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      const opensHere = !event.ctrlKey && !event.metaKey && !event.shiftKey;
      const question = uploading ? LEAVE_UPLOAD_QUESTION : LEAVE_QUESTION;
      if (link && opensHere && link.origin === location.origin && !window.confirm(question)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", ask, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", ask, true);
    };
  }, [dirty, uploading]);

  function changed() {
    setDirty(true);
    setSaved(false);
  }

  return (
    <>
      <Link className="back" href={`/courses/${course.id}`}>
        {course.title}
      </Link>
      <h1>Soạn bài</h1>
      <form
        ref={form}
        noValidate
        method="post"
        className={styles.form}
        onInput={changed}
        onKeyDown={(event) => {
          if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
            event.preventDefault();
            form.current?.requestSubmit();
          }
        }}
        onSubmit={(event) => {
          event.preventDefault();
          void submit(
            async ({ title, weekNo, content: text }) => {
              // Anything typed while this request runs marks the lesson as changed again.
              setDirty(false);
              try {
                await api(lessonPath(lesson.id), {
                  method: "PUT",
                  body: { title, weekNo: Number(weekNo), content: text },
                });
                setSaved(true);
              } catch (error) {
                setDirty(true);
                throw error;
              }
            },
            ({ title }) => problems({ title: title.trim() ? "" : "Tên bài học không được để trống." }),
          );
        }}
      >
        <div className={styles.basics}>
          <Field
            label="Tên bài học"
            name="title"
            maxLength={200}
            defaultValue={lesson.title}
            autoComplete="off"
            error={fields.title}
          />
          <Select label="Tuần" name="weekNo" defaultValue={lesson.weekNo} error={fields.weekNo}>
            {course.weeks.map(({ weekNo }) => (
              <option key={weekNo} value={weekNo}>
                Tuần {weekNo}
              </option>
            ))}
          </Select>
        </div>

        <LessonVideo
          lessonId={lesson.id}
          initial={lesson.video ?? null}
          published={course.status === "PUBLISHED"}
          onBusy={setUploading}
        />

        <div className={styles.switch} role="group" aria-label="Cách xem nội dung">
          <button type="button" aria-pressed={view === "write"} onClick={() => setView("write")}>
            Soạn
          </button>
          <button type="button" aria-pressed={view === "preview"} onClick={() => setView("preview")}>
            Xem trước
          </button>
        </div>
        <div className={styles.panes} data-view={view}>
          <div className={styles.write}>
            <TextArea
              label="Nội dung"
              name="content"
              rows={20}
              maxLength={100000}
              value={content}
              spellCheck={false}
              onChange={(event) => setContent(event.target.value)}
              error={fields.content}
              hint="Viết bằng Markdown: # tiêu đề, **chữ đậm**, - gạch đầu dòng, ``` cho đoạn code."
            />
          </div>
          <section className={styles.preview} aria-label="Xem trước">
            <p className={styles.previewLabel}>Xem trước</p>
            <div className={styles.sheet}>
              {content.trim() ? (
                <Markdown>{content}</Markdown>
              ) : (
                <p className="note">Nội dung sẽ hiện ở đây như sinh viên nhìn thấy.</p>
              )}
            </div>
          </section>
        </div>

        <FormMessage>{message}</FormMessage>
        <div className={styles.actions}>
          <button className="button" type="submit" disabled={pending}>
            {pending ? "Đang lưu…" : "Lưu bài"}
          </button>
          <p className="note" role="status">
            {pending ? "" : dirty ? "Có thay đổi chưa lưu." : saved ? "Đã lưu." : ""}
          </p>
        </div>
      </form>

      {course.status === "DRAFT" && (
        <DeleteLesson
          id={lesson.id}
          onDeleted={() => {
            setDirty(false);
            router.replace(`/courses/${course.id}`);
          }}
        />
      )}
    </>
  );
}

/** Only for drafts: the backend refuses to delete a lesson of a published course. */
function DeleteLesson({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await api(lessonPath(id), { method: "DELETE" });
      onDeleted();
    } catch (problem) {
      setError(messageOf(problem));
      setBusy(false);
    }
  }

  return (
    <div className={styles.delete}>
      {asking ? (
        <>
          <p>Xóa bài này? Không lấy lại được.</p>
          <button className="button danger small" type="button" disabled={busy} onClick={() => void remove()}>
            {busy ? "Đang xóa…" : "Xóa bài"}
          </button>
          <button
            className="button quiet small"
            type="button"
            disabled={busy}
            autoFocus
            onClick={() => setAsking(false)}
          >
            Giữ lại
          </button>
        </>
      ) : (
        <button className="button danger small" type="button" onClick={() => setAsking(true)}>
          Xóa bài này
        </button>
      )}
      <FormMessage>{error}</FormMessage>
    </div>
  );
}
