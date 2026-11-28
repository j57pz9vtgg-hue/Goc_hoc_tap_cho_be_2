const timo = document.querySelector(".timo-map");
const timoRandom = timo.querySelector(".timo-random");
const timoStatus = timo.querySelector(".timo-status");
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
const timoTimer = timoExam.querySelector(".timo-time strong");
const timoProgress = timoExam.querySelector("progress");
const timoCount = timoExam.querySelector(".timo-count");

let timoPapers;
let timoAttempt;
let timoClock;

async function renderTimo() {
  const rounds = timo.querySelector(".timo-rounds");
  if (!rounds.childElementCount) {
    for (const [roundIndex, title] of ["Vòng loại", "Vòng quốc gia"].entries()) {
      const section = document.createElement("section");
      const heading = document.createElement("h2");
      heading.textContent = title;
      const cards = document.createElement("div");
      cards.innerHTML = `<svg class="trail-line" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path d="M770 -30 Q840 80 720 100 C580 126 300 53 280 145 S335 345 425 365 S770 340 745 430 S350 560 285 635 S720 640 715 710 Q710 810 480 900 T510 1040"/>
      </svg>`;
      cards.className = "timo-cards";
      for (let number = 1; number <= 7; number++) {
        const index = roundIndex * 7 + number - 1;
        const button = document.createElement("button");
        button.type = "button";
        button.disabled = true;
        button.className = "checkpoint timo-card";
        button.dataset.index = String(index);
        const challengeNumber = index + 1;
        button.innerHTML = `<span class="completion" aria-hidden="true" hidden>✓</span>
          <span class="checkpoint-gem" aria-hidden="true"><span class="checkpoint-stars">✦ ✦ ✦</span>${challengeNumber}</span>
          <span class="checkpoint-label">Thử thách ${challengeNumber}</span>`;
        if (isCompleted(timoCompletionKey(index))) markCheckpoint(button);
        button.addEventListener("click", () => openTimoExam(index));
        cards.append(button);
      }
      section.append(heading, cards);
      rounds.append(section);
    }
  }
  if (timoPapers) return;
  timoStatus.textContent = "Đang tải bộ đề…";
  try {
    const response = await fetch("./timo-data/exams.json");
    if (!response.ok) throw new Error("Missing exam data");
    const papers = await response.json();
    if (!Array.isArray(papers) || papers.length !== 14 ||
        papers.some((paper) => !Array.isArray(paper) || paper.length !== 25)) {
      throw new Error("Invalid exam data");
    }
    timoPapers = papers;
    for (const button of rounds.querySelectorAll("button")) button.disabled = false;
    timoRandom.disabled = false;
    timoStatus.textContent = "";
  } catch {
    if (!timoPapers) timoStatus.textContent = "14 bộ đề nội bộ có trong bản web Toán Timo lớp 2 tải về.";
  }
}

function timoCompletionKey(index) {
  return `goc-hoc-tap:timo:lop-2:${index}`;
}

timoRandom.addEventListener("click", () => {
  openTimoExam(Math.floor(Math.random() * timoPapers.length));
});

function openTimoExam(index) {
  clearInterval(timoClock);
  const qualifying = index < 7;
  const minutes = qualifying ? 60 : 90;
  timoAttempt = {
    index, qualifying, questions: timoPapers[index], answers: Array(25).fill(""),
    active: 0, deadline: Date.now() + minutes * 60_000, submitted: false,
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
  updateTimoClock();
  timoClock = setInterval(updateTimoClock, 250);
}

function normalizeTimo(value) {
  return value.trim().normalize("NFKC").toLowerCase().replace(/,/g, ".").replace(/−/g, "-");
}

function updateTimoProgress() {
  const count = timoAttempt.answers.filter((answer) => answer.trim()).length;
  timoProgress.value = count;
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
    image.src = `./timo-data/${name}`;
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
      updateTimoProgress();
    });
    label.append(input);
    timoAnswer.replaceChildren(label);
  }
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
  clearInterval(timoClock);
  timoAttempt.submitted = true;
  saveCompletion(timoCompletionKey(timoAttempt.index));
  markCheckpoint(timo.querySelector(`.timo-card[data-index="${timoAttempt.index}"]`));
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
    timoKey.querySelector("img").src = `./timo-data/${timoAttempt.index + 1}/answer-key.webp`;
    timoKey.hidden = false;
  }
  showTimoQuestion(timoAttempt.active);
}

function updateTimoClock() {
  const seconds = Math.max(0, Math.ceil((timoAttempt.deadline - Date.now()) / 1000));
  timoTimer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  if (!seconds) submitTimoExam(true);
}

timoPrev.addEventListener("click", () => showTimoQuestion(timoAttempt.active - 1, true));
timoNext.addEventListener("click", () => showTimoQuestion(timoAttempt.active + 1, true));
timoSubmit.addEventListener("click", () => submitTimoExam());
timoExam.addEventListener("close", () => {
  if (!timoExam.open) clearInterval(timoClock);
});
