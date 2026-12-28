import Link from "next/link";
import type { Loading } from "@/lib/use-api";

/** Shows the page once its data is there, and what to do when it cannot be loaded. */
export function Loaded<T>({ request, children }: { request: Loading<T>; children: (data: T) => React.ReactNode }) {
  const { data, error, reload } = request;

  if (data) {
    return (
      <>
        {error && (
          <p className="form-message" role="alert">
            Chưa tải được bản mới nhất. {error.message}
          </p>
        )}
        {children(data)}
      </>
    );
  }
  if (!error) {
    return (
      <p className="loading" role="status">
        Đang tải…
      </p>
    );
  }
  // 400 means that the id in the address is not a real id.
  if (error.status === 404 || error.status === 400) {
    return (
      <div className="empty" role="alert">
        <h1>Không tìm thấy</h1>
        <p>Địa chỉ này không đúng, hoặc nội dung không thuộc tài khoản của bạn.</p>
        <Link className="button" href="/courses">
          Về danh sách khóa học
        </Link>
      </div>
    );
  }
  // Not enrolled, or a week that is not open yet. The message says which, and trying again does not help.
  if (error.status === 403) {
    return (
      <div className="empty" role="alert">
        <h1>Bạn chưa xem được trang này</h1>
        <p>{error.message}</p>
        <Link className="button" href="/courses">
          Về danh sách khóa học
        </Link>
      </div>
    );
  }
  return (
    <div className="empty" role="alert">
      <h1>Chưa tải được dữ liệu</h1>
      <p>{error.message}</p>
      <button className="button" type="button" onClick={() => void reload()}>
        Tải lại
      </button>
    </div>
  );
}
