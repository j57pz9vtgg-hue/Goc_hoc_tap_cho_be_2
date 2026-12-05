const gate = document.querySelector(".access-gate");
const accessForm = gate.querySelector("form");
const accessInput = gate.querySelector("input");
const accessSubmit = accessForm.querySelector("button");
const accessError = gate.querySelector(".access-error");
// This verifier uses a different input from the key that decrypts the TIMO package.
const accessHash = "c6f078ca4078e280ad7792c6cac432ef688add1da13559c3dfa479e0f0477411";

function unlockSite() {
  gate.hidden = true;
  document.querySelector("main").hidden = false;
  const selector = !timo.hidden ? "#timo-title" :
    !document.querySelector(".map").hidden ? "#map-title" : '[data-position="center"]';
  document.querySelector(selector)?.focus({ preventScroll: true });
}

function rejectAccess() {
  accessError.textContent = "Mã vào web chưa đúng. Bạn hãy kiểm tra rồi thử lại.";
  accessInput.setAttribute("aria-invalid", "true");
  accessInput.select();
}

if (document.documentElement.hasAttribute("data-server-authenticated")) unlockSite();

accessForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (accessSubmit.disabled) return;
  const code = accessInput.value.trim();
  if (!/^[A-Za-z0-9_-]{32}$/.test(code)) {
    rejectAccess();
    return;
  }
  if (!globalThis.crypto?.subtle) {
    accessError.textContent = "Hãy mở đường dẫn HTTPS để nhập mã vào web.";
    return;
  }
  accessSubmit.disabled = true;
  accessInput.readOnly = true;
  try {
    const encode = new TextEncoder();
    const verification = await crypto.subtle.digest("SHA-256", encode.encode("goc-hoc-tap/access/v2:" + code));
    const hex = Array.from(new Uint8Array(verification), (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (hex !== accessHash) {
      rejectAccess();
      return;
    }
    const secret = await crypto.subtle.digest("SHA-256", encode.encode(code));
    timoAccessKey = await crypto.subtle.importKey("raw", secret, "AES-GCM", false, ["decrypt"]);
    accessInput.value = "";
    unlockSite();
  } catch {
    accessError.textContent = "Chưa mở được trang. Bạn thử tải lại rồi nhập mã.";
  } finally {
    accessSubmit.disabled = false;
    accessInput.readOnly = false;
  }
});

accessInput.addEventListener("input", () => {
  accessError.textContent = "";
  accessInput.removeAttribute("aria-invalid");
});
