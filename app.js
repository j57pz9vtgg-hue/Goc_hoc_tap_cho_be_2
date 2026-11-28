const galaxy = document.querySelector(".galaxy");
const planets = document.querySelector(".planets");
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
let currentLevel;
let activeCards = [];
let carouselKey = "subjects";

function route(event) {
  const [subjectId, levelId] = location.hash.slice(1).split("/");
  const subject = subjects.find((item) => item.id === subjectId);
  const level = ["1", "2", "3"].indexOf(levelId);
  if (dialog.open) dialog.close();
  currentSubject = subject;
  currentLevel = level;
  if (subject) selected.set("subjects", subjects.indexOf(subject));
  if (subject && level >= 0) selected.set(subject.id, level);

  const showMap = Boolean(subject && level >= 0);
  galaxy.hidden = showMap;
  map.hidden = !showMap;
  if (showMap) renderMap(subject, level);
  else renderGalaxy(subject);
  if (event) {
    const target = showMap ? mapTitle : subject ? heading : activeCards[selected.get("subjects")];
    target.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

function renderGalaxy(subject) {
  const items = subject
    ? subject.levels.map((title, index) => ({
        title, art: moons[index], theme: "moon", subtitle: "",
        href: `#${subject.id}/${index + 1}`,
      }))
    : subjects.map((item) => ({ ...item, href: `#${item.id}`, theme: item.id }));

  carouselKey = subject?.id ?? "subjects";
  galaxyBack.hidden = !subject;
  heading.hidden = !subject;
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
    link.append(art, ribbon);
    return link;
  });
  planets.replaceChildren(...activeCards);
  showSelection(selected.get(carouselKey) ?? 0);
}

function showSelection(index) {
  selected.set(carouselKey, index);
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
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const focused = activeCards.includes(document.activeElement);
  moveSelection(event.key === "ArrowLeft" ? -1 : 1);
  if (focused) activeCards[selected.get(carouselKey)].focus({ preventScroll: true });
});

function completionKey(subject, level, index) {
  return `goc-hoc-tap:${subject.id}:${level}:${index}`;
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

function renderMap(subject, level) {
  mapTitle.textContent = subject.levels[level];
  mapSubtitle.textContent = subject.title;
  mapBack.href = `#${subject.id}`;
  checkpoints.replaceChildren(...lessons[subject.id][level].map((_, index) => {
    const number = index + 1;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "checkpoint";
    button.dataset.index = String(index);
    button.innerHTML = `<span class="completion" aria-hidden="true" hidden>✓</span>
      <span class="checkpoint-gem" aria-hidden="true"><span class="checkpoint-stars">✦ ✦ ✦</span>${number}</span>
      <span class="checkpoint-label">Thử thách ${number}</span>`;
    if (isCompleted(completionKey(subject, level, index))) markCheckpoint(button);
    button.addEventListener("click", () => openExercise(subject, level, index));
    return button;
  }));
}

function markCheckpoint(button) {
  const number = Number(button.dataset.index) + 1;
  button.querySelector(".completion").hidden = false;
  button.setAttribute("aria-label", `Thử thách ${number}, đã hoàn thành`);
}

function openExercise(subject, level, index) {
  const [prompt, correctAnswer, ...distractors] = lessons[subject.id][level][index];
  const choices = [...distractors];
  choices.splice((index + level) % 3, 0, correctAnswer);
  const key = completionKey(subject, level, index);
  question.lang = subject.id === "english" ? "en" : "vi";
  answers.lang = question.lang;
  category.textContent = `${subject.title} · ${subject.levels[level]}`;
  exerciseTitle.textContent = `Thử thách ${index + 1}`;
  question.textContent = prompt;
  feedback.textContent = "";
  answers.replaceChildren();

  for (const choice of choices) {
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = choice;
    option.setAttribute("aria-pressed", "false");
    option.addEventListener("click", () => {
      const correct = choice === correctAnswer;
      for (const answer of answers.children) {
        answer.classList.remove("correct", "incorrect");
        answer.setAttribute("aria-pressed", String(answer === option));
      }
      option.classList.add(correct ? "correct" : "incorrect");
      feedback.textContent = correct ? "Chính xác! Bé đã hoàn thành thử thách." : "Bé thử chọn đáp án khác nhé!";
      if (correct) {
        saveCompletion(key);
        markCheckpoint(checkpoints.children[index]);
      }
    });
    answers.append(option);
  }
  dialog.showModal();
}

randomButton.addEventListener("click", () => {
  const count = lessons[currentSubject.id][currentLevel].length;
  const all = Array.from({ length: count }, (_, index) => index);
  const unfinished = all.filter((index) => !isCompleted(completionKey(currentSubject, currentLevel, index)));
  const pool = unfinished.length ? unfinished : all;
  openExercise(currentSubject, currentLevel, pool[Math.floor(Math.random() * pool.length)]);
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
