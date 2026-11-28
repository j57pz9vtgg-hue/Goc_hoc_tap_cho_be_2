# Góc học tập cho bé

Trang học tập tĩnh gồm bốn hành tinh môn học. Mỗi môn có các lớp từ 1 đến 12, mỗi lớp có hai thử thách mẫu. Tiến độ được lưu trên trình duyệt đang sử dụng.

## Chạy trên máy

Chạy lệnh sau ở thư mục gốc của kho mã, rồi mở `http://127.0.0.1:8000/` trong trình duyệt.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Triển khai riêng tư bằng mật khẩu

Chạy `node private-server.mjs` dưới Node.js 22 trở lên trên dịch vụ có HTTPS. Đặt `SITE_PASSWORD` bằng một mật khẩu ngẫu nhiên dài ít nhất 16 ký tự ASCII, không có dấu cách, qua mục biến môi trường bí mật của dịch vụ. Máy chủ nghe trên `PORT` do dịch vụ cấp, hoặc 3000 theo mặc định.

Ví dụ với Render, tạo **Web Service** từ kho này và chọn nhánh `main`. Dùng môi trường **Node**, lệnh build `node --check private-server.mjs` và lệnh start `node private-server.mjs`. Sau khi triển khai, mở link HTTPS của dịch vụ, nhập tên người dùng `chu-web` và mật khẩu đã đặt. Dùng cùng link trên điện thoại và máy tính.

Sau khi kiểm tra link mới, vào **Settings → Pages** trên GitHub và hủy xuất bản bản GitHub Pages cũ. Nếu cần giữ cả nội dung trong kho mã riêng tư, chuyển kho sang **Private** và chỉ giữ quyền truy cập cho tài khoản của bạn và kết nối triển khai. Khóa trên máy chủ chỉ bảo vệ nội dung phục vụ qua link mới.

## Nội dung

Tên môn, lớp và câu hỏi nằm trong `lessons.js`. Mỗi câu gồm đề bài, đáp án đúng, rồi hai phương án sai. Giao diện sẽ thay đổi vị trí đáp án đúng giữa các thử thách.

## Chế độ làm bài

**Thi thử** chấm điểm sau khi nộp đáp án hoặc khi hết giờ. **Luyện tập** cho phép kiểm tra đáp án và thử lại. Sau khi bấm **Bắt đầu**, đồng hồ chạy sau ba giây chuẩn bị. Các thử thách mẫu có một câu và thời lượng thi thử là một phút.

## Mã mở trang trên GitHub Pages

Màn hình nhập mã trên GitHub Pages chỉ là khóa giao diện. Mã kiểm tra nằm trong `access.js`, tệp được trình duyệt tải công khai. Dùng máy chủ riêng tư ở trên nếu cần bảo vệ nội dung.

## Toán Timo lớp 2

Mở **Toán Timo → Lớp 2**, rồi chọn một trong 14 thử thách. Mỗi bộ đề có 25 câu. Vòng loại dùng lựa chọn A–D trong 60 phút và Vòng quốc gia dùng ô điền đáp án trong 90 phút. Các câu hình vẽ hoặc biểu thức phức tạp cần đối chiếu thủ công sau khi nộp.

Trên GitHub Pages, bộ đề được phục vụ trong gói mã hóa `timo-lop-2.bin`. Khi bấm thử thách lần đầu, nhập mã riêng trong hộp thoại **Mở bộ đề Toán Timo**. Bộ đề được giải mã trong bộ nhớ của tab trình duyệt. Tải lại trang hoặc mở tab mới sẽ cần nhập lại mã.

Dữ liệu rõ nằm trong `timo-data/` và được Git bỏ qua. Máy chủ riêng tư đọc thẳng dữ liệu từ thư mục này nếu có. Để tạo lại gói mã hóa, chạy `node scripts/build-timo-protected.mjs /duong-dan/den/tep-ma-rieng.txt` với tệp chứa mã riêng 32 ký tự được sinh từ 24 byte ngẫu nhiên. Giữ tệp mã riêng ở ngoài kho mã.
