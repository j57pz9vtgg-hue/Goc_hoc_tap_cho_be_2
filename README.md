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

Nhập mã 32 ký tự một lần khi mở GitHub Pages. Trang dùng mã đó để giải mã bộ đề Toán Timo khi bạn bấm thử thách. Mã không được lưu trong Git hoặc bộ nhớ lưu trữ của trình duyệt. Tải lại trang hoặc mở tab mới sẽ cần nhập lại mã. Nội dung tĩnh ngoài bộ đề mã hóa vẫn có thể được đọc từ kho công khai.

## Toán Timo lớp 2

Mở **Toán Timo → Lớp 2**, rồi chọn một trong 14 thử thách. Mỗi bộ đề có 25 câu. Vòng loại dùng lựa chọn A–D trong 60 phút và Vòng quốc gia dùng ô điền đáp án trong 90 phút. Câu hỏi hiển thị bằng tiếng Anh và tiếng Việt. Học sinh chọn trực tiếp phương án hoặc điền câu trả lời. Các câu cần hình minh họa hiển thị hình cùng đề bài. Với 10 câu cần tự đối chiếu, đáp án mẫu xuất hiện ở từng câu sau khi nộp.

Trên GitHub Pages, bộ đề mã hóa `timo-lop-2.bin` được tải và giải mã trong bộ nhớ tab khi mở thử thách đầu tiên. Những thử thách tiếp theo trong tab dùng lại bộ đề đã mở.

Dữ liệu rõ nằm trong `timo-data/` và được Git bỏ qua. Cài thư mục này để máy chủ riêng tư phục vụ bộ đề sau khi đăng nhập máy chủ. Để tạo lại gói mã hóa và cập nhật giá trị dùng để kiểm tra mã vào web, chạy `node scripts/build-timo-protected.mjs /duong-dan/den/tep-ma-rieng.txt` với tệp chứa mã riêng 32 ký tự được sinh từ 24 byte ngẫu nhiên. Giữ tệp mã riêng ở ngoài kho mã.
