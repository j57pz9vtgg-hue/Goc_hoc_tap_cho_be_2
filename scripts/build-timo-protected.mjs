import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";

const codeFile = process.argv[2];
if (!codeFile) throw new Error("Pass the path of a private TIMO code file outside the repository.");
const code = (await readFile(codeFile, "utf8")).trim();
if (!/^[A-Za-z0-9_-]{32}$/.test(code)) throw new Error("Use a 32-character code from 24 random bytes.");

const root = new URL("../timo-data/", import.meta.url);
const papers = JSON.parse(await readFile(new URL("exams.json", root), "utf8"));
if (papers.length !== 14 || papers.some((paper) => paper.length !== 25)) {
  throw new Error("Expected 14 TIMO papers with 25 questions each.");
}
const images = {};
for (const [index, paper] of papers.entries()) {
  const folder = `${index + 1}/`;
  const entries = await readdir(new URL(folder, root));
  for (const name of entries) {
    if (!/^(?:\d+(?:-continued)?|answer-key)\.webp$/.test(name)) continue;
    const path = folder + name;
    images[path] = (await readFile(new URL(path, root))).toString("base64");
  }
  for (const question of paper) {
    if (question.images.some((name) => !Object.hasOwn(images, name))) {
      throw new Error(`Missing an image in TIMO paper ${index + 1}.`);
    }
  }
  if (paper.some((question) => question.answer === null) && !images[folder + "answer-key.webp"]) {
    throw new Error(`Missing the reference answer image for paper ${index + 1}.`);
  }
}

const nonce = randomBytes(12);
const cipher = createCipheriv("aes-256-gcm", createHash("sha256").update(code).digest(), nonce);
cipher.setAAD(Buffer.from("goc-hoc-tap/timo-lop-2/v1"));
const encrypted = cipher.update(JSON.stringify({ papers, images }), "utf8");
await writeFile(new URL("../timo-lop-2.bin", import.meta.url), Buffer.concat([
  nonce, encrypted, cipher.final(), cipher.getAuthTag(),
]));
