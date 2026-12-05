import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const codeFile = process.argv[2];
if (!codeFile) throw new Error("Pass the path of a private TIMO code file outside the repository.");
const code = (await readFile(codeFile, "utf8")).trim();
if (!/^[A-Za-z0-9_-]{32}$/.test(code)) throw new Error("Use a 32-character code from 24 random bytes.");

const accessScript = new URL("../access.js", import.meta.url);
const accessSource = await readFile(accessScript, "utf8");
const verifierPattern = /const accessHash = "[a-f0-9]{64}";/;
if (!verifierPattern.test(accessSource)) throw new Error("Missing site access verifier.");
const accessHash = createHash("sha256").update("goc-hoc-tap/access/v2:" + code).digest("hex");

const root = new URL("../timo-data/", import.meta.url);
const papers = JSON.parse(await readFile(new URL("exams.json", root), "utf8"));
if (papers.length !== 14 || papers.some((paper) => paper.length !== 25)) {
  throw new Error("Expected 14 TIMO papers with 25 questions each.");
}
const images = {};
for (const [index, paper] of papers.entries()) {
  for (const [position, q] of paper.entries()) {
    const location = `paper ${index + 1}, question ${position + 1}`;
    if (q.number !== position + 1 || !q.prompt?.trim() || !q.vi?.trim()) {
      throw new Error(`Missing question text in ${location}`);
    }
    if (q.answer === null ? !q.referenceAnswer && !q.referenceImage : !q.answer?.trim()) {
      throw new Error(`Missing answer in ${location}`);
    }
    if (index < 7 && (!Array.isArray(q.options) || q.options.length !== 4 ||
        !["A", "B", "C", "D"].includes(q.answer) || !q.options.every((o) => o.text?.trim() || o.image))) {
      throw new Error(`Invalid multiple-choice answers in ${location}`);
    }
    const figureNames = [...(q.blocks ?? []), ...(q.options ?? [])].map((item) => item.image);
    if (q.referenceImage) figureNames.push(q.referenceImage);
    for (const path of figureNames.filter(Boolean)) {
      if (!/^figures\/[a-zA-Z0-9_-]+\.webp$/.test(path)) throw new Error(`Invalid figure path in ${location}`);
      if (!Object.hasOwn(images, path)) images[path] = (await readFile(new URL(path, root))).toString("base64");
    }
  }
}

const nonce = randomBytes(12);
const cipher = createCipheriv("aes-256-gcm", createHash("sha256").update(code).digest(), nonce);
cipher.setAAD(Buffer.from("goc-hoc-tap/timo-lop-2/v1"));
const encrypted = cipher.update(JSON.stringify({ papers, images }), "utf8");
await writeFile(new URL("../timo-lop-2.bin", import.meta.url), Buffer.concat([
  nonce, encrypted, cipher.final(), cipher.getAuthTag(),
]));
await writeFile(accessScript, accessSource.replace(verifierPattern, `const accessHash = "${accessHash}";`));
