// Fails when a locked design file changed, or when a lint rule is switched off in a comment.
// After a change the user approved: npm run design:unlock
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const LOCK = "design.lock.json";
const files = ["app/globals.css", ".oxlintrc.json", ...readdirSync("components/ui").map((f) => `components/ui/${f}`)];
const read = (f) => readFileSync(f, "utf8").replaceAll("\r\n", "\n");
const now = Object.fromEntries(files.map((f) => [f, createHash("sha256").update(read(f)).digest("hex")]));

if (process.argv.includes("--update")) {
  writeFileSync(LOCK, JSON.stringify(now, null, 2) + "\n");
  console.log(`${files.length} design files locked`);
  process.exit();
}

const locked = existsSync(LOCK) ? JSON.parse(read(LOCK)) : {};
const problems = [...new Set([...files, ...Object.keys(locked)])]
  .filter((f) => now[f] !== locked[f])
  .map((f) => `${f}: locked design file changed`);

for (const dir of ["app", "components"]) {
  for (const f of readdirSync(dir, { recursive: true }).map((f) => `${dir}/${f}`)) {
    if (/\.tsx?$/.test(f) && /(ox|es)lint-disable/.test(read(f))) problems.push(`${f}: lint rules can't be disabled in a comment`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Design lock OK");
