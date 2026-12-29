"use client";

import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { FormMessage } from "@/components/form";
import { api } from "@/lib/api";
import { playbackPath, type PlaybackLink } from "@/lib/courses";
import { messageOf } from "@/lib/use-api";
import styles from "./video-player.module.css";

/**
 * Plays the video of a lesson straight from the storage. The link expires after some hours. When that stops the video,
 * a new link is requested once, and the video goes on from the same place.
 */
export function VideoPlayer({
  lessonId,
  label,
  ref,
}: {
  lessonId: string;
  label: string;
  ref?: Ref<HTMLVideoElement>;
}) {
  /** Where to go on once the new link has loaded. */
  const resume = useRef<{ at: number; playing: boolean } | null>(null);
  /** A second error without any playing in between is not about the link. */
  const renewed = useRef(false);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    // Getting the same link again would otherwise not make the browser try again.
    setUrl("");
    try {
      const link = await api<PlaybackLink>(playbackPath(lessonId));
      setUrl(link.url);
    } catch (problem) {
      setError(messageOf(problem));
    }
  }, [lessonId]);

  useEffect(() => {
    void load();
  }, [load]);

  function stopped(video: HTMLVideoElement) {
    // An error while going on from a place must not forget that place.
    resume.current ??= { at: video.currentTime, playing: !video.paused };
    if (renewed.current) {
      setError("Không phát được video. Hãy kiểm tra mạng rồi thử lại.");
      return;
    }
    renewed.current = true;
    void load();
  }

  function loaded(video: HTMLVideoElement) {
    const from = resume.current;
    resume.current = null;
    if (from) {
      video.currentTime = from.at;
      if (from.playing) {
        // The browser may refuse to start by itself. The play button still works then.
        video.play().catch(() => {});
      }
    }
  }

  function retry() {
    renewed.current = false;
    void load();
  }

  return (
    <div className={styles.frame}>
      <video
        ref={ref}
        className={styles.player}
        src={url || undefined}
        aria-label={label}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={(event) => loaded(event.currentTarget)}
        onTimeUpdate={(event) => {
          if (!event.currentTarget.paused) {
            renewed.current = false;
          }
        }}
        onError={(event) => stopped(event.currentTarget)}
      />
      {error && (
        <div className={styles.problem}>
          <FormMessage>{error}</FormMessage>
          <button className="button outline small" type="button" onClick={retry}>
            Thử lại
          </button>
        </div>
      )}
    </div>
  );
}
