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
| `BACKEND_URL` | Địa chỉ backend, không có dấu `/` ở cuối. Mặc định là `http://localhost:8080` khi `npm run dev`, và backend trên Railway khi `npm run build` (Vercel dùng bản này) |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Email quản trị viên, hiện cho giảng viên chưa có link mời. Bỏ trống thì không hiện địa chỉ |

## Gọi API

- Trình duyệt chỉ gọi `/api/...` trên chính trang này. `next.config.ts` chuyển tiếp sang backend, nên cookie đăng nhập dùng được mà không cần CORS.
- Dùng hàm `api()` trong `src/lib/api.ts`. Hàm này tự xin access token mới khi token cũ hết hạn, và ném `ApiError` có `code`, `message`, `fields`.
- `AuthProvider` hỏi `/api/me` một lần khi mở trang. Lấy user bằng `useAuth()`.
- Trang cần đăng nhập thì bọc bằng `RequireAuth`.

## Các trang

| Đường dẫn | Ai xem |
|---|---|
| `/` | Mọi người |
| `/login`, `/register` | Mọi người |
| `/register/instructor?token=...` | Giảng viên có link mời |
| `/courses` | Sinh viên, giảng viên. Đang là trang tạm |
| `/admin/invites` | Quản trị viên |

## Kiểm tra trước khi push

```bash
npm run typecheck
npm run build
```
