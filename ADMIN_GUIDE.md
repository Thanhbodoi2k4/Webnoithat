# Hướng dẫn sử dụng phần Admin

## 1. Cài đặt Admin

### Bước 1: Chạy Seeder để tạo Admin User
```bash
cd server
node seeder.js
```

Khi chạy thành công, bạn sẽ thấy thông báo:
```
✓ Admin user (admin/admin123) and products imported successfully!
```

### Bước 2: Tài khoản Admin mặc định
- **Email/Username**: `admin`
- **Password**: `admin123`

## 2. Tính năng Admin

### 📊 Bảng Điều Khiển (Dashboard)
- Thống kê tổng doanh thu
- Số lượng đơn hàng (tất cả, chờ xác nhận, đã giao)
- Thống kê sản phẩm và hàng sắp hết
- Thống kê khách hàng mới
- Biểu đồ doanh thu theo tháng
- Top sản phẩm bán chạy

### 📦 Quản Lý Sản Phẩm
- **Xem danh sách** tất cả sản phẩm với thông tin đầy đủ
- **Thêm sản phẩm mới** với form chi tiết:
  - Tên, Slug, Mô tả
  - Giá, Danh mục, Chất liệu
  - Số lượng tồn kho
  - Đánh dấu sản phẩm Limited
- **Cập nhật** thông tin sản phẩm
- **Xóa** sản phẩm
- Hiển thị cảnh báo hàng tồn kho < 5

### 🛒 Quản Lý Đơn Hàng
- **Lọc đơn hàng** theo trạng thái:
  - Chờ xác nhận
  - Đã xác nhận
  - Đang giao
  - Đã giao
  - Đã hủy
- **Xem chi tiết** đơn hàng:
  - Thông tin khách hàng
  - Danh sách sản phẩm
  - Địa chỉ giao hàng
  - Trạng thái thanh toán
- **Cập nhật trạng thái** đơn hàng
- Hiển thị tổng tiền và trạng thái thanh toán

### 👥 Quản Lý Người Dùng
- **Xem danh sách** tất cả người dùng
- **Nâng cấp** khách hàng lên Admin
- **Hạ xuống** Admin thành khách hàng
- Hiển thị thông tin:
  - Tên, Email, Điện thoại
  - Vai trò (Admin/Customer)
  - Ngày tạo tài khoản

## 3. Điều hướng (Routes)

```
/admin                 → Bảng Điều Khiển
/admin/products        → Quản Lý Sản Phẩm
/admin/orders          → Quản Lý Đơn Hàng
/admin/users           → Quản Lý Người Dùng
```

## 4. Quá trình Đăng Nhập

1. Khi đăng nhập với tài khoản **admin/admin123**
2. Hệ thống sẽ tự động chuyển hướng sang trang `/admin`
3. Nếu đăng nhập với tài khoản khách hàng bình thường, sẽ đóng modal đăng nhập bình thường

## 5. Bảo mật

- Tất cả endpoint admin yêu cầu xác thực token
- Chỉ admin mới có thể truy cập các trang admin
- Middleware `adminMiddleware.js` kiểm tra role admin

## 6. API Endpoints

### Dashboard
- `GET /api/admin/dashboard` - Lấy thống kê dashboard

### Products
- `GET /api/admin/products` - Lấy danh sách sản phẩm
- `POST /api/admin/products` - Tạo sản phẩm mới
- `PUT /api/admin/products/:id` - Cập nhật sản phẩm
- `DELETE /api/admin/products/:id` - Xóa sản phẩm

### Orders
- `GET /api/admin/orders` - Lấy danh sách đơn hàng
- `PUT /api/admin/orders/:id` - Cập nhật trạng thái đơn hàng

### Users
- `GET /api/admin/users` - Lấy danh sách người dùng
- `PUT /api/admin/users/:id` - Cập nhật role người dùng

## 7. Cấu trúc Backend

```
server/
├── models/
│   ├── orderModel.js       (NEW) - Mô hình đơn hàng
│   ├── productModel.js
│   ├── userModel.js
│
├── controllers/
│   ├── adminController.js  (NEW) - Bộ điều khiển admin
│   ├── authController.js
│   ├── productController.js
│
├── middleware/
│   ├── adminMiddleware.js  (NEW) - Kiểm tra quyền admin
│   ├── authMiddleware.js
│
├── routes/
│   ├── adminRoutes.js      (NEW) - Các route admin
│   ├── authRoutes.js
│   ├── productRoutes.js
│
├── seeder.js               (UPDATED) - Tạo admin user
└── server.js               (UPDATED) - Thêm admin routes
```

## 8. Cấu trúc Frontend

```
src/
├── components/
│   └── Admin/
│       ├── AdminLayout.jsx            (NEW) - Bố cục admin
│       └── AdminLayout.module.css     (NEW)
│
├── pages/
│   ├── AdminDashboard.jsx             (NEW) - Bảng điều khiển
│   ├── AdminDashboard.module.css      (NEW)
│   ├── AdminProducts.jsx              (NEW) - Quản lý sản phẩm
│   ├── AdminProducts.module.css       (NEW)
│   ├── AdminOrders.jsx                (NEW) - Quản lý đơn hàng
│   ├── AdminOrders.module.css         (NEW)
│   ├── AdminUsers.jsx                 (NEW) - Quản lý người dùng
│   ├── AdminUsers.module.css          (NEW)
│
├── App.jsx                (UPDATED) - Thêm admin routes
└── components/Auth/AuthModal.jsx (UPDATED) - Tự động chuyển hướng admin
```

## 9. Lưu ý quan trọng

- Mặc định admin email là `admin` (không phải email thực)
- Có thể thay đổi mật khẩu sau khi đăng nhập bằng cách nâng cấp tài khoản khác lên admin
- Đơn hàng sẽ được tạo khi khách hàng hoàn tất thanh toán
- Doanh thu chỉ được tính từ đơn hàng có trạng thái "Đã giao" và "Đã thanh toán"

---

**Created**: 2026-05-06
**Version**: 1.0
