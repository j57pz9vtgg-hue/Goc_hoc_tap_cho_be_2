const galaxy = document.querySelector(".galaxy");
const planets = document.querySelector(".planets");
const gradePicker = document.querySelector(".grade-picker");
const gradeSelect = gradePicker.querySelector("select");
const heading = document.querySelector(".level-heading");
const galaxyBack = document.querySelector(".galaxy-back");
const map = document.querySelector(".map");
const mapTitle = document.querySelector("#map-title");
const mapSubtitle = document.querySelector(".map-subtitle");
const mapBack = document.querySelector(".map-back");
const checkpoints = document.querySelector(".checkpoints");
const randomButton = document.querySelector(".random-lesson");
const dialog = document.querySelector(".exercise");
const category = dialog.querySelector(".exercise-category");
const exerciseTitle = dialog.querySelector("#exercise-title");
const question = dialog.querySelector(".question");
const answers = dialog.querySelector(".answers");
const feedback = dialog.querySelector(".feedback");

const moons = ["moon-1", "moon-2", "moon-3"];
const selected = new Map([["subjects", 1]]);
const completed = new Set();
let currentSubject;
let currentGrade;
let activeCards = [];
let carouselKey = "subjects";

function route(event) {
  const [subjectId, second, third] = location.hash.slice(1).split("/");
  const parent = subjects.find((item) => item.id === subjectId);
  const menu = document.querySelector(".violympic-menu");
  const nested = parent?.id === "violympic";
  const course = nested && [...menu.querySelectorAll("nav a")].find(link => link.hash === "#violympic/" + second);
  const subject = course ? { id: course.hash.slice(1), title: course.getAttribute("aria-label") } : parent;
  const gradeId = nested ? third : second;
  const showMenu = nested && !course;
  menu.hidden = !showMenu;
  galaxyBack.href = course ? "#violympic" : "#";
  const subjectGrades = subject?.grades ?? grades;
  const grade = subjectGrades.findIndex((number) => gradeId === `lop-${number}`);
  if (dialog.open) dialog.close();
  if (timoExam.open) timoExam.close();
  resetTimoNavigation();
  currentSubject = subject;
  currentGrade = grade;
  if (parent) selected.set("subjects", subjects.indexOf(parent));
  if (subject && grade >= 0) selected.set(subject.id, grade);

  const showMap = Boolean(subject && grade >= 0 && !showMenu);
  galaxy.hidden = showMap || showMenu;
  const showTimo = showMap && subject.id === "timo";
  document.querySelector(".timo-map").hidden = !showTimo;
  map.hidden = !showMap || showTimo;
  if (showTimo) renderTimo();
  else if (showMap) renderMap(subject, grade);
  else if (!showMenu) renderGalaxy(subject);
  if (event) {
    const target = showMenu ? document.querySelector("#violympic-title") : showTimo ? document.querySelector("#timo-title") : showMap ? mapTitle : subject ? heading : activeCards[selected.get("subjects")];
    target.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

function renderGalaxy(subject) {
  const items = subject
    ? (subject.grades ?? grades).map((number, index) => ({
        title: `Lớp ${number}`, art: moons[index % moons.length], theme: "moon", subtitle: "",
        href: `#${subject.id}/lop-${number}`,
      }))
    : subjects.map((item) => ({ ...item, href: `#${item.id}`, theme: item.id }));

  carouselKey = subject?.id ?? "subjects";
  galaxyBack.hidden = !subject;
  heading.hidden = !subject;
  gradePicker.hidden = !subject || items.length === 1;
  heading.textContent = subject?.title ?? "";
  activeCards = items.map((item) => {
    const link = document.createElement("a");
    link.className = `planet ${item.theme}`;
    link.href = item.href;
    const art = document.createElement("img");
    art.className = "planet-art";
    art.src = `./assets/${item.art}.webp`;
    art.alt = "";
    art.draggable = false;
    const ribbon = document.createElement("span");
    ribbon.className = "ribbon";
    const face = document.createElement("span");
    face.className = "ribbon-face";
    const title = document.createElement("strong");
    title.textContent = item.title;
    face.append(title);
    if (item.subtitle) {
      const subtitle = document.createElement("span");
      subtitle.textContent = item.subtitle;
      face.append(subtitle);
    }
    ribbon.append(face);
    if (item.id === "violympic") {
      art.alt = item.title;
      link.append(art);
    } else {
      link.append(art, ribbon);
    }
    return link;
  });
  planets.replaceChildren(...activeCards);
  for (const arrow of galaxy.querySelectorAll(".arrow")) arrow.hidden = items.length === 1;
  showSelection(selected.get(carouselKey) ?? 0);
}

function showSelection(index) {
  selected.set(carouselKey, index);
  if (!gradePicker.hidden) gradeSelect.value = String(index);
  activeCards.forEach((card, cardIndex) => {
    const distance = (cardIndex - index + activeCards.length) % activeCards.length;
    const positions = ["center", "right"];
    const position = positions[distance] ?? (distance === activeCards.length - 1 ? "left" : "offscreen");
    card.dataset.position = position;
    card.hidden = position === "offscreen";
  });
}

function moveSelection(direction) {
  const index = selected.get(carouselKey) ?? 0;
  showSelection((index + direction + activeCards.length) % activeCards.length);
}

document.querySelector(".previous").addEventListener("click", () => moveSelection(-1));
document.querySelector(".next").addEventListener("click", () => moveSelection(1));
galaxy.addEventListener("keydown", (event) => {
  if (event.target === gradeSelect) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const focused = activeCards.includes(document.activeElement);
  moveSelection(event.key === "ArrowLeft" ? -1 : 1);
  if (focused) activeCards[selected.get(carouselKey)].focus({ preventScroll: true });
});

for (const [index, number] of grades.entries()) {
  gradeSelect.add(new Option(`Lớp ${number}`, String(index)));
}
gradeSelect.addEventListener("change", () => showSelection(Number(gradeSelect.value)));

function completionKey(subject, grade, index) {
  return `goc-hoc-tap:${subject.id}:lop-${grades[grade]}:${index}`;
}

function isCompleted(key) {
  if (completed.has(key)) return true;
  try {
    return localStorage.getItem(key) === "done";
  } catch {
    return false;
  }
}

function saveCompletion(key) {
  completed.add(key);
  try {
    localStorage.setItem(key, "done");
  } catch {
    // Keep progress for the current visit when persistent browser storage is unavailable.
  }
}

function renderMap(subject, grade) {
  mapTitle.textContent = `Lớp ${grades[grade]}`;
  mapSubtitle.textContent = subject.title;
  mapBack.href = `#${subject.id}`;
  const entries = lessons[subject.id]?.[grade] ?? [];
  map.querySelector(".trail").hidden = !entries.length;
  map.querySelector(".map-empty").hidden = Boolean(entries.length);
  randomButton.disabled = !entries.length;
  checkpoints.replaceChildren(...entries.map((_, index) =>
    createCheckpoint(index, completionKey(subject, grade, index), () => openExercise(subject, grade, index))
  ));
}

function createCheckpoint(index, key, open) {
  const number = index + 1;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "checkpoint";
  button.dataset.index = String(index);
  button.innerHTML = `<span class="completion" aria-hidden="true" hidden>✓</span>
    <span class="checkpoint-gem" aria-hidden="true">${number}</span>
    <span class="checkpoint-label">Thử thách ${number}</span>`;
  if (isCompleted(key)) markCheckpoint(button);
  button.addEventListener("click", open);
  return button;
}

function markCheckpoint(button) {
  const number = Number(button.dataset.index) + 1;
  button.classList.add("is-complete");
  button.querySelector(".completion").hidden = false;
  button.setAttribute("aria-label", `Thử thách ${number}, đã hoàn thành`);
}

const modeScreen = dialog.querySelector(".mode-screen");
const questionScreen = dialog.querySelector(".question-screen");
const playBar = dialog.querySelector(".exercise-play-bar");
const exerciseProgress = playBar.querySelector("progress");
const exerciseCount = playBar.querySelector(".exercise-count");
const regularExamSeconds = 60;
const submitExercise = dialog.querySelector(".submit-exercise");
const finishExercise = dialog.querySelector(".finish-exercise");
const topics = {
  english: "Từ vựng và ngữ pháp",
  math: "Tính toán và suy luận",
  vietnamese: "Từ và câu tiếng Việt",
  science: "Quan sát và khám phá",
};
let challenge;
let attempt;
let modeOptions;
let stopRegularClock;

function exerciseMode() {
  return dialog.querySelector('input[name="mode"]:checked').value;
}

function updateMode() {
  dialog.querySelector(".mode-details").textContent = modeOptions[exerciseMode()];
}

function showChallengeMode(subject, grade, index, options) {
  modeOptions = options;
  dialog.dataset.subject = subject.id;
  dialog.dataset.phase = "mode";
  dialog.querySelector(".exercise-planet").src = `./assets/${subject.art}.webp`;
  category.textContent = `${subject.title} · Lớp ${grade} · Thử thách ${index + 1}`;
  exerciseTitle.textContent = "Chọn chế độ";
  dialog.querySelector(".exercise-plaque").textContent = options.plaque ?? subject.title;
  dialog.querySelector(".exercise-topic").textContent = options.topic;
  dialog.querySelector('input[value="exam"]').checked = true;
  modeScreen.hidden = false;
  playBar.hidden = true;
  questionScreen.hidden = true;
  updateMode();
  dialog.showModal();
  exerciseTitle.focus();
}

function openExercise(subject, grade, index) {
  challenge = { subject, grade, index };
  attempt = null;
  showChallengeMode(subject, grades[grade], index, {
    topic: topics[subject.id],
    exam: "1 câu hỏi · 1 điểm · 1 phút.",
    practice: "1 câu hỏi. Bạn sẽ biết ngay kết quả và có thể thử lại.",
    start: startExercise,
  });
}

function startChallengeClock(root, work, limit, onTimeout, focusTarget) {
  const countdown = root.querySelector(".challenge-countdown");
  const clock = root.querySelector(".challenge-clock");
  const value = clock.querySelector("strong");
  clock.querySelector("span").textContent = limit === null ? "Thời gian làm bài" : "Thời gian còn lại";
  const startsAt = performance.now() + 3000;
  const format = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  let pending = true;
  let interval;
  work.inert = true;
  countdown.hidden = false;
  value.textContent = format(limit ?? 0);
  function stop() {
    clearInterval(interval);
    work.inert = false;
    countdown.hidden = true;
  }
  function tick() {
    const elapsed = performance.now() - startsAt;
    if (elapsed < 0) {
      const count = String(Math.ceil(-elapsed / 1000));
      if (countdown.textContent !== count) countdown.textContent = count;
      return;
    }
    if (pending) {
      pending = false;
      work.inert = false;
      countdown.hidden = true;
      focusTarget.focus({ preventScroll: true });
    }
    const seconds = Math.floor(elapsed / 1000);
    const shown = limit === null ? seconds : Math.max(0, limit - seconds);
    const time = format(shown);
    if (value.textContent !== time) value.textContent = time;
    if (limit !== null && shown === 0) {
      stop();
      onTimeout();
    }
  }
  tick();
  interval = setInterval(tick, 100);
  return stop;
}

function startExercise(mode) {
  const { subject, grade, index } = challenge;
  const [prompt, correctAnswer, ...distractors] = lessons[subject.id][grade][index];
  const choices = [...distractors];
  choices.splice((index + grade) % 3, 0, correctAnswer);
  attempt = { mode, correctAnswer, selected: null, submitted: false };
  question.lang = subject.id === "english" ? "en" : "vi";
  answers.lang = question.lang;
  dialog.dataset.phase = "play";
  exerciseTitle.textContent = mode === "exam" ? "Thi thử" : "Luyện tập";
  exerciseProgress.value = 0;
  exerciseCount.textContent = "0/1 câu đã trả lời";
  question.textContent = prompt;
  feedback.textContent = "";
  submitExercise.hidden = mode !== "exam";
  submitExercise.disabled = true;
  finishExercise.hidden = true;
  modeScreen.hidden = true;
  playBar.hidden = false;
  questionScreen.hidden = false;
  answers.replaceChildren(...choices.map((choice) => {
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = choice;
    option.setAttribute("aria-pressed", "false");
    option.addEventListener("click", () => {
      attempt.selected = option;
      exerciseProgress.value = 1;
      exerciseCount.textContent = "1/1 câu đã trả lời";
      for (const answer of answers.children) {
        answer.classList.remove("correct", "incorrect");
        answer.setAttribute("aria-pressed", String(answer === option));
      }
      if (mode === "practice") gradeExercise();
      else submitExercise.disabled = false;
    });
    return option;
  }));
  exerciseTitle.focus();
  stopRegularClock = startChallengeClock(dialog, questionScreen, mode === "exam" ? regularExamSeconds : null, expireExercise, questionScreen.querySelector("h3"));
}

function expireExercise() {
  if (attempt.selected) {
    gradeExercise();
    feedback.textContent = `Hết giờ. ${feedback.textContent}`;
    return;
  }
  attempt.submitted = true;
  for (const option of answers.children) option.disabled = true;
  submitExercise.hidden = true;
  finishExercise.hidden = false;
  feedback.textContent = `Hết giờ. Đáp án đúng là ${attempt.correctAnswer}.`;
  finishExercise.focus();
}

function gradeExercise() {
  const { subject, grade, index } = challenge;
  const correct = attempt.selected.textContent === attempt.correctAnswer;
  attempt.selected.classList.add(correct ? "correct" : "incorrect");
  if (attempt.mode === "exam") {
    stopRegularClock?.();
    attempt.submitted = true;
    for (const option of answers.children) option.disabled = true;
    submitExercise.hidden = true;
    finishExercise.hidden = false;
    feedback.textContent = correct ? "Kết quả 1/1 điểm. Bạn đã hoàn thành thử thách!"
      : `Kết quả 0/1 điểm. Đáp án đúng là ${attempt.correctAnswer}.`;
    finishExercise.focus();
  } else {
    feedback.textContent = correct ? "Chính xác! Bạn đã hoàn thành thử thách." : "Bạn thử chọn đáp án khác nhé!";
    finishExercise.hidden = !correct;
  }
  if (correct) {
    saveCompletion(completionKey(subject, grade, index));
    markCheckpoint(checkpoints.children[index]);
  }
}

dialog.querySelector(".modes").addEventListener("change", updateMode);
dialog.querySelector(".start-exercise").addEventListener("click", () => modeOptions.start(exerciseMode()));
dialog.addEventListener("close", () => { if (!dialog.open) stopRegularClock?.(); });
submitExercise.addEventListener("click", gradeExercise);
finishExercise.addEventListener("click", () => dialog.close());

randomButton.addEventListener("click", () => {
  const count = lessons[currentSubject.id][currentGrade].length;
  const all = Array.from({ length: count }, (_, index) => index);
  const unfinished = all.filter((index) => !isCompleted(completionKey(currentSubject, currentGrade, index)));
  const pool = unfinished.length ? unfinished : all;
  openExercise(currentSubject, currentGrade, pool[Math.floor(Math.random() * pool.length)]);
});

const stars = document.querySelector(".stars");
let seed = 23;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const starField = document.createDocumentFragment();
for (let index = 0; index < 96; index++) {
  const star = document.createElement("i");
  const size = 2 + random() ** 3 * 13;
  star.className = "star";
  star.style.cssText = `left:${random() * 100}%;top:${random() * 100}%;width:${size}px;height:${size}px;opacity:${.09 + random() * .31}`;
  starField.append(star);
}
stars.append(starField);

window.addEventListener("hashchange", route);
route();
