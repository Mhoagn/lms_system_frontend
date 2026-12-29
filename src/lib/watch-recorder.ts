/** A stretch of the video that was played without a jump, in milliseconds. */
export type Part = { fromMs: number; toMs: number };

const SEND_EVERY_MS = 10_000;
/** The backend accepts no more in one report. */
const MAX_PARTS = 50;

/**
 * Notes which parts of a video really play, and hands them to `send` every few seconds. Parts that are jumped over are
 * not noted. When `send` fails, the parts are kept and go along with the next report.
 *
 * @param send `leaving` is true when the page may be gone before the answer arrives
 * @returns stops recording, after sending what is left
 */
export function recordWatching(
  video: HTMLVideoElement,
  send: (parts: Part[], leaving: boolean) => Promise<void>,
): () => void {
  /** Seconds. Null while nothing plays. */
  let start: number | null = null;
  let reached = 0;
  let waiting: Part[] = [];
  let sending = false;

  function note() {
    if (start !== null && reached > start) {
      const part = { fromMs: Math.round(start * 1000), toMs: Math.round(reached * 1000) };
      const previous = waiting.at(-1);
      if (previous?.toMs === part.fromMs) {
        previous.toMs = part.toMs;
      } else {
        waiting.push(part);
      }
      start = reached;
    }
  }

  function advance() {
    // During a jump the position is already the new one, but the parts in between were not played.
    if (video.seeking) {
      return;
    }
    if (start === null) {
      if (!video.paused) {
        start = reached = video.currentTime;
      }
    } else if (video.currentTime > reached) {
      reached = video.currentTime;
    }
  }

  function breakOff() {
    note();
    start = null;
  }

  async function flush(leaving = false) {
    note();
    if (waiting.length === 0 || (sending && !leaving)) {
      return;
    }
    const parts = waiting.slice(0, MAX_PARTS);
    waiting = waiting.slice(MAX_PARTS);
    sending = true;
    try {
      await send(parts, leaving);
    } catch {
      waiting = [...parts, ...waiting];
    } finally {
      sending = false;
    }
  }

  function stopPlaying() {
    advance();
    breakOff();
    void flush();
  }

  function hide() {
    if (document.visibilityState === "hidden") {
      void flush(true);
    }
  }

  const timer = window.setInterval(() => void flush(), SEND_EVERY_MS);
  const listeners: [string, () => void][] = [
    ["playing", advance],
    ["timeupdate", advance],
    ["seeked", advance],
    ["seeking", breakOff],
    // The link was renewed, so the position goes back to zero for a moment.
    ["emptied", breakOff],
    ["pause", stopPlaying],
    ["ended", stopPlaying],
  ];
  listeners.forEach(([event, listener]) => video.addEventListener(event, listener));
  document.addEventListener("visibilitychange", hide);

  return () => {
    window.clearInterval(timer);
    listeners.forEach(([event, listener]) => video.removeEventListener(event, listener));
    document.removeEventListener("visibilitychange", hide);
    breakOff();
    void flush(true);
  };
}
