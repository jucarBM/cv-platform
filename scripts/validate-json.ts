import { readFileSync } from "node:fs";
import { parseImportData } from "../src/lib/workspace.ts";

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Uso / Usage: npm run validate:json -- ruta/al/cv-o-respaldo.json");
  process.exitCode = 1;
}
for (const file of files) {
  try {
    const result = parseImportData(readFileSync(file, "utf8"));
    console.log(`${file}: OK (${result.kind === "resume" ? "CV" : `${result.workspace.documents.length} CVs`})`);
  } catch (error) {
    console.error(`${file}: ${error instanceof Error ? error.message : "Invalid JSON"}`);
    process.exitCode = 1;
  }
}
