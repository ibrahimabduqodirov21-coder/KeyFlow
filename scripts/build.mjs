import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

const outputDirectory = new URL("../dist/", import.meta.url);
await mkdir(outputDirectory, { recursive: true });

for (const file of ["index.html", "script.js", "style.css", "tailwind.css"]) {
  await cp(new URL(`../${file}`, import.meta.url), new URL(file, outputDirectory));
}

let html = await readFile(new URL("index.html", outputDirectory), "utf8");
for (const file of ["script.js", "style.css", "tailwind.css"]) {
  const contents = await readFile(new URL(file, outputDirectory));
  const version = createHash("sha256").update(contents).digest("hex").slice(0, 12);
  html = html.replaceAll(`${file}"`, `${file}?v=${version}"`);
}
await writeFile(new URL("index.html", outputDirectory), html);
