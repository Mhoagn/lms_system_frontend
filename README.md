# Mini LMS frontend

Next.js (App Router, TypeScript). Backend là project `mini-lms-backend`.

## Chạy ở máy

Cần Node.js 20.9 trở lên và backend chạy ở `http://localhost:8080`.

```bash
npm install
npm run dev
```

Mở http://localhost:3000. Muốn đổi cấu hình thì chép `.env.example` thành `.env.local`:

| Biến | Ý nghĩa |
|---|---|
| `BACKEND_URL` | Địa chỉ backend, không có dấu `/` ở cuối. `npm run dev` mặc định dùng `http://localhost:8080`. `npm run build` bắt buộc phải có biến này; trên Vercel đặt trong Settings → Environment Variables |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Email quản trị viên, hiện cho giảng viên chưa có link mời. Bỏ trống thì không hiện địa chỉ |

Vercel chỉ deploy nhánh `main`, cấu hình ở `vercel.json`. Trước khi merge hãy tự chạy `npm run typecheck` và `npm run build`.

## Gọi API

- Trình duyệt chỉ gọi `/api/...` trên chính trang này. `next.config.ts` chuyển tiếp sang backend, nên cookie đăng nhập dùng được mà không cần CORS.
- Dùng hàm `api()` trong `src/lib/api.ts`. Hàm này tự xin access token mới khi token cũ hết hạn, và ném `ApiError` có `code`, `message`, `fields`.
- `AuthProvider` hỏi `/api/me` một lần khi mở trang. Lấy user bằng `useAuth()`.
- Mọi tab dùng chung cookie nên mỗi trình duyệt chỉ có một tài khoản. Khi một tab đăng nhập hoặc đăng xuất, các tab khác hỏi lại `/api/me`.
- Trang cần đăng nhập thì bọc bằng `RequireAuth`.

## Các trang

| Đường dẫn | Ai xem |
|---|---|
| `/` | Mọi người |
| `/login`, `/register` | Mọi người |
| `/register/instructor?token=...` | Giảng viên có link mời |
| `/courses` | Sinh viên (nhập mã, xem khóa đã vào), giảng viên (xem và tạo khóa) |
| `/courses/[id]` | Giảng viên (soạn khóa), sinh viên đã ghi danh (xem bài theo tuần) |
| `/courses/[id]/students` | Giảng viên của khóa (danh sách lớp và tiến độ) |
| `/lessons/[id]` | Sinh viên đã ghi danh, khi tuần đã mở |
| `/courses/new`, `/courses/[id]/edit`, `/lessons/[id]/edit` | Giảng viên. Trang soạn bài có phần tải video, trình duyệt gửi thẳng lên R2 nên bucket phải có CORS (xem `DEPLOY.md` của backend) |
| `/admin/invites` | Quản trị viên |

## Kiểm tra trước khi push

```bash
npm run format
npm run typecheck
npm run build
```

`npm run format` dùng Prettier, cấu hình ở `.prettierrc.json`. Trong IntelliJ: Settings → Languages & Frameworks → JavaScript → Prettier, chọn Automatic Prettier configuration, thêm `css` và `json` vào ô Run for files rồi bật Run on save.
