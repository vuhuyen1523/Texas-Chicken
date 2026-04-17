# Website Quán Ăn Nhanh 🍔
Website hỗ trợ quản lý hoạt động của chuỗi nhà hàng Texas Chicken, bao gồm hiển thị menu, đặt hàng trực tuyến, thanh toán qua VNPay và quản lý đơn hàng.
## Mô tả dự án
### Dự án được phát triển để:
- Cung cấp giao diện trực quan cho khách hàng đặt món.
- Quản lý thực đơn và đơn hàng hiệu quả.
- Hỗ trợ thanh toán online qua cổng thanh toán VNPay.
- Hỗ trợ quản trị viên thêm, sửa, xóa món ăn và theo dõi doanh thu.

### Tính năng
#### Khách hàng:
- Đăng ký / Đăng nhập tài khoản.
- Xem menu với hình ảnh và giá món ăn.
- Thêm món ăn vào giỏ hàng và đặt hàng trực tuyến.
- Thanh toán qua VNPay.
- Nhận email xác nhận đơn hàng.
- Xem lịch sử đơn hàng.
#### Quản trị viên:
- Quản lý món ăn (thêm, sửa, xóa).
- Xem danh sách đơn hàng và cập nhật trạng thái.
- Xem báo cáo doanh thu theo ngày, tháng, năm.
- Quản lý tin tức / khuyến mãi.

### Hướng dẫn cài đặt
- Cài đặt dự án Clone repo:
clone https://github.com/vuhuyen1523/Texas-Chicken.git
cd Texas-Chicken
- Cài đặt dependencies:
cd backend
npm install
- Tạo file .env trong thư mục backend:
PORT=4000
CLIENT_URL=http://localhost:5000

JWT_SECRET=your_jwt_secret_key

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=texaschicken
DB_PORT=3306

MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password

VNP_TMN_CODE=your_tmn_code
VNP_HASH_SECRET=your_hash_secret
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:4000/api/vnpay/vnpay-return
- Tạo database:
Mở phpMyAdmin tại http://localhost/phpmyadmin.
Tạo database tên texaschicken.
Import file database/texaschicken.sql.
- Chạy server:
cd backend
npm start
- Truy cập website tại http://localhost:5000
