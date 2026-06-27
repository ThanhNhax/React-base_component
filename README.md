# React Enterprise Starter Kit (Shadcn + TanStack)

Welcome to the React Enterprise Starter Kit! This boilerplate is designed for rapid development of commercial-grade admin dashboards and enterprise web applications.

## Key Features

- **Auth Xịn (Role-Based Access Control):** Tích hợp sẵn hệ thống đăng nhập, phân quyền người dùng và quản lý Menu động (kế thừa từ logic vững chắc của bản DevExtreme).
- **Giao diện cực mượt với Shadcn/ui:** Các component UI được xây dựng trên nền tảng Tailwind CSS v4 mới nhất và Radix UI, mang lại trải nghiệm tối giản, hiện đại và tùy biến cao.
- **Quản lý dữ liệu lớn bằng TanStack Table:** Loại bỏ sự cồng kềnh của DevExpress/DevExtreme, thay bằng bảng dữ liệu TanStack Table siêu nhẹ, render cực nhanh với hàng ngàn bản ghi.
- **State Management tối ưu:** Tích hợp sẵn Redux Toolkit cho Global State và React Query (TanStack Query) cho Data Fetching/Caching.
- **Sẵn sàng để bán (Commercial Ready):** Codebase sạch sẽ, cấu trúc file khoa học, dễ dàng nhân bản và mở rộng cho nhiều dự án khác nhau.

## Quick Start

### 1. Cài đặt thư viện
Chạy lệnh sau để cài đặt toàn bộ package (chúng tôi đã dọn sạch các thư viện DevExtreme thừa thãi):
```bash
npm install
```

### 2. Cài đặt @tanstack/react-table (Nếu chưa có)
Vì dự án đã chuyển đổi hoàn toàn sang TanStack Table, hãy đảm bảo bạn đã cài đặt nó:
```bash
npm install @tanstack/react-table
```

### 3. Cấu hình môi trường (Environment)
Copy file `.env.example` thành `.env` (hoặc cấu hình trực tiếp `window.CONFIG` trong `/public/config.js`) và điền các API endpoint tương ứng của bạn.

### 4. Khởi chạy dự án
Chạy môi trường phát triển (Development):
```bash
npm run dev
```

Truy cập `http://localhost:5173/` để xem kết quả.

## Hướng dẫn Map Data từ DevExtreme cũ

Để tiện cho quá trình chuyển đổi (migration), toàn bộ thư mục `src/pages/` cũ đã được chúng tôi cất gọn vào thư mục `src/_pages_old/`. 
Bạn chỉ cần mở các file cũ ra, lấy logic API và cấu hình Column cũ, sau đó áp dụng vào Component `<DataTable>` mới nằm ở `src/components/ui/data-table.jsx`.

Bạn có thể tham khảo trực tiếp trang **Demo TanStack Table** ở Menu bên trái để xem cách hoạt động!

---
*Happy Coding! Được thiết kế theo quy trình cuốn chiếu 6 đêm siêu tốc.*
