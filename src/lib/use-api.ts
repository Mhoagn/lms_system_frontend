"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "./api";

export type Loading<T> = { data: T | null; error: ApiError | null; reload: () => Promise<void> };

export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : "Có lỗi ngoài dự kiến. Hãy tải lại trang rồi thử lại.";
}

/** Loads data when the component appears. A failed reload keeps the data that is already there. */
export function useApi<T>(path: string): Loading<T> {
  const [state, setState] = useState<{ data: T | null; error: ApiError | null }>({ data: null, error: null });

  const reload = useCallback(async () => {
    try {
      setState({ data: await api<T>(path), error: null });
    } catch (problem) {
      const error = problem instanceof ApiError ? problem : new ApiError(0, "UNKNOWN", messageOf(problem));
      setState((current) => ({ data: current.data, error }));
    }
  }, [path]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
}
