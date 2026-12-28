import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="wrap page">
        <div className="empty">
          <h1>Không có trang này</h1>
          <p>Địa chỉ có thể bị gõ sai hoặc trang đã được chuyển đi.</p>
          <Link className="button" href="/">
            Về trang chủ
          </Link>
        </div>
      </main>
    </>
  );
}
