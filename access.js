const gate = document.querySelector(".access-gate");
const accessForm = gate.querySelector("form");
const accessInput = gate.querySelector("input");
const accessError = gate.querySelector(".access-error");
const accessKey = "goc-hoc-tap:access-v1";
const demoCode = "HocVui-4827";

function unlockSite() {
  gate.hidden = true;
  document.querySelector("main").hidden = false;
}

if (document.documentElement.hasAttribute("data-server-authenticated")) {
  unlockSite();
} else {
  try {
    if (sessionStorage.getItem(accessKey) === "open") unlockSite();
  } catch {
    // Opening the site still works if session storage is unavailable.
  }
}

accessForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (accessInput.value !== demoCode) {
    accessError.textContent = "Mật khẩu chưa đúng. Bạn thử lại nhé.";
    accessInput.setAttribute("aria-invalid", "true");
    accessInput.select();
    return;
  }

  try {
    sessionStorage.setItem(accessKey, "open");
  } catch {
    // The site is unlocked for this visit.
  }
  accessInput.value = "";
  unlockSite();
  const selector = document.querySelector(".map").hidden ? '[data-position="center"]' : "#map-title";
  document.querySelector(selector)?.focus({ preventScroll: true });
});

accessInput.addEventListener("input", () => {
  accessError.textContent = "";
  accessInput.removeAttribute("aria-invalid");
});
