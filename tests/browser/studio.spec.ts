import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { readFileSync } from "node:fs";

const sample = JSON.parse(readFileSync(new URL("../../src/data/resumes/example.json", import.meta.url), "utf8"));
const key = "cv-studio.workspace.v1";
const backupKey = "cv-studio.backup.v1";
async function saved(page: Page) {
  await expect(page.getByText("Todos los cambios guardados en este navegador", { exact: false })).toBeVisible();
}
async function createBlank(page: Page, name = "CV en blanco") {
  await page.getByRole("button", { name: "Crear un CV", exact: true }).click();
  await page.getByRole("dialog").getByRole("textbox", { name: "Nombre del CV", exact: true }).fill(name);
  await page.getByRole("button", { name: "Crear CV", exact: true }).click();
  await saved(page);
}

test("fresh startup uses fictional content and blank previews omit empty sections", async ({ page }, testInfo) => {
  await page.goto("/");
  await expect(page.getByRole("textbox", { name: "Nombre completo", exact: true })).toHaveValue("Alex Ejemplo");
  await saved(page);
  await page.getByRole("button", { name: "Vista previa", exact: true }).click();
  await page.screenshot({ path: testInfo.outputPath("fictional-startup.png"), fullPage: true });
  await createBlank(page);
  await page.getByRole("button", { name: "Vista previa", exact: true }).click();
  await expect(page.getByRole("heading", { name: "EXPERIENCIA", exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "PUBLICACIONES", exact: true })).toHaveCount(0);
});

test("editing persists across reload and duplicate documents stay isolated", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Nombre completo", exact: true }).fill("Persona ficticia");
  await saved(page);
  await page.getByRole("button", { name: "Duplicar", exact: true }).click();
  await page.getByRole("textbox", { name: "Nombre completo", exact: true }).fill("Copia ficticia");
  await saved(page);
  await page.reload();
  await expect(page.getByRole("textbox", { name: "Nombre completo", exact: true })).toHaveValue("Copia ficticia");
  const documents = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).documents, key);
  expect(documents.map((d: { data: typeof sample }) => d.data.basics.name).sort()).toEqual(["Copia ficticia", "Persona ficticia"]);
});

test("navigation preserves the content backup and local restore can be reversed", async ({ page }) => {
  await page.goto("/"); await saved(page);
  await createBlank(page);
  await page.getByRole("textbox", { name: "Nombre completo", exact: true }).fill("Cambio ficticio");
  await saved(page);
  const previousBackup = await page.evaluate((k) => localStorage.getItem(k), backupKey);
  await page.getByRole("navigation", { name: "Biblioteca de CV" }).getByRole("button", { name: /Ejemplo ficticio/ }).click();
  await saved(page);
  expect(await page.evaluate((k) => localStorage.getItem(k), backupKey)).toBe(previousBackup);
  await page.getByRole("button", { name: "Restaurar última copia", exact: true }).click();
  await page.getByRole("button", { name: "Confirmar", exact: true }).click();
  await saved(page);
  await expect(page.getByRole("textbox", { name: "Nombre completo", exact: true })).toHaveValue("");
});

test("inline errors block invalid backups and clear when corrected", async ({ page }) => {
  await page.goto("/"); await saved(page);
  await page.getByRole("textbox", { name: "Sitio web (https://)", exact: true }).fill("javascript:alert(1)");
  await expect(page.getByText("Escribe un enlace completo con http:// o https://.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "JSON", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: /basics.url/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Exportar PDF", exact: true })).toBeDisabled();
  await page.getByRole("textbox", { name: "Sitio web (https://)", exact: true }).fill("https://example.com");
  await saved(page);
  await page.getByRole("button", { name: "05 Habilidades", exact: true }).click();
  await page.getByRole("textbox", { name: "Lenguajes · uno por línea", exact: true }).fill(Array(201).fill("x").join("\n"));
  await expect(page.getByRole("textbox", { name: "Lenguajes · uno por línea", exact: true })).toHaveAttribute("aria-invalid", "true");
});

test("JSON backup download and explicit restore preserve names and selection", async ({ page }) => {
  await page.goto("/"); await saved(page);
  await createBlank(page, "Respaldo ficticio");
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Respaldar biblioteca", exact: true }).click();
  const download = await pending;
  const path = await download.path();
  const backup = JSON.parse(await readFile(path!, "utf8"));
  expect(backup.documents).toHaveLength(2);
  await page.getByRole("textbox", { name: "Nombre del CV", exact: true }).fill("Cambio posterior");
  await saved(page);
  await page.getByRole("button", { name: "Restaurar respaldo JSON", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles(path!);
  await page.getByRole("button", { name: "Confirmar", exact: true }).click();
  await saved(page);
  await expect(page.getByRole("textbox", { name: "Nombre del CV", exact: true })).toHaveValue("Respaldo ficticio");
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key)).toEqual(backup);
});

test("imports and re-exports libraries above 2 MiB", async ({ page }) => {
  const data = structuredClone(sample);
  data.basics.summary = { es: "a".repeat(20000), en: "b".repeat(20000) };
  const documents = Array.from({ length: 55 }, (_, i) => ({ id: `synthetic-${i}`, name: `Ficticio ${i}`, updatedAt: "2026-11-12T12:00:00Z", data }));
  const input = { version: 1, documents, selectedId: documents[0].id };
  const buffer = Buffer.from(JSON.stringify(input, null, 2));
  expect(buffer.length).toBeGreaterThan(2 * 1024 * 1024);
  await page.goto("/"); await saved(page);
  await page.getByRole("button", { name: "Restaurar respaldo JSON", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "library.json", mimeType: "application/json", buffer });
  await page.getByRole("button", { name: "Confirmar", exact: true }).click();
  await saved(page);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Respaldar biblioteca", exact: true }).click();
  const download = await pending;
  expect(JSON.parse(await readFile((await download.path())!, "utf8"))).toEqual(input);
});

test("conflicting tabs preserve pending edits and warn before reload", async ({ page, context }) => {
  await page.goto("/"); await saved(page);
  const second = await context.newPage();
  await second.goto("/"); await saved(second);
  // Keep a local invalid edit in memory so autosave cannot persist it.
  await page.getByRole("textbox", { name: "Sitio web (https://)", exact: true }).fill("invalid");
  await second.getByRole("textbox", { name: "Nombre completo", exact: true }).fill("Otra pestaña ficticia");
  await saved(second);
  await expect(page.getByText("Guardado pausado", { exact: false })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Sitio web (https://)", exact: true })).toHaveValue("invalid");
  const pending = page.waitForEvent("dialog");
  // A cancelled navigation need not reach Playwright's load state.
  void page.reload({ timeout: 3000 }).catch(() => undefined);
  const dialog = await pending;
  expect(dialog.type()).toBe("beforeunload");
  await dialog.dismiss();
  await expect(page.getByRole("textbox", { name: "Sitio web (https://)", exact: true })).toHaveValue("invalid");
});

test("PDF downloads in both languages", async ({ page }, testInfo) => {
  test.setTimeout(60000);
  await page.goto("/"); await saved(page);
  await page.getByRole("button", { name: "Exportar PDF", exact: true }).click();
  for (const language of ["es", "en"]) {
    await page.getByLabel("Idioma / Language", { exact: true }).selectOption(language);
    const link = page.getByRole("link", { name: language === "es" ? "Descargar PDF" : "Download PDF", exact: true });
    await expect(link).toBeVisible();
    const pending = page.waitForEvent("download"); await link.click();
    const download = await pending;
    await download.saveAs(testInfo.outputPath(`example-${language}.pdf`));
    expect(download.suggestedFilename()).toBe(`CV_Alex_Ejemplo_${language.toUpperCase()}.pdf`);
  }
});

test("long fictional CV exports both languages for pagination review", async ({ page }, testInfo) => {
  test.setTimeout(60000);
  const data = structuredClone(sample);
  data.experience = Array.from({ length: 8 }, (_, i) => ({
    ...structuredClone(sample.experience[0]),
    company: `Organización ficticia ${i + 1}`,
    highlights: {
      es: Array.from({ length: 6 }, (_, j) => `Ejemplo ficticio ${i + 1}.${j + 1}: revisé la información disponible y documenté los criterios de calidad para que el equipo pudiera reproducir el análisis.`),
      en: Array.from({ length: 6 }, (_, j) => `Fictional example ${i + 1}.${j + 1}: reviewed available information and documented quality criteria so the team could reproduce the analysis.`),
    },
  }));
  const workspace = { version: 1, documents: [{ id: "long-fictional", name: "Ejemplo extenso", updatedAt: "2026-11-12T12:00:00Z", data }], selectedId: "long-fictional" };
  await page.goto("/"); await saved(page);
  await page.getByRole("button", { name: "Restaurar respaldo JSON", exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: "long.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workspace)) });
  await page.getByRole("button", { name: "Confirmar", exact: true }).click();
  await saved(page);
  await page.getByRole("button", { name: "Exportar PDF", exact: true }).click();
  for (const language of ["es", "en"]) {
    await page.getByLabel("Idioma / Language", { exact: true }).selectOption(language);
    const link = page.getByRole("link", { name: language === "es" ? "Descargar PDF" : "Download PDF", exact: true });
    await expect(link).toBeVisible();
    const pending = page.waitForEvent("download"); await link.click();
    const download = await pending;
    await download.saveAs(testInfo.outputPath(`long-${language}.pdf`));
  }
});
