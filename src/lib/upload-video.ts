import { api, ApiError } from "./api";
import { lessonPath, type Lesson } from "./courses";

export const MAX_VIDEO_MB = 200;

type UploadLink = { videoId: string; url: string; contentType: string };

/** Catches the mistakes that need no upload. The backend looks inside the file afterwards. */
export function videoFileProblem(file: File): string {
  if (!file.name.toLowerCase().endsWith(".mp4")) {
    return "Chỉ nhận file MP4. Hãy chọn file có đuôi .mp4.";
  }
  if (file.size === 0) {
    return "File này trống.";
  }
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    return `File nặng ${formatSize(file.size)}. Mỗi video tối đa ${MAX_VIDEO_MB} MB.`;
  }
  return "";
}

/** Sends the file straight to the storage and returns the id to check. */
export async function uploadVideo(
  lessonId: string,
  file: File,
  onProgress: (sentBytes: number) => void,
  signal: AbortSignal,
): Promise<string> {
  const link = await api<UploadLink>(`${lessonPath(lessonId)}/video-uploads`, {
    method: "POST",
    body: { filename: file.name, sizeBytes: file.size },
  });
  signal.throwIfAborted();
  await put(link, file, onProgress, signal);
  return link.videoId;
}

/** Asks the backend to look at the uploaded file. Safe to repeat. */
export function completeUpload(lessonId: string, videoId: string): Promise<Lesson> {
  return api<Lesson>(`${lessonPath(lessonId)}/video-uploads/${encodeURIComponent(videoId)}/complete`, {
    method: "POST",
  });
}

/** XMLHttpRequest, because fetch cannot tell how much has been sent. */
function put(link: UploadLink, file: File, onProgress: (sentBytes: number) => void, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = () =>
      reject(new ApiError(request.status, "UPLOAD_FAILED", "Tải lên bị gián đoạn. Hãy kiểm tra mạng rồi thử lại."));
    request.open("PUT", link.url);
    request.setRequestHeader("Content-Type", link.contentType);
    request.upload.onprogress = (event) => onProgress(event.loaded);
    request.onload = () => (request.status === 200 ? resolve() : fail());
    request.onerror = fail;
    request.onabort = () => reject(signal.reason);
    signal.addEventListener("abort", () => request.abort(), { once: true });
    request.send(file);
  });
}

export function formatSize(bytes: number): string {
  const megabytes = bytes / 1024 / 1024;
  return `${megabytes.toLocaleString("vi-VN", { maximumFractionDigits: megabytes < 10 ? 1 : 0 })} MB`;
}

/** 61500 to "1:02", and "1:01:02" from one hour on. */
export function formatDuration(milliseconds: number): string {
  const total = Math.round(milliseconds / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}
