"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ApiError } from "@/lib/api";

export type FieldErrors = Record<string, string>;

/** Runs one submit at a time and turns backend errors into messages next to the fields. */
export function useSubmit() {
  const form = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [fields, setFields] = useState<FieldErrors>({});

  useEffect(() => {
    if (Object.keys(fields).length > 0) {
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    }
  }, [fields]);

  async function submit(
    action: (values: Record<string, string>) => Promise<void>,
    check: (values: Record<string, string>) => FieldErrors,
  ) {
    if (pending || !form.current) {
      return;
    }
    const values: Record<string, string> = {};
    new FormData(form.current).forEach((value, name) => {
      values[name] = String(value);
    });
    const problems = check(values);
    setMessage("");
    setFields(problems);
    if (Object.keys(problems).length > 0) {
      return;
    }
    setPending(true);
    try {
      await action(values);
    } catch (error) {
      if (error instanceof ApiError) {
        setFields(error.fields);
        // With field errors, the text next to each field says it already.
        setMessage(Object.keys(error.fields).length > 0 ? "" : error.message);
      } else {
        setMessage("Có lỗi ngoài dự kiến. Hãy tải lại trang rồi thử lại.");
      }
    } finally {
      setPending(false);
    }
  }

  return { form, pending, message, fields, submit };
}

/** The same rules as the backend, so most mistakes show up without a request. */
export const check = {
  email: (value: string) =>
    !value ? "Email không được để trống." : /^[^\s@]+@[^\s@]+$/.test(value) ? "" : "Email không đúng định dạng.",
  newPassword: (value: string) =>
    !value.trim()
      ? "Mật khẩu không được để trống."
      : value.length < 8 || value.length > 72
        ? "Mật khẩu phải có từ 8 đến 72 ký tự."
        : "",
  displayName: (value: string) => (value.trim() ? "" : "Tên hiển thị không được để trống."),
};

/** Drops the fields that have no problem. */
export function problems(found: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(found).filter(([, text]) => text));
}

type Labels = { label: string; error?: string; hint?: string };
type ControlProps = { id: string; "aria-invalid"?: true; "aria-describedby"?: string };

/** The label above a control and the hint or error below it. */
function FieldFrame({
  label,
  error,
  hint,
  children,
}: Labels & { children: (control: ControlProps) => React.ReactNode }) {
  const id = useId();
  const note = error || hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="control">
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": note ? `${id}-note` : undefined,
        })}
      </div>
      {note && (
        <p id={`${id}-note`} className={error ? "note error" : "note"}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Field({ label, error, hint, type, ...input }: Omit<React.ComponentProps<"input">, "id"> & Labels) {
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  return (
    <FieldFrame label={label} error={error} hint={hint}>
      {(control) => (
        <>
          <input {...input} {...control} type={isPassword && shown ? "text" : type} />
          {isPassword && (
            <button
              type="button"
              className="reveal"
              aria-pressed={shown}
              aria-label="Hiện mật khẩu"
              onClick={() => setShown(!shown)}
            >
              {shown ? "Ẩn" : "Hiện"}
            </button>
          )}
        </>
      )}
    </FieldFrame>
  );
}

export function TextArea({ label, error, hint, ...textarea }: Omit<React.ComponentProps<"textarea">, "id"> & Labels) {
  return (
    <FieldFrame label={label} error={error} hint={hint}>
      {(control) => <textarea {...textarea} {...control} />}
    </FieldFrame>
  );
}

export function Select({ label, error, hint, ...select }: Omit<React.ComponentProps<"select">, "id"> & Labels) {
  return (
    <FieldFrame label={label} error={error} hint={hint}>
      {(control) => <select {...select} {...control} />}
    </FieldFrame>
  );
}

export function FormMessage({ children }: { children: string }) {
  return <div role="alert">{children && <p className="form-message">{children}</p>}</div>;
}
