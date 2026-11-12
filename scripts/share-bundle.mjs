import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// An explicit source snapshot: no Git history, personal originals, browser storage or exports.
const include = ["src", "public", "docs", "scripts", "tests", ".github", ".gitignore", ".nvmrc",
  "AGENTS.md", "CLAUDE.md", "PROJECT_SPECS.md", "LICENSE", "THIRD_PARTY_NOTICES.md", "README.md", "package.json",
  "package-lock.json", "tsconfig.json", "next.config.ts", "postcss.config.mjs", "eslint.config.mjs",
  "playwright.config.ts"];
const staging = mkdtempSync(join(tmpdir(), "cv-studio-share-"));
const output = join(root, "output/share/cv-studio-source.tar.gz");
try {
  const target = join(staging, "cv-studio");
  mkdirSync(target);
  for (const path of include) {
    if (!existsSync(join(root, path))) throw new Error(`Missing distribution source: ${path}`);
    cpSync(join(root, path), join(target, path), {
      recursive: true,
      filter: (source) => {
        if (source.endsWith("/.DS_Store")) return false;
        if (lstatSync(source).isSymbolicLink()) throw new Error(`Symlink excluded from distribution: ${source}`);
        return true;
      },
    });
  }
  // Ensure the snapshot includes only the fictional public template.
  if (readdirSync(join(target, "src/data/resumes")).filter((x) => x.endsWith(".json")).join() !== "example.json")
    throw new Error("Only example.json may be bundled as a public template.");
  mkdirSync(dirname(output), { recursive: true });
  const result = spawnSync("tar", ["-czf", output, "-C", staging, "cv-studio"], { stdio: "inherit" });
  if (result.error || result.status !== 0) throw result.error ?? new Error("Could not create source archive");
  console.log(output);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
