const timo = document.querySelector(".timo-map");
const timoRandom = timo.querySelector(".timo-random");
const timoUnlock = document.querySelector(".timo-unlock");
const timoUnlockForm = timoUnlock.querySelector(".timo-code-form");
const timoCode = timoUnlockForm.querySelector("input");
const timoUnlockSubmit = timoUnlockForm.querySelector("button");
const timoUnlockStatus = timoUnlockForm.querySelector(".timo-unlock-status");
const timoExam = document.querySelector(".timo-exam");
const timoTitle = timoExam.querySelector("h2");
const timoQuestionTitle = timoExam.querySelector("#timo-question-title");
const timoQuestion = timoExam.querySelector(".timo-question");
const timoAnswer = timoExam.querySelector(".timo-answer");
const timoFields = timoExam.querySelector(".timo-fields");
const timoResult = timoExam.querySelector(".timo-result");
const timoFeedback = timoExam.querySelector(".timo-feedback");
const timoKey = timoExam.querySelector(".timo-key");
const timoSubmit = timoExam.querySelector(".timo-submit");
const timoPrev = timoExam.querySelector(".timo-prev");
const timoNext = timoExam.querySelector(".timo-next");
const timoCheck = timoExam.querySelector(".timo-check");
const timoWorkspace = timoExam.querySelector(".timo-workspace");
const timoProgress = timoExam.querySelector("progress");
const timoCount = timoExam.querySelector(".timo-count");

let timoPapers;
let timoImages;
let timoPlainLoad;
let timoEncryptedLoad;
let timoUnlockIndex;
let timoAttempt;
let stopTimoClock;

function renderTimo() {
  const rounds = timo.querySelector(".timo-rounds");
  if (!rounds.childElementCount) {
    for (const [roundIndex, title] of ["Vòng loại", "Vòng quốc gia"].entries()) {
      const section = document.createElement("section");
      const heading = document.createElement("h2");
      heading.textContent = title;
      const cards = document.createElement("div");
      cards.innerHTML = `<svg class="trail-line" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path d="M770 -30 Q840 90 720 120 C580 145 300 53 280 145 S335 345 425 365 S770 340 745 430 S350 560 285 635 S720 640 715 710 Q710 810 480 900 T510 1040"/>
      </svg>`;
      cards.className = "timo-cards";
      for (let number = 1; number <= 7; number++) {
        const index = roundIndex * 7 + number - 1;
        const button = createCheckpoint(index, timoCompletionKey(index), () => openTimoChallenge(index));
        button.classList.add("timo-card");
        cards.append(button);
      }
      section.append(heading, cards);
      rounds.append(section);
    }
  }
  timoRandom.disabled = false;
}

function validTimoPapers(papers) {
  return Array.isArray(papers) && papers.length === 14 &&
    papers.every((paper) => Array.isArray(paper) && paper.length === 25);
}

async function loadTimoServerData() {
  try {
    const response = await fetch("./timo-data/exams.json");
    if (!response.ok) return;
    const papers = await response.json();
    if (validTimoPapers(papers)) timoPapers = papers;
  } catch {
    // A private deployment can also use the encrypted package.
  }
}

async function fetchTimoPackage() {
  const response = await fetch("./timo-lop-2.bin", { cache: "no-cache" });
  if (!response.ok) throw new Error("Unavailable TIMO data");
  return new Uint8Array(await response.arrayBuffer());
}

async function unlockTimoPackage(bytes, code) {
  const encode = new TextEncoder();
  const digest = await crypto.subtle.digest("SHA-256", encode.encode(code));
  const key = await crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["decrypt"]);
  const clear = await crypto.subtle.decrypt({
    name: "AES-GCM",
    iv: bytes.subarray(0, 12),
    additionalData: encode.encode("goc-hoc-tap/timo-lop-2/v1"),
  }, key, bytes.subarray(12));
  return JSON.parse(new TextDecoder().decode(clear));
}

timoUnlockForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = timoCode.value.trim();
  if (!/^[A-Za-z0-9_-]{32}$/.test(code)) {
    timoUnlockStatus.textContent = "Mã riêng chưa đúng. Hãy sao chép đủ 32 ký tự.";
    return;
  }
  if (!globalThis.crypto?.subtle) {
    timoUnlockStatus.textContent = "Hãy mở trang bằng link HTTPS để nhập mã riêng.";
    return;
  }
  timoCode.disabled = true;
  timoUnlockSubmit.disabled = true;
  timoUnlockStatus.textContent = "Đang mở bộ đề…";
  try {
    let bytes;
    try {
      timoEncryptedLoad ??= fetchTimoPackage();
      bytes = await timoEncryptedLoad;
    } catch {
      timoEncryptedLoad = undefined;
      timoUnlockStatus.textContent = "Chưa tải được bộ đề. Bạn thử lại sau khi kiểm tra mạng.";
      return;
    }
    let data;
    try {
      data = await unlockTimoPackage(bytes, code);
    } catch {
      timoUnlockStatus.textContent = "Mã riêng chưa đúng. Bạn hãy kiểm tra rồi thử lại.";
      return;
    }
    if (!validTimoPapers(data.papers) || !data.images) {
      timoUnlockStatus.textContent = "Gói đề không hợp lệ.";
      return;
    }
    timoPapers = data.papers;
    timoImages = data.images;
    if (timoUnlock.open) {
      timoUnlock.close();
      showTimoChallenge(timoUnlockIndex);
    }
  } finally {
    timoCode.disabled = false;
    timoUnlockSubmit.disabled = false;
    if (timoUnlock.open) {
      timoCode.focus();
      timoCode.select();
    } else {
      timoUnlockForm.reset();
    }
  }
});

function timoAsset(name) {
  return timoImages ? `data:image/webp;base64,${timoImages[name]}` : `./timo-data/${name}`;
}

function timoCompletionKey(index) {
  return `goc-hoc-tap:timo:lop-2:${index}`;
}

timoRandom.addEventListener("click", () => {
  const total = timo.querySelectorAll(".timo-card").length;
  openTimoChallenge(Math.floor(Math.random() * total));
});

async function openTimoChallenge(index) {
  if (!timoPapers && document.documentElement.hasAttribute("data-server-authenticated")) {
    await (timoPlainLoad ??= loadTimoServerData());
  }
  if (timo.hidden || dialog.open || timoExam.open || timoUnlock.open) return;
  if (timoPapers) {
    showTimoChallenge(index);
  } else {
    timoUnlockIndex = index;
    timoUnlockStatus.textContent = "";
    timoUnlockForm.reset();
    timoUnlock.showModal();
    timoCode.focus();
  }
}

function showTimoChallenge(index) {
  const subject = subjects.find((item) => item.id === "timo");
  const qualifying = index < 7;
  const plaque = `${qualifying ? "Vòng loại" : "Vòng quốc gia"} · Đề ${index % 7 + 1}`;
  const minutes = qualifying ? 60 : 90;
  showChallengeMode(subject, 2, index, {
    plaque,
    topic: qualifying ? "25 câu trắc nghiệm" : "25 câu điền đáp án",
    exam: `Thời gian làm bài: ${minutes} phút. Kết quả hiện sau khi nộp bài.`,
    practice: "Không giới hạn thời gian. Bạn có thể kiểm tra từng câu trước khi nộp bài.",
    start: (mode) => {
      dialog.close();
      openTimoExam(index, mode, minutes);
    },
  });
}

function openTimoExam(index, mode, minutes) {
  stopTimoClock?.();
  const qualifying = index < 7;
  timoAttempt = {
    index, qualifying, mode, questions: timoPapers[index], answers: Array(25).fill(""),
    active: 0, submitted: false,
  };
  timoTitle.textContent = `Thử thách ${index + 1} · ${qualifying ? "Vòng loại" : "Vòng quốc gia"} · Đề ${index % 7 + 1}`;
  timoResult.textContent = "";
  timoKey.hidden = true;
  timoKey.open = false;
  timoKey.querySelector("img").removeAttribute("src");
  timoSubmit.disabled = false;
  timoFields.replaceChildren(...timoAttempt.questions.map((question, position) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = question.number;
    button.setAttribute("aria-label", `Câu ${question.number}`);
    button.addEventListener("click", () => showTimoQuestion(position, true));
    return button;
  }));
  timoExam.showModal();
  showTimoQuestion(0);
  timoTitle.focus();
  stopTimoClock = startChallengeClock(
    timoExam, timoWorkspace, mode === "exam" ? minutes * 60 : null,
    () => submitTimoExam(true), timoQuestionTitle
  );
}

function normalizeTimo(value) {
  return value.trim().normalize("NFKC").toLowerCase().replace(/,/g, ".").replace(/−/g, "-");
}

function updateTimoProgress() {
  const count = timoAttempt.answers.filter((answer) => answer.trim()).length;
  timoProgress.value = count;
  timoCheck.disabled = !timoAttempt.answers[timoAttempt.active].trim();
  timoCount.textContent = `${count}/25 câu đã trả lời`;
  for (const [index, button] of [...timoFields.children].entries()) {
    button.classList.toggle("answered", Boolean(timoAttempt.answers[index].trim()));
    if (index === timoAttempt.active) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
}

function showTimoQuestion(position, focus = false) {
  timoAttempt.active = position;
  const question = timoAttempt.questions[position];
  timoQuestionTitle.textContent = `Câu ${question.number} / 25`;
  timoQuestion.replaceChildren(...question.images.map((name, index) => {
    const image = document.createElement("img");
    image.src = timoAsset(name);
    image.alt = index ? "Phần tiếp theo của câu hỏi" : question.text;
    return image;
  }));
  const selected = timoAttempt.answers[position];
  if (timoAttempt.qualifying) {
    timoAnswer.replaceChildren(...["A", "B", "C", "D"].map((letter) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = letter;
      button.setAttribute("aria-pressed", String(letter === selected));
      button.disabled = timoAttempt.submitted;
      button.addEventListener("click", () => {
        timoAttempt.answers[position] = letter;
        timoFeedback.textContent = "";
        for (const option of timoAnswer.children) {
          option.setAttribute("aria-pressed", String(option === button));
        }
        updateTimoProgress();
      });
      return button;
    }));
  } else {
    const label = document.createElement("label");
    label.textContent = "Đáp án của bạn";
    const input = document.createElement("input");
    input.type = "text";
    input.autocomplete = "off";
    input.maxLength = 100;
    input.value = selected;
    input.readOnly = timoAttempt.submitted;
    input.addEventListener("input", () => {
      timoAttempt.answers[position] = input.value;
      timoFeedback.textContent = "";
      updateTimoProgress();
    });
    label.append(input);
    timoAnswer.replaceChildren(label);
  }
  timoCheck.hidden = timoAttempt.mode !== "practice" || timoAttempt.submitted;
  timoFeedback.textContent = getTimoFeedback(question, selected);
  timoPrev.disabled = position === 0;
  timoNext.disabled = position === 24;
  updateTimoProgress();
  if (focus) timoQuestionTitle.focus();
}

function getTimoFeedback(question, selected) {
  if (!timoAttempt.submitted) return "";
  if (question.answer === null) return "Câu này cần đối chiếu với đáp án.";
  return normalizeTimo(selected) === normalizeTimo(question.answer)
    ? "Đúng!"
    : `Đáp án: ${question.answer}`;
}

function submitTimoExam(timedOut = false) {
  if (timoAttempt.submitted) return;
  stopTimoClock?.();
  timoAttempt.submitted = true;
  if (!timedOut || timoAttempt.answers.some((answer) => answer.trim())) {
    saveCompletion(timoCompletionKey(timoAttempt.index));
    markCheckpoint(timo.querySelector(`.timo-card[data-index="${timoAttempt.index}"]`));
  }
  timoSubmit.disabled = true;
  let correct = 0;
  let marked = 0;
  timoAttempt.questions.forEach((question, index) => {
    const number = timoFields.children[index];
    if (question.answer === null) {
      number.dataset.result = "review";
    } else {
      marked++;
      const matches = normalizeTimo(timoAttempt.answers[index]) === normalizeTimo(question.answer);
      number.dataset.result = matches ? "correct" : "incorrect";
      if (matches) correct++;
    }
  });
  const review = 25 - marked;
  timoResult.textContent = `${timedOut ? "Hết giờ. " : ""}Đúng ${correct}/${marked} câu chấm tự động.${review ? ` ${review} câu cần đối chiếu.` : ""}`;
  if (review) {
    timoKey.querySelector("img").src = timoAsset(`${timoAttempt.index + 1}/answer-key.webp`);
    timoKey.hidden = false;
  }
  showTimoQuestion(timoAttempt.active);
}

timoCheck.addEventListener("click", () => {
  const { active, questions, answers } = timoAttempt;
  const { answer } = questions[active];
  if (answer === null) {
    timoFeedback.textContent = "Câu này cần đối chiếu đáp án sau khi nộp bài.";
    return;
  }
  timoFeedback.textContent = normalizeTimo(answers[active]) === normalizeTimo(answer)
    ? "Đúng!"
    : "Chưa đúng. Bạn có thể thử lại.";
});

timoPrev.addEventListener("click", () => showTimoQuestion(timoAttempt.active - 1, true));
timoNext.addEventListener("click", () => showTimoQuestion(timoAttempt.active + 1, true));
timoSubmit.addEventListener("click", () => submitTimoExam());
timoExam.addEventListener("close", () => {
  if (!timoExam.open) stopTimoClock?.();
});
