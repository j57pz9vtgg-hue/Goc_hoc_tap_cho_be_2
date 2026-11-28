# Góc học tập cho bé

Trang học tập tĩnh gồm bốn hành tinh môn học. Mỗi môn có các lớp từ 1 đến 12, mỗi lớp có hai thử thách mẫu. Tiến độ được lưu trên trình duyệt đang sử dụng.

## Chạy trên máy

Chạy lệnh sau ở thư mục gốc của kho mã, rồi mở `http://127.0.0.1:8000/` trong trình duyệt.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## GitHub Pages

Trang sử dụng các tệp tĩnh ở thư mục gốc. Sau khi đưa mã lên nhánh cần xuất bản, mở **Settings → Pages**, chọn **Deploy from a branch**, chọn nhánh và thư mục **/(root)**.

## Nội dung

Tên môn, lớp và câu hỏi nằm trong `lessons.js`. Mỗi câu gồm đề bài, đáp án đúng, rồi hai phương án sai. Giao diện sẽ thay đổi vị trí đáp án đúng giữa các thử thách.

## Chế độ làm bài và Bingo

**Thi thử** chấm điểm sau khi nộp đáp án. **Luyện tập** phản hồi ngay và cho phép thử lại. Mỗi thử thách hiện có một câu hỏi mẫu.

Mở Bingo rồi bấm **Nói với Bingo** để dùng hội thoại tiếng Việt. Tính năng này cần quyền mic và trình duyệt hỗ trợ Web Speech API. Dịch vụ nhận dạng giọng nói của trình duyệt có thể cần Internet. Bingo trả lời theo chủ đề học tập có sẵn, và luôn có ô chat để sử dụng khi mic không khả dụng.
