"use client";

import { useEffect, useRef, useState } from "react";
import { FormMessage } from "@/components/form";
import { api, ApiError } from "@/lib/api";
import { lessonPath, type LessonVideo as Video } from "@/lib/courses";
import {
  completeUpload,
  formatDuration,
  formatSize,
  MAX_VIDEO_MB,
  uploadVideo,
  videoFileProblem,
} from "@/lib/upload-video";
import { messageOf } from "@/lib/use-api";
import styles from "./lesson-video.module.css";

type Step =
  { name: "idle" } | { name: "sending"; file: File; sent: number } | { name: "checking" } | { name: "previewing" };

const IDLE: Step = { name: "idle" };

type Props = {
  lessonId: string;
  initial: Video | null;
  /** The old video of an open course is kept, because students may have watched it. */
  published: boolean;
  onBusy: (busy: boolean) => void;
};

/** The video is saved on its own, as soon as the upload is checked. The save button of the lesson is not involved. */
export function LessonVideo({ lessonId, initial, published, onBusy }: Props) {
  const [video, setVideo] = useState(initial);
  const [step, setStep] = useState<Step>(IDLE);
  const [error, setError] = useState("");
  /** An upload that arrived, but whose check got no answer. It can be checked again without sending the file twice. */
  const [unchecked, setUnchecked] = useState("");
  const [playbackUrl, setPlaybackUrl] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const upload = useRef<AbortController | null>(null);

  useEffect(() => () => upload.current?.abort(), []);

  async function send(file: File) {
    const problem = videoFileProblem(file);
    setError(problem);
    if (problem) {
      return;
    }
    const controller = new AbortController();
    upload.current = controller;
    setUnchecked("");
    setStep({ name: "sending", file, sent: 0 });
    onBusy(true);
    try {
      const videoId = await uploadVideo(
        lessonId,
        file,
        (sent) => setStep({ name: "sending", file, sent }),
        controller.signal,
      );
      await check(videoId);
    } catch (problem) {
      if (!controller.signal.aborted) {
        setError(messageOf(problem));
      }
    } finally {
      setStep(IDLE);
      onBusy(false);
    }
  }

  async function check(videoId: string) {
    setStep({ name: "checking" });
    setError("");
    try {
      const lesson = await completeUpload(lessonId, videoId);
      setVideo(lesson.video ?? null);
      setPlaybackUrl("");
      setUnchecked("");
    } catch (problem) {
      const noAnswer = problem instanceof ApiError && (problem.status === 0 || problem.status >= 500);
      setUnchecked(noAnswer ? videoId : "");
      throw problem;
    }
  }

  async function checkAgain() {
    onBusy(true);
    try {
      await check(unchecked);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setStep(IDLE);
      onBusy(false);
    }
  }

  async function preview() {
    setStep({ name: "previewing" });
    setError("");
    try {
      const link = await api<{ url: string }>(`${lessonPath(lessonId)}/video-playback`);
      setPlaybackUrl(link.url);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setStep(IDLE);
    }
  }

  const idle = step.name === "idle";
  const percent = step.name === "sending" ? Math.floor((step.sent / step.file.size) * 100) : 0;

  return (
    <section className={styles.video} aria-labelledby="lesson-video-title">
      <h2 id="lesson-video-title" className={styles.title}>
        Video
      </h2>

      {video && (
        <p className={styles.file}>
          <span className={styles.name}>{video.filename}</span>
          <span className="note">
            {formatDuration(video.durationMs)}, {formatSize(video.sizeBytes)}
          </span>
        </p>
      )}
      {playbackUrl && (
        <video
          className={styles.player}
          src={playbackUrl}
          controls
          playsInline
          preload="metadata"
          onError={() => {
            setPlaybackUrl("");
            setError("Không phát được video. Link xem có thể đã hết hạn, hãy bấm Xem thử lại.");
          }}
        />
      )}

      {step.name === "sending" && (
        <div className={styles.sending}>
          <p className={styles.name}>{step.file.name}</p>
          <progress className={styles.progress} max={100} value={percent} aria-label="Tiến độ tải lên" />
          <p className={styles.numbers}>
            {percent}%, {formatSize(step.sent)} / {formatSize(step.file.size)}
          </p>
          <button className="button outline small" type="button" onClick={() => upload.current?.abort()}>
            Hủy tải lên
          </button>
        </div>
      )}
      <p className={styles.status} role="status">
        {step.name === "sending" ? "Đang tải lên. Đừng đóng trang này." : ""}
        {step.name === "checking" ? "Đã tải lên xong. Đang kiểm tra video…" : ""}
      </p>

      {(idle || step.name === "previewing") && (
        <div className={styles.actions}>
          {unchecked && (
            <button className="button small" type="button" disabled={!idle} onClick={() => void checkAgain()}>
              Kiểm tra lại video vừa tải
            </button>
          )}
          {video && !playbackUrl && (
            <button className="button outline small" type="button" disabled={!idle} onClick={() => void preview()}>
              {idle ? "Xem thử" : "Đang mở…"}
            </button>
          )}
          <button
            className="button outline small"
            type="button"
            disabled={!idle}
            onClick={() => picker.current?.click()}
          >
            {video ? "Thay video khác" : "Chọn video"}
          </button>
          <input
            ref={picker}
            className={styles.picker}
            type="file"
            accept="video/mp4,.mp4"
            aria-label="File video"
            tabIndex={-1}
            onInput={(event) => event.stopPropagation()}
            onChange={(event) => {
              const file = event.target.files?.[0];
              // Choosing the same file again has to count as a change.
              event.target.value = "";
              if (file) {
                void send(file);
              }
            }}
          />
        </div>
      )}
      <FormMessage>{error}</FormMessage>
      <p className="note">
        File MP4 (H.264), tối đa {MAX_VIDEO_MB} MB. Video được lưu ngay khi tải xong, không cần bấm Lưu bài.
        {video && !published ? " Khi thay, video cũ sẽ bị xóa." : ""}
      </p>
    </section>
  );
}
