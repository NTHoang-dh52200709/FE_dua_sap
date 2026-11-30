# Trang quản trị Dừa sáp Trà Vinh

Ứng dụng React (Vite) **độc lập** với website bán hàng, có thể đưa lên một host riêng
(ví dụ `admin.ten-mien.vn`). Nó chỉ nói chuyện với backend qua API.

## Chạy khi phát triển

```powershell
cd admin
npm install
npm run dev        # http://localhost:5174
```

Cần backend đang chạy (cổng 3000) và một tài khoản có quyền quản trị
(`npm run make-admin` trong thư mục `backend`).

## Cấu hình (`.env`, xem `.env.example`)

| Biến | Ý nghĩa |
| --- | --- |
| `VITE_API_URL` | Địa chỉ backend, ví dụ `https://api.ten-mien.vn`. **Bắt buộc** khi build. |
| `VITE_SITE_URL` | Địa chỉ website bán hàng. **Bắt buộc** khi build: dùng để chuyển về trang đăng nhập và hiển thị ảnh sản phẩm. |

Các biến này được ghép vào bản build, nên đổi xong phải build lại.

## Đưa lên host riêng

1. Đặt `VITE_API_URL` và `VITE_SITE_URL` đúng địa chỉ thật, rồi build:
   ```powershell
   npm run build
   ```
2. Đưa toàn bộ thư mục `dist/` lên hosting tĩnh (Netlify, Cloudflare Pages, Vercel, Nginx...).
   Tệp `public/_redirects` đã có sẵn cho Netlify và Cloudflare Pages.
3. **Cho phép địa chỉ trang quản trị gọi API**: trong `backend/.env`, thêm địa chỉ vào `FRONTEND_ORIGIN`
   (phân cách bằng dấu phẩy), rồi khởi động lại backend:
   ```
   FRONTEND_ORIGIN=https://ten-mien.vn,https://admin.ten-mien.vn
   ```
4. Backend chạy sau proxy/hosting thì đặt `TRUST_PROXY=1` trong `backend/.env`.
5. Dùng HTTPS cho cả backend và trang quản trị.

## Cách đăng nhập hoạt động

- Trang quản trị **không có màn hình đăng nhập riêng**. Mọi tài khoản đăng nhập ở trang tài khoản của website.
  Tài khoản quản trị (admin, admin tổng) được chuyển thẳng sang trang này và đã đăng nhập sẵn.
- Việc chuyển phiên dùng mã dùng một lần, chỉ sống 60 giây (`POST /api/admin/handoff` → `POST /api/admin/exchange`).
  Phiên quản trị dùng token Bearer (hiệu lực 8 giờ, lưu trong `sessionStorage`), không dùng cookie,
  nên chạy ổn định dù trang quản trị và API ở **tên miền khác nhau**.
- **Đăng xuất** hoặc phiên hết hạn đều đưa về trang đăng nhập của website (`VITE_SITE_URL/tai-khoan`).
  Đăng xuất ở trang quản trị cũng xóa luôn phiên đăng nhập trên website.
- Vào thẳng địa chỉ trang quản trị khi chưa đăng nhập sẽ tự chuyển về trang đăng nhập của website.
- Phân quyền: admin tổng (cấp quyền, đặt lại mật khẩu, xóa tài khoản) và admin thường (đơn hàng, sản phẩm).

## Gợi ý bảo mật thêm khi chạy thật

- Đặt trang quản trị ở một tên miền phụ ít người biết, không đặt đường dẫn công khai trên website bán hàng.
- Có thể giới hạn truy cập theo IP ở tầng hosting/proxy.
- Chỉ cấp role `admin` cho người cần thiết.
