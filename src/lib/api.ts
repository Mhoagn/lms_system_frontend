/** Every backend answer has this shape. See ApiResponse in the backend. */
type Envelope<T> = {
  error: boolean;
  message: string;
  data?: T;
  code?: string;
  errors?: Record<string, string>;
};

export type Role = "STUDENT" | "INSTRUCTOR" | "ADMIN";

export type User = { id: string; email: string; displayName: string; role: Role };

export type Invite = {
  id: string;
  email: string;
  status: "PENDING" | "ACCEPTED" | "REVOKED" | "EXPIRED";
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string | null;
};

export type CreatedInvite = { id: string; email: string; expiresAt: string; link: string };

/** The message is written for the user. Use the code, not the message, to decide what to do. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Options = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Lets the request finish when the page is closed. */
  keepalive?: boolean;
};

async function send<T>(path: string, { method = "GET", body, keepalive }: Options): Promise<T> {
  let status = 0;
  let answer: Envelope<T>;
  try {
    const response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      keepalive,
    });
    status = response.status;
    answer = await response.json();
  } catch {
    // No connection, or the proxy answered with something other than JSON because the backend is down.
    throw new ApiError(status, "UNREACHABLE", "Không kết nối được máy chủ. Hãy thử lại sau ít phút.");
  }
  if (answer.error) {
    throw new ApiError(status, answer.code ?? "UNKNOWN", answer.message, answer.errors);
  }
  return answer.data as T;
}

let refreshing: Promise<User> | null = null;

/** Requests that fail together share one refresh. */
function refreshSession(): Promise<User> {
  refreshing ??= send<User>("/api/auth/refresh", { method: "POST" }).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

let onSessionExpired: () => void = () => {};

export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

/** Calls the backend. When the access token has expired, refreshes it once and tries again. */
export async function api<T = void>(path: string, options: Options = {}): Promise<T> {
  try {
    return await send<T>(path, options);
  } catch (error) {
    if (!(error instanceof ApiError) || error.code !== "UNAUTHENTICATED") {
      throw error;
    }
  }
  try {
    await refreshSession();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      onSessionExpired();
    }
    throw error;
  }
  return send<T>(path, options);
}
