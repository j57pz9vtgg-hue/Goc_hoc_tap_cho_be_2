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

## Chế độ làm bài và Bingo

**Thi thử** chấm điểm sau khi nộp đáp án. **Luyện tập** phản hồi ngay và cho phép thử lại. Mỗi thử thách hiện có một câu hỏi mẫu.

Mở Bingo rồi bấm **Nói với Bingo** để dùng hội thoại tiếng Việt. Tính năng này cần quyền mic và trình duyệt hỗ trợ Web Speech API. Dịch vụ nhận dạng giọng nói của trình duyệt có thể cần Internet. Bingo trả lời theo chủ đề học tập có sẵn, và luôn có ô chat để sử dụng khi mic không khả dụng.
