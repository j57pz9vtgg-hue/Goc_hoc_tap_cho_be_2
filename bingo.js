const bingo = document.querySelector(".bingo");
const bingoGreeting = bingo.querySelector(".bingo-greeting");
const bingoToggle = bingo.querySelector(".bingo-toggle");
const bingoChat = bingo.querySelector(".bingo-chat");
const bingoLog = bingo.querySelector(".bingo-log");
const bingoForm = bingo.querySelector(".bingo-form");
const bingoInput = bingoForm.querySelector("input");

function toggleBingo(open) {
  if (!open) stopBingoVoice();
  bingoChat.hidden = !open;
  bingoGreeting.hidden = true;
  bingoToggle.setAttribute("aria-expanded", String(open));
  bingoToggle.setAttribute("aria-label", open ? "Thu gọn Bingo" : "Mở trò chuyện với Bingo");
  (open ? bingoInput : bingoToggle).focus();
}

function bingoReply(message) {
  const text = message.toLocaleLowerCase("vi").normalize("NFD")
    .replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d");
  const subject = dialog.open ? challenge.subject : currentSubject;
  if (/goi y|giup|khong hieu|dap an|kho qua|cau nay/.test(text)) {
    if (!dialog.open) return "Bạn hãy mở một thử thách rồi hỏi mình. Mình sẽ gợi ý theo môn đang học.";
    if (questionScreen.hidden) return "Chọn Luyện tập rồi bấm Bắt đầu để thử câu hỏi cùng mình.";
    if (attempt.mode === "exam" && !attempt.submitted) return "Bạn đang thi thử. Hãy làm theo cách của mình, rồi xem kết quả sau khi nộp bài nhé!";
    return topics[subject.id][1];
  }
  if (/thi thu|nop bai|diem/.test(text)) return "Trong Thi thử, bạn chọn một đáp án rồi bấm Nộp bài để xem điểm.";
  if (/luyen tap|thu lai/.test(text)) return "Trong Luyện tập, trang báo kết quả ngay. Nếu chưa đúng, bạn có thể chọn lại.";
  if (/cach hoc|bat dau|o dau|the nao|lam sao/.test(text)) return "Chọn một hành tinh môn học, chọn lớp, rồi mở một thử thách trên bản đồ.";
  if (/tieng anh|toan|khoa hoc|tieng viet|mon gi/.test(text)) return "Có bốn môn để khám phá: Toán, Tiếng Việt, Tiếng Anh và Khoa học. Mỗi môn có các lớp từ 1 đến 12.";
  if (/cam on/.test(text)) return "Cố lên nhé! Mình luôn ở đây khi bạn cần.";
  if (/chao|hello|^hi$/.test(text)) return subject ? `Chào bạn! Mình cùng khám phá môn ${subject.title} nhé?` : "Chào bạn! Hôm nay bạn muốn khám phá môn nào?";
  return "Mình có thể chỉ cách học hoặc gợi ý trong bài luyện tập. Bạn thử hỏi “Cách học” hoặc “Cho mình gợi ý” nhé.";
}

function sendBingo(message) {
  const cleaned = message.trim();
  if (!cleaned) return;
  const outgoing = document.createElement("p");
  outgoing.className = "bingo-message";
  outgoing.textContent = cleaned;
  const reply = document.createElement("p");
  reply.textContent = bingoReply(cleaned);
  bingoLog.append(outgoing, reply);
  bingoLog.scrollTop = bingoLog.scrollHeight;
  return reply.textContent;
}

bingoToggle.addEventListener("click", () => toggleBingo(bingoChat.hidden));
bingo.querySelector(".bingo-close").addEventListener("click", () => toggleBingo(false));
bingoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendBingo(bingoInput.value);
  bingoInput.value = "";
});
for (const button of bingo.querySelectorAll(".bingo-prompts button")) {
  button.addEventListener("click", () => sendBingo(button.textContent));
}

const bingoMic = bingo.querySelector(".bingo-mic");
const voiceStatus = bingo.querySelector(".bingo-voice-status");
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceRecognition = Recognition ? new Recognition() : null;
const narrator = window.speechSynthesis;
let voiceActive = false;
let recognitionRunning = false;
let recognizedText = "";
let spokenReply;

function stopBingoVoice(status = "") {
  voiceActive = false;
  recognizedText = "";
  bingoMic.setAttribute("aria-pressed", "false");
  bingoMic.textContent = "🎙 Nói với Bingo";
  voiceStatus.textContent = status;
  if (recognitionRunning) voiceRecognition.abort();
  if (spokenReply) {
    spokenReply = null;
    narrator.cancel();
  }
}

function listenToBingo() {
  if (!voiceActive || recognitionRunning) return;
  recognizedText = "";
  try {
    voiceStatus.textContent = "Đang mở mic…";
    voiceRecognition.start();
    recognitionRunning = true;
  } catch {
    stopBingoVoice("Chưa mở được mic. Bạn thử bật lại nhé.");
  }
}

if (voiceRecognition && narrator && window.SpeechSynthesisUtterance) {
  voiceRecognition.lang = "vi-VN";
  voiceRecognition.onstart = () => {
    if (voiceActive) voiceStatus.textContent = "Bingo đang nghe…";
  };
  voiceRecognition.onresult = (event) => {
    recognizedText = event.results[event.resultIndex][0].transcript;
  };
  voiceRecognition.onerror = (event) => {
    if (!voiceActive) return;
    const status = event.error === "not-allowed" || event.error === "service-not-allowed"
      ? "Hãy cấp quyền dùng mic cho trang rồi thử lại."
      : event.error === "no-speech"
        ? "Bingo chưa nghe rõ. Bấm mic để thử lại."
        : "Chưa nhận được giọng nói. Kiểm tra mic hoặc kết nối rồi thử lại.";
    stopBingoVoice(status);
  };
  voiceRecognition.onend = () => {
    recognitionRunning = false;
    if (!voiceActive) return;
    const reply = sendBingo(recognizedText);
    if (!reply) {
      stopBingoVoice("Bingo chưa nghe rõ. Bấm mic để thử lại.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(reply);
    utterance.lang = "vi-VN";
    utterance.rate = .92;
    spokenReply = utterance;
    voiceStatus.textContent = "Bingo đang trả lời…";
    utterance.onend = () => {
      if (spokenReply !== utterance) return;
      spokenReply = null;
      listenToBingo();
    };
    utterance.onerror = () => {
      if (spokenReply === utterance) {
        spokenReply = null;
        stopBingoVoice("Thiết bị chưa đọc được câu trả lời. Bạn vẫn có thể đọc trong khung chat.");
      }
    };
    narrator.speak(utterance);
  };
}

bingoMic.addEventListener("click", () => {
  if (voiceActive) {
    stopBingoVoice("Đã tắt mic.");
    return;
  }
  if (!voiceRecognition || !narrator || !window.SpeechSynthesisUtterance) {
    voiceStatus.textContent = "Trình duyệt này chưa hỗ trợ hội thoại bằng giọng nói. Bạn có thể dùng ô chat.";
    return;
  }
  if (recognitionRunning) return;
  voiceActive = true;
  bingoMic.setAttribute("aria-pressed", "true");
  bingoMic.textContent = "■ Dừng nói chuyện";
  listenToBingo();
});
dialog.addEventListener("close", () => stopBingoVoice());
window.addEventListener("pagehide", () => stopBingoVoice());
