"use client";

import { useEffect, useState } from "react";
import { FormMessage } from "@/components/form";
import { Tick } from "@/components/tick";
import { VideoPlayer } from "@/components/video-player";
import { api, ApiError } from "@/lib/api";
import { videoProgressPath, type VideoProgress } from "@/lib/courses";
import { useApi } from "@/lib/use-api";
import { recordWatching } from "@/lib/watch-recorder";
import styles from "./lesson.module.css";

type Props = {
  lessonId: string;
  videoId: string;
  label: string;
  completed: boolean;
  /** The system has just completed the lesson. */
  onCompleted: () => Promise<void>;
};

/** Plays the video for a student, and tells the backend which parts were watched. The backend completes the lesson. */
export function WatchedVideo({ lessonId, videoId, label, completed, onCompleted }: Props) {
  const saved = useApi<VideoProgress>(videoProgressPath(lessonId)).data;
  const [player, setPlayer] = useState<HTMLVideoElement | null>(null);
  const [latest, setLatest] = useState<VideoProgress | null>(null);
  /** Why nothing is recorded any more. */
  const [refused, setRefused] = useState("");

  useEffect(() => {
    if (!player || refused) {
      return;
    }
    return recordWatching(player, async (parts, leaving) => {
      try {
        const progress = await api<VideoProgress>(videoProgressPath(lessonId), {
          method: "POST",
          body: { videoId, parts },
          keepalive: leaving,
        });
        setLatest(progress);
      } catch (problem) {
        // The video was replaced, or the student may not see the lesson any more. Trying again does not help.
        if (problem instanceof ApiError && [403, 404, 409].includes(problem.status)) {
          setRefused(problem.message);
          return;
        }
        throw problem;
      }
    });
  }, [player, lessonId, videoId, refused]);

  useEffect(() => {
    if (latest?.completed && !completed) {
      void onCompleted();
    }
  }, [latest, completed, onCompleted]);

  const percent = (latest ?? saved)?.watchedPercent;
  const done = completed || latest?.completed;

  return (
    <div className={styles.video}>
      <VideoPlayer ref={setPlayer} lessonId={lessonId} label={label} />
      <div className={styles.watched}>
        <p className={styles.done} role="status">
          {done && (
            <>
              <Tick /> Đã học
            </>
          )}
        </p>
        <p className="note">
          {percent !== undefined && `Bạn đã xem ${percent}% video. `}
          {!done && "Xem đủ 90% thì bài tự được đánh dấu đã học. Đoạn tua qua không được tính."}
        </p>
      </div>
      <FormMessage>{refused}</FormMessage>
    </div>
  );
}
