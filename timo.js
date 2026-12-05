const timo = document.querySelector(".timo-map");
const timoRandom = timo.querySelector(".timo-random");
const timoMapStatus = timo.querySelector(".timo-map-status");
const timoExam = document.querySelector(".timo-exam");
const timoTitle = timoExam.querySelector("h2");
const timoQuestionTitle = timoExam.querySelector("#timo-question-title");
const timoQuestion = timoExam.querySelector(".timo-question");
const timoAnswer = timoExam.querySelector(".timo-answer");
const timoFields = timoExam.querySelector(".timo-fields");
const timoResult = timoExam.querySelector(".timo-result");
const timoFeedback = timoExam.querySelector(".timo-feedback");
const timoReference = timoExam.querySelector(".timo-reference");
const timoSubmit = timoExam.querySelector(".timo-submit");
const timoPrev = timoExam.querySelector(".timo-prev");
const timoNext = timoExam.querySelector(".timo-next");
const timoCheck = timoExam.querySelector(".timo-check");
const timoWorkspace = timoExam.querySelector(".timo-workspace");
const timoProgress = timoExam.querySelector("progress");
const timoCount = timoExam.querySelector(".timo-count");

let timoPapers;
let timoImages;
let timoAccessKey;
let timoLoad;
let timoNavigation = 0;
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

function validTimoPapers(papers, images) {
  const hasText = (value) => typeof value === "string" && value.trim().length > 0;
  const hasFigure = (name) => typeof name === "string" && /^figures\/[\w-]+\.webp$/.test(name) &&
    (images === undefined || hasText(images[name]));
  const validBlock = (block) => {
    if (!block || typeof block !== "object") return false;
    if (block.image !== undefined) return hasFigure(block.image) && hasText(block.alt);
    if (block.table !== undefined) {
      return Array.isArray(block.table) && block.table.length > 0 &&
        block.table.every((row) => Array.isArray(row) && row.length > 0 && row.every((cell) => typeof cell === "string"));
    }
    return hasText(block.text);
  };
  return Array.isArray(papers) && papers.length === 14 && papers.every((paper, index) =>
    Array.isArray(paper) && paper.length === 25 && paper.every((q, i) => {
      if (!q || q.number !== i + 1 || !hasText(q.prompt) || !hasText(q.vi)) return false;
      if (q.blocks !== undefined && !(Array.isArray(q.blocks) && q.blocks.every(validBlock))) return false;
      if (q.referenceImage !== undefined && !hasFigure(q.referenceImage)) return false;
      if (q.aliases !== undefined && !(Array.isArray(q.aliases) && q.aliases.every(hasText))) return false;
      if (index < 7) {
        return /^[ABCD]$/.test(q.answer) && Array.isArray(q.options) && q.options.length === 4 &&
          q.options.every((option) => option && typeof option.text === "string" &&
            (option.image === undefined ? hasText(option.text) : hasFigure(option.image)));
      }
      return q.answer === null ? hasText(q.referenceAnswer) || !!q.referenceImage : hasText(q.answer);
    })
  );
}

async function loadTimoPapers() {
  if (document.documentElement.hasAttribute("data-server-authenticated")) {
    const response = await fetch("./timo-data/exams.json");
    if (!response.ok) throw new Error("Missing private TIMO data");
    const papers = await response.json();
    if (!validTimoPapers(papers)) throw new Error("Invalid TIMO data");
    timoPapers = papers;
    return;
  }
  const response = await fetch("./timo-lop-2.bin", { cache: "no-cache" });
  if (!response.ok) throw new Error("Unavailable TIMO package");
  const bytes = new Uint8Array(await response.arrayBuffer());
  const clear = await crypto.subtle.decrypt({
    name: "AES-GCM",
    iv: bytes.subarray(0, 12),
    additionalData: new TextEncoder().encode("goc-hoc-tap/timo-lop-2/v1"),
  }, timoAccessKey, bytes.subarray(12));
  const { papers, images } = JSON.parse(new TextDecoder().decode(clear));
  if (!images || typeof images !== "object" || !validTimoPapers(papers, images)) throw new Error("Invalid TIMO package");
  timoPapers = papers;
  timoImages = images;
}

function resetTimoNavigation() {
  timoNavigation++;
  timoMapStatus.textContent = "";
}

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
  const navigation = ++timoNavigation;
  if (!timoPapers) {
    timoMapStatus.textContent = "Đang mở bộ đề…";
    const load = timoLoad ??= loadTimoPapers();
    try {
      await load;
    } catch {
      if (timoLoad === load) timoLoad = undefined;
      if (navigation === timoNavigation) {
        timoMapStatus.textContent = "Chưa mở được bộ đề. Bạn thử bấm lại thử thách.";
      }
      return;
    }
  }
  if (navigation !== timoNavigation || timo.hidden || dialog.open || timoExam.open) return;
  timoMapStatus.textContent = "";
  showTimoChallenge(index);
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
    index, mode, questions: timoPapers[index], answers: Array(25).fill(""),
    active: 0, submitted: false,
  };
  timoTitle.textContent = `Thử thách ${index + 1} · ${qualifying ? "Vòng loại" : "Vòng quốc gia"} · Đề ${index % 7 + 1}`;
  timoResult.textContent = "";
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

function matchesTimoAnswer(question, value) {
  const response = normalizeTimo(value);
  return question.answer !== null && [question.answer, ...(question.aliases ?? [])]
    .some((answer) => normalizeTimo(answer) === response);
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

function timoFigure(name, alt) {
  const image = document.createElement("img");
  image.src = timoAsset(name);
  image.alt = alt;
  return image;
}

function renderTimoBlock(block, questionNumber) {
  if (block.image) return timoFigure(block.image, block.alt);
  if (block.table) {
    const wrapper = document.createElement("div");
    wrapper.className = "timo-table-scroll";
    const table = document.createElement("table");
    if (block.caption) table.createCaption().textContent = block.caption;
    else table.setAttribute("aria-label", `Bảng dữ liệu câu ${questionNumber}`);
    const body = table.createTBody();
    for (const cells of block.table) {
      const row = body.insertRow();
      for (const value of cells) row.insertCell().textContent = value;
    }
    wrapper.append(table);
    return wrapper;
  }
  const paragraph = document.createElement("p");
  paragraph.textContent = block.text;
  return paragraph;
}

function showTimoQuestion(position, focus = false) {
  timoAttempt.active = position;
  const question = timoAttempt.questions[position];
  timoQuestionTitle.textContent = `Câu ${question.number} / 25`;
  const prompt = document.createElement("p");
  prompt.className = "timo-prompt";
  prompt.lang = "en";
  prompt.textContent = question.prompt;
  const translation = document.createElement("p");
  translation.className = "timo-translation";
  translation.lang = "vi";
  translation.textContent = question.vi;
  timoQuestion.replaceChildren(prompt, translation,
    ...(question.blocks ?? []).map((block) => renderTimoBlock(block, question.number)));
  const selected = timoAttempt.answers[position];
  timoAnswer.classList.toggle("timo-options", Boolean(question.options));
  if (question.options) {
    timoAnswer.replaceChildren(...question.options.map((option, index) => {
      const letter = "ABCD"[index];
      const button = document.createElement("button");
      button.type = "button";
      const marker = document.createElement("span");
      marker.className = "timo-option-letter";
      marker.textContent = letter;
      const value = document.createElement("span");
      value.className = "timo-option-value";
      value.textContent = option.text;
      if (option.image) {
        const alt = option.alt ?? (option.text ? "" : `Hình phương án ${letter}`);
        value.append(timoFigure(option.image, alt));
      }
      button.append(marker, " ", value);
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
  timoReference.replaceChildren();
  timoReference.hidden = !(timoAttempt.submitted && question.answer === null);
  if (!timoReference.hidden) {
    if (question.referenceAnswer) timoReference.textContent = question.referenceAnswer;
    if (question.referenceImage) {
      timoReference.append(timoFigure(question.referenceImage, question.referenceAlt ?? `Hình đáp án câu ${question.number}`));
    }
  }
  timoPrev.disabled = position === 0;
  timoNext.disabled = position === 24;
  updateTimoProgress();
  if (focus) timoQuestionTitle.focus();
}

function getTimoFeedback(question, selected) {
  if (!timoAttempt.submitted) return "";
  if (question.answer === null) return "Đáp án để đối chiếu";
  return matchesTimoAnswer(question, selected)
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
      const matches = matchesTimoAnswer(question, timoAttempt.answers[index]);
      number.dataset.result = matches ? "correct" : "incorrect";
      if (matches) correct++;
    }
  });
  const review = 25 - marked;
  timoResult.textContent = `${timedOut ? "Hết giờ. " : ""}Đúng ${correct}/${marked} câu chấm tự động.${review ? ` ${review} câu cần đối chiếu.` : ""}`;
  showTimoQuestion(timoAttempt.active);
}

timoCheck.addEventListener("click", () => {
  const { active, questions, answers } = timoAttempt;
  const question = questions[active];
  if (question.answer === null) {
    timoFeedback.textContent = "Câu này cần đối chiếu đáp án sau khi nộp bài.";
    return;
  }
  timoFeedback.textContent = matchesTimoAnswer(question, answers[active])
    ? "Đúng!"
    : "Chưa đúng. Bạn có thể thử lại.";
});

timoPrev.addEventListener("click", () => showTimoQuestion(timoAttempt.active - 1, true));
timoNext.addEventListener("click", () => showTimoQuestion(timoAttempt.active + 1, true));
timoSubmit.addEventListener("click", () => submitTimoExam());
timoExam.addEventListener("close", () => {
  if (!timoExam.open) stopTimoClock?.();
});
