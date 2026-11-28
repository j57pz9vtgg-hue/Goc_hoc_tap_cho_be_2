# Góc học tập cho bé

Trang học tập tĩnh gồm bốn hành tinh môn học. Mỗi môn có ba cấp độ và mỗi cấp độ có năm thử thách mẫu. Tiến độ được lưu trên trình duyệt đang sử dụng.

## Chạy trên máy

Chạy lệnh sau ở thư mục gốc của kho mã, rồi mở `http://127.0.0.1:8000/` trong trình duyệt.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## GitHub Pages

Trang sử dụng các tệp tĩnh ở thư mục gốc. Sau khi đưa mã lên nhánh cần xuất bản, mở **Settings → Pages**, chọn **Deploy from a branch**, chọn nhánh và thư mục **/(root)**.

## Nội dung

Tên môn, cấp độ và câu hỏi nằm trong `lessons.js`. Mỗi câu gồm đề bài, đáp án đúng, rồi hai phương án sai. Giao diện sẽ thay đổi vị trí đáp án đúng giữa các thử thách.
