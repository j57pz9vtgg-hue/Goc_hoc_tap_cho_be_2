const subjects = [
  { id: "science", title: "Khoa học", art: "science", subtitle: "Khám phá thế giới", levels: ["Khám phá", "Quan sát", "Thí nghiệm"] },
  { id: "math", title: "Toán", art: "study", subtitle: "Vương quốc con số", levels: ["Cơ bản", "Luyện tập", "Nâng cao"] },
  { id: "english", title: "Tiếng Anh", art: "junior", subtitle: "Hành tinh ngôn ngữ", levels: ["Starters", "Movers", "Flyers"] },
  { id: "vietnamese", title: "Tiếng Việt", art: "primary", subtitle: "Khám phá tiếng Việt", levels: ["Cơ bản", "Luyện tập", "Nâng cao"] },
];

const lessons = {
  math: [
    [
      ["3 + 4 bằng bao nhiêu?", "7", "6", "8"],
      ["9 − 5 bằng bao nhiêu?", "4", "5", "3"],
      ["Số nào lớn nhất?", "8", "3", "6"],
      ["Số nào đứng ngay sau số 12?", "13", "11", "14"],
      ["Hình tam giác có bao nhiêu cạnh?", "3", "4", "5"],
    ],
    [
      ["6 × 4 bằng bao nhiêu?", "24", "20", "28"],
      ["35 ÷ 5 bằng bao nhiêu?", "7", "6", "8"],
      ["Một nửa của 18 là bao nhiêu?", "9", "6", "12"],
      ["Hình vuông cạnh 5 cm có chu vi bao nhiêu?", "20 cm", "10 cm", "25 cm"],
      ["2 giờ bằng bao nhiêu phút?", "120 phút", "60 phút", "100 phút"],
    ],
    [
      ["3/4 + 1/4 bằng bao nhiêu?", "1", "1/2", "3/8"],
      ["25% của 80 bằng bao nhiêu?", "20", "25", "40"],
      ["Hình chữ nhật dài 9 cm và rộng 4 cm có diện tích bao nhiêu?", "36 cm²", "26 cm²", "13 cm²"],
      ["Nếu 3 × x = 42 thì x bằng bao nhiêu?", "14", "12", "15"],
      ["Phân số nào bằng 0,75?", "3/4", "1/4", "7/5"],
    ],
  ],
  english: [
    [
      ["Which animal says “meow”?", "A cat", "A dog", "A duck"],
      ["What colour is a ripe banana?", "Yellow", "Blue", "Purple"],
      ["Choose the word for a red fruit.", "Apple", "Chair", "Bike"],
      ["How many legs does a bird have?", "Two", "Four", "Six"],
      ["Complete the sentence: I _____ a book.", "have", "has", "having"],
    ],
    [
      ["Mia _____ her bike to school every day.", "rides", "ride", "riding"],
      ["We _____ to the park yesterday.", "went", "go", "going"],
      ["Which word means the opposite of “tall”?", "Short", "Long", "Big"],
      ["There _____ two apples on the table.", "are", "is", "am"],
      ["Which of these is the opposite of “in front of”?", "Behind", "Next to", "Above"],
    ],
    [
      ["If it rains this afternoon, we _____ at home.", "will stay", "stayed", "staying"],
      ["I have lived here _____ 2020.", "since", "for", "during"],
      ["This book is _____ than the last one.", "more interesting", "most interesting", "the interesting"],
      ["My friend asked me _____ I was ready.", "whether", "because", "although"],
      ["The person _____ helped me was very kind.", "who", "which", "where"],
    ],
  ],
  vietnamese: [
    [
      ["Từ nào chỉ một loài hoa?", "Hoa sen", "Bầu trời", "Con mèo"],
      ["Tiếng nào bắt đầu bằng chữ “m”?", "Mẹ", "Bà", "Cô"],
      ["Tìm từ chỉ đồ dùng học tập.", "Bút chì", "Quả cam", "Cá vàng"],
      ["Từ nào trái nghĩa với “cao”?", "Thấp", "Dài", "Rộng"],
      ["Câu nào dùng để chào hỏi?", "Cháu chào bà ạ!", "Trời đang mưa.", "Cây rất cao."],
    ],
    [
      ["Từ nào đồng nghĩa với “chăm chỉ”?", "Siêng năng", "Lười biếng", "Vui vẻ"],
      ["Câu hỏi thường kết thúc bằng dấu gì?", "Dấu chấm hỏi", "Dấu phẩy", "Dấu chấm"],
      ["Tìm động từ trong câu “Bé đọc sách”.", "Đọc", "Bé", "Sách"],
      ["Từ nào chỉ đặc điểm của quả chanh?", "Chua", "Chạy", "Nghe"],
      ["Cụm nào là chủ ngữ trong câu “Đàn chim bay về tổ”?", "Đàn chim", "Bay về", "Về tổ"],
    ],
    [
      ["Câu nào có hình ảnh so sánh?", "Mặt hồ phẳng như gương.", "Gió thổi qua hồ.", "Mẹ đi ra hồ."],
      ["Câu nào có hình ảnh nhân hóa?", "Chị gió thì thầm qua kẽ lá.", "Lá cây màu xanh.", "Bé nhìn chiếc lá."],
      ["Từ nào là từ láy?", "Long lanh", "Học tập", "Nhà cửa"],
      ["Từ “vì” trong câu “Bé đến muộn vì trời mưa” báo hiệu điều gì?", "Nguyên nhân", "Địa điểm", "Thời gian"],
      ["Tìm cặp quan hệ từ chỉ điều kiện và kết quả.", "Nếu … thì …", "Tuy … nhưng …", "Không những … mà còn …"],
    ],
  ],
  science: [
    [
      ["Bộ phận nào của cây hút nước từ đất?", "Rễ", "Hoa", "Quả"],
      ["Con vật nào sống dưới nước?", "Cá", "Gà", "Thỏ"],
      ["Giác quan nào giúp bé nghe tiếng nhạc?", "Thính giác", "Vị giác", "Thị giác"],
      ["Vật nào phát ra ánh sáng?", "Mặt Trời", "Chiếc ghế", "Quyển vở"],
      ["Nước đá ở thể nào?", "Thể rắn", "Thể lỏng", "Thể khí"],
    ],
    [
      ["Khi được làm nóng, nước có thể biến thành gì?", "Hơi nước", "Đất", "Đá"],
      ["Nam châm hút vật nào?", "Đinh sắt", "Que gỗ", "Tờ giấy"],
      ["Bóng của vật hình thành khi vật làm gì?", "Cản ánh sáng", "Làm lạnh không khí", "Hút nước"],
      ["Cơ quan nào bơm máu đi khắp cơ thể?", "Tim", "Phổi", "Dạ dày"],
      ["Trái Đất quay quanh thiên thể nào?", "Mặt Trời", "Mặt Trăng", "Sao Hỏa"],
    ],
    [
      ["Giọt nước đọng ngoài cốc lạnh là hiện tượng gì?", "Ngưng tụ", "Nóng chảy", "Đông đặc"],
      ["Trong một chuỗi thức ăn, sinh vật nào thường tự tạo thức ăn?", "Cây xanh", "Chim sẻ", "Cáo"],
      ["Muốn thử tác dụng của ánh sáng lên cây, yếu tố nào cần thay đổi giữa hai chậu?", "Lượng ánh sáng", "Cả lượng nước và loại đất", "Cả loài cây và lượng nước"],
      ["Vật liệu nào thường dẫn điện tốt?", "Đồng", "Cao su", "Nhựa"],
      ["Điều gì trực tiếp tạo ra ngày và đêm?", "Trái Đất tự quay", "Mặt Trăng tự quay", "Mây che ánh sáng"],
    ],
  ],
};
