import { api } from "./api";

export type CourseStatus = "DRAFT" | "PUBLISHED";

/** Dates are plain days such as "2027-01-04", in Vietnam. */
export type CourseSummary = {
  id: string;
  title: string;
  startDate: string;
  totalWeeks: number;
  status: CourseStatus;
  lessonCount: number;
  /** Only in a student's list. */
  completedCount: number | null;
};

export type Enrollment = { course: CourseSummary; alreadyEnrolled: boolean };

export type LessonOutline = { id: string; weekNo: number; position: number; title: string };

export type Week = { weekNo: number; opensOn: string; open: boolean; lessons: LessonOutline[] };

export type Course = {
  id: string;
  title: string;
  description: string;
  startDate: string;
  totalWeeks: number;
  status: CourseStatus;
  /** Null in a draft and for students. */
  joinCode: string | null;
  weeks: Week[];
  /** Those of the student who is signed in. Empty for an instructor. */
  completedLessonIds: string[];
};

export type ClassList = {
  courseId: string;
  courseTitle: string;
  /** Null in a draft. */
  joinCode: string | null;
  lessonCount: number;
  students: { studentId: string; displayName: string; enrolledAt: string; completedCount: number }[];
};

export type LessonVideo = { id: string; filename: string; sizeBytes: number; durationMs: number };

export type VideoProgress = { watchedPercent: number; completed: boolean };

export type PlaybackLink = { url: string; expiresAt: string };

export type Lesson = LessonOutline & {
  courseId: string;
  content: string;
  /** Without a link. That is a separate request, because links expire. */
  video?: LessonVideo | null;
  updatedAt: string;
};

export const coursePath = (id: string) => `/api/courses/${encodeURIComponent(id)}`;
export const classListPath = (id: string) => `${coursePath(id)}/students`;
export const lessonPath = (id: string) => `/api/lessons/${encodeURIComponent(id)}`;
export const videoProgressPath = (id: string) => `${lessonPath(id)}/video-progress`;
export const playbackPath = (id: string) => `${lessonPath(id)}/video-playback`;
export const completionPath = (id: string) => `${lessonPath(id)}/completion`;

/** "2027-01-04" to "04/01/2027". Cuts the text, because a Date could shift the day in another time zone. */
export function formatDay(day: string): string {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${year}`;
}

/** The backend saves a lesson as a whole, so the current title and content are sent along. */
export async function moveLesson(id: string, position: number): Promise<void> {
  const { title, content, weekNo } = await api<Lesson>(lessonPath(id));
  await api(lessonPath(id), { method: "PUT", body: { title, content, weekNo, position } });
}
