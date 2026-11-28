import { createHash, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";

const password = process.env.SITE_PASSWORD;
if (!password || password.length < 16 || !/^[\x21-\x7e]+$/.test(password)) {
  throw new Error("Set SITE_PASSWORD to at least 16 printable ASCII characters without spaces.");
}

const username = "chu-web";
const hash = (value) => createHash("sha256").update(value).digest();
const credentials = hash(Buffer.from(`${username}:${password}`).toString("base64"));
const types = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  json: "application/json; charset=utf-8",
  bin: "application/octet-stream",
  webp: "image/webp",
};
const files = new Map();
const assetDirectory = new URL("./assets/", import.meta.url);
const assets = await readdir(assetDirectory, { withFileTypes: true });
const publicFiles = [
  "index.html", "style.css", "app.js", "access.js", "lessons.js", "timo.js", "timo-lop-2.bin",
];
for (const asset of assets) {
  if (asset.isFile() && /^[a-z0-9-]+\.webp$/.test(asset.name)) publicFiles.push(`assets/${asset.name}`);
}
const timoRoot = new URL("./timo-data/", import.meta.url);
const timoData = await readdir(timoRoot, { withFileTypes: true }).catch((error) => {
  if (error.code === "ENOENT") return [];
  throw error;
});
for (const entry of timoData) {
  if (entry.isFile() && entry.name === "exams.json") publicFiles.push("timo-data/exams.json");
  if (!entry.isDirectory() || !/^(?:[1-9]|1[0-4])$/.test(entry.name)) continue;
  for (const image of await readdir(new URL(`${entry.name}/`, timoRoot), { withFileTypes: true })) {
    if (image.isFile() && /^(?:\d+(?:-continued)?|answer-key)\.webp$/.test(image.name)) {
      publicFiles.push(`timo-data/${entry.name}/${image.name}`);
    }
  }
}
for (const name of publicFiles) {
  let body = await readFile(new URL(name, import.meta.url));
  if (name === "index.html") {
    body = Buffer.from(body.toString("utf8").replace('<html lang="vi">', '<html lang="vi" data-server-authenticated>'));
  }
  files.set(`/${name}`, {
    body,
    type: types[name.split(".").at(-1)],
  });
}
files.set("/", files.get("/index.html"));

createServer((request, response) => {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");

  const authorization = request.headers.authorization ?? "";
  const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization);
  if (!match || !timingSafeEqual(hash(match[1]), credentials)) {
    response.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="Goc hoc tap", charset="UTF-8"',
      "Content-Type": "text/plain; charset=utf-8",
    }).end("Nhập tên người dùng và mật khẩu để mở Góc học tập.");
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const path = request.url?.split("?", 1)[0];
  const file = files.get(path);
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  response.writeHead(200, { "Content-Type": file.type, "Content-Length": file.body.length });
  response.end(request.method === "HEAD" ? undefined : file.body);
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? "0.0.0.0");
