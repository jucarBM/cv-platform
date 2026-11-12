import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  validateResume,
  validateWorkspace,
  createDocument,
  persistWorkspace,
  parseImport,
  blankResume,
  STORAGE_KEY,
  BACKUP_KEY,
  safeURL,
  serializeExport,
  parseImportData,
  hasUnsavedContent,
  WorkspaceConflictError,
  linesError,
} from "../src/lib/workspace.ts";
const sample = JSON.parse(
  readFileSync(
    new URL("../src/data/resumes/example.json", import.meta.url),
    "utf8",
  ),
);
test("all current CV fields survive validated JSON export/import", () => {
  assert.deepEqual(validateResume(sample), sample);
  assert.deepEqual(parseImport(JSON.stringify(sample)), [sample]);
});
test("rejects malformed nested structures and unsafe links", () => {
  for (const mutate of [
    (d: typeof sample) => {
      d.experience[0].highlights.es = [23];
    },
    (d: typeof sample) => {
      d.basics.profiles = [
        { network: "Test", username: "test", url: "javascript:alert(1)" },
      ];
    },
    (d: typeof sample) => {
      d.skills.cloud = "AWS";
    },
  ]) {
    const data = structuredClone(sample);
    mutate(data);
    assert.throws(() => validateResume(data));
  }
  assert.throws(() => parseImport("{"));
  assert.throws(() => parseImport(" ".repeat(8 * 1024 * 1024 + 1)));
  assert.equal(safeURL("data:text/html,test"), undefined);
});
test("duplicates are deeply isolated from both source CV and templates", () => {
  const original = createDocument("One", sample);
  const duplicate = createDocument("Two", original.data);
  assert.notEqual(original.id, duplicate.id);
  (duplicate.data.basics as { name: string }).name = "Changed";
  assert.equal(original.data.basics.name, sample.basics.name);
});
test("library roundtrip preserves names, validates IDs and recovers stale selection", () => {
  const doc = createDocument("Custom document name", blankResume);
  const workspace = {
    version: 1 as const,
    documents: [doc],
    selectedId: doc.id,
  };
  assert.deepEqual(
    validateWorkspace(JSON.parse(JSON.stringify(workspace))),
    workspace,
  );
  assert.equal(
    validateWorkspace({ ...workspace, selectedId: "missing" }).selectedId,
    doc.id,
  );
  assert.throws(() =>
    validateWorkspace({ ...workspace, documents: [doc, doc] }),
  );
  assert.throws(() => validateWorkspace({ ...workspace, version: 2 }));
  assert.throws(() =>
    validateWorkspace({
      ...workspace,
      documents: [{ ...doc, updatedAt: "invalid" }],
    }),
  );
});
test("invalid persistence never touches existing current or backup data", () => {
  const slots = new Map([
    [STORAGE_KEY, "existing"],
    [BACKUP_KEY, "backup"],
  ]);
  const storage = {
    getItem: (key: string) => slots.get(key) ?? null,
    setItem: (key: string, value: string) => {
      slots.set(key, value);
    },
  };
  assert.throws(() =>
    persistWorkspace(
      storage,
      {
        version: 1,
        documents: [{ id: "x", name: "", updatedAt: "", data: blankResume }],
        selectedId: "x",
      },
      "existing",
    ),
  );
  assert.equal(slots.get(STORAGE_KEY), "existing");
  assert.equal(slots.get(BACKUP_KEY), "backup");
});
test("backup and quota errors preserve previous current data and propagate", () => {
  const doc = createDocument("Test", blankResume);
  const workspace = {
    version: 1 as const,
    documents: [doc],
    selectedId: doc.id,
  };
  const old = JSON.stringify(workspace);
  workspace.documents[0].name = "Updated";
  const slots = new Map([[STORAGE_KEY, old]]);
  const storage = {
    getItem: (key: string) => slots.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (key === STORAGE_KEY) throw new Error("quota");
      slots.set(key, value);
    },
  };
  assert.throws(() => persistWorkspace(storage, workspace, old), /quota/);
  assert.equal(slots.get(STORAGE_KEY), old);
  assert.equal(slots.get(BACKUP_KEY), old);
});

function memoryStorage() {
  const slots = new Map<string, string>();
  return {
    getItem: (key: string) => slots.get(key) ?? null,
    setItem: (key: string, value: string) => { slots.set(key, value); },
  };
}
test("a backup above the old 2 MiB limit exports and imports with names intact", () => {
  const data = structuredClone(blankResume);
  (data.basics as { summary: { es: string; en: string } }).summary = { es: "a".repeat(20000), en: "b".repeat(20000) };
  const documents = Array.from({ length: 55 }, (_, i) => createDocument(`CV ${i}`, data));
  const workspace = { version: 1 as const, documents, selectedId: documents[20].id };
  const text = serializeExport(workspace);
  assert.ok(new Blob([text]).size > 2 * 1024 * 1024);
  assert.deepEqual(parseImportData(text), { kind: "workspace", workspace });
});
test("oversized documents and libraries cannot produce misleading backups", () => {
  const data = structuredClone(sample);
  data.publications = Array.from({ length: 60 }, () => ({ title: "x".repeat(20000), publisher: "y".repeat(20000), date: "2026" }));
  assert.throws(() => serializeExport(data), /2 MiB/);
  const valid = structuredClone(blankResume);
  (valid.basics as { name: string }).name = "x".repeat(20000);
  (valid.basics as { summary: { es: string; en: string } }).summary = { es: "a".repeat(20000), en: "b".repeat(20000) };
  const documents = Array.from({ length: 200 }, (_, i) => createDocument(`CV ${i}`, valid));
  assert.throws(() => serializeExport({ version: 1, documents, selectedId: documents[0].id }), /8 MiB/);
});
test("navigation preserves the last content backup, and restoring preserves a way back", () => {
  const storage = memoryStorage();
  const documents = [createDocument("First", blankResume), createDocument("Second", blankResume)];
  const workspace = { version: 1 as const, documents, selectedId: documents[0].id };
  const initial = persistWorkspace(storage, workspace, null);
  documents[0].name = "Edited";
  let previous = persistWorkspace(storage, workspace, initial);
  assert.equal(storage.getItem(BACKUP_KEY), initial);
  workspace.selectedId = documents[1].id;
  previous = persistWorkspace(storage, workspace, previous);
  assert.equal(storage.getItem(BACKUP_KEY), initial);
  assert.equal(hasUnsavedContent(workspace, previous), false);
  const restored = validateWorkspace(JSON.parse(initial));
  persistWorkspace(storage, restored, previous);
  assert.equal(storage.getItem(BACKUP_KEY), previous);
});
test("stale tabs cannot touch either slot even before a storage event arrives", () => {
  const storage = memoryStorage();
  const doc = createDocument("First", blankResume);
  const workspace = { version: 1 as const, documents: [doc], selectedId: doc.id };
  const previous = persistWorkspace(storage, workspace, null);
  const other = structuredClone(workspace); other.documents[0].name = "Other tab";
  const external = persistWorkspace(storage, other, previous);
  const backup = storage.getItem(BACKUP_KEY);
  workspace.documents[0].name = "Unsaved here";
  assert.equal(hasUnsavedContent(workspace, previous), true);
  assert.throws(() => persistWorkspace(storage, workspace, previous), WorkspaceConflictError);
  assert.equal(storage.getItem(STORAGE_KEY), external);
  assert.equal(storage.getItem(BACKUP_KEY), backup);
});
test("navigation alone is not unsaved content; invalid content remains unsaved", () => {
  const documents = [createDocument("One", blankResume), createDocument("Two", blankResume)];
  const workspace = { version: 1 as const, documents, selectedId: documents[0].id };
  const previous = JSON.stringify(workspace);
  workspace.selectedId = documents[1].id;
  assert.equal(hasUnsavedContent(workspace, previous), false);
  workspace.documents[0].name = "";
  assert.equal(hasUnsavedContent(workspace, previous), true);
});
test("invalid editor lines and links cannot be exported as a valid backup", () => {
  assert.equal(linesError(Array(200).fill("x").join("\n")), undefined);
  assert.ok(linesError(Array(201).fill("x").join("\n")));
  const data = structuredClone(sample);
  data.skills.cloud = Array(201).fill("x");
  assert.throws(() => serializeExport(data), /200/);
  data.skills.cloud = [];
  data.basics.url = "javascript:alert(1)";
  assert.throws(() => serializeExport(data), /HTTP/);
});
test("quota failure writing the backup keeps both stored versions untouched", () => {
  const storage = memoryStorage();
  const doc = createDocument("One", blankResume);
  const workspace = { version: 1 as const, documents: [doc], selectedId: doc.id };
  const previous = persistWorkspace(storage, workspace, null);
  storage.setItem(BACKUP_KEY, "existing backup");
  doc.name = "Edited";
  assert.throws(() => persistWorkspace({
    getItem: storage.getItem,
    setItem: () => { throw new Error("quota"); },
  }, workspace, previous), /quota/);
  assert.equal(storage.getItem(STORAGE_KEY), previous);
  assert.equal(storage.getItem(BACKUP_KEY), "existing backup");
});
