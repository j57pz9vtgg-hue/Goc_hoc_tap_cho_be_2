const form = document.querySelector("#login");
const password = document.querySelector("#password");
const error = document.querySelector("#error");
const eye = document.querySelector("#eye");
const submit = form.querySelector("[type=submit]");
const selection = document.querySelector("#selection");
const detail = document.querySelector("#detail");
let worldUrl;
eye.addEventListener("click", () => {
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  eye.setAttribute("aria-pressed", String(visible));
  eye.setAttribute("aria-label", visible ? "Ẩn mật khẩu" : "Hiện mật khẩu");
});
function render() {
  const inside = Boolean(worldUrl) && location.hash === "#violympic";
  form.hidden = Boolean(worldUrl);
  selection.hidden = !worldUrl || inside;
  detail.hidden = !inside;
  if (worldUrl) (inside ? detail : selection).querySelector("h1").focus();
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  error.textContent = "";
  try {
    const response = await fetch("./assets/world.bin");
    if (!response.ok) throw new Error("download");
    const bytes = new Uint8Array(await response.arrayBuffer());
    const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.value.trim()), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey({name:"PBKDF2", hash:"SHA-256", iterations:210000, salt:bytes.slice(0,16)}, material, {name:"AES-GCM", length:256}, false, ["decrypt"]);
    const art = await crypto.subtle.decrypt({name:"AES-GCM", iv:bytes.slice(16,28)}, key, bytes.slice(28));
    worldUrl = URL.createObjectURL(new Blob([art], {type:"image/webp"}));
    document.querySelector("#world img").src = worldUrl;
    password.value = "";
    render();
  } catch (cause) {
    error.textContent = cause.name === "OperationError" ? "Mật khẩu chưa đúng. Bạn thử lại nhé." : "Chưa tải được hành tinh. Bạn thử lại nhé.";
    password.focus();
  } finally {
    submit.disabled = false;
  }
});
document.querySelector("#world").onclick = () => { location.hash = "violympic"; };
document.querySelector("#back").onclick = () => { location.hash = ""; };
window.addEventListener("hashchange", render);
