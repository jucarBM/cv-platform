import type { ResumeData } from "../types/resume";

export const STORAGE_KEY = "cv-studio.workspace.v1";
export const BACKUP_KEY = "cv-studio.backup.v1";
export const MAX_RESUME_BYTES = 2 * 1024 * 1024;
export const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
export const MAX_LIST_ITEMS = 200;
export const MAX_TEXT_LENGTH = 20000;

function checkSize(value: unknown, limit: number, label: string) {
  if (new Blob([JSON.stringify(value, null, 2)]).size > limit)
    throw new Error(`${label}: máximo ${limit / 1024 / 1024} MiB / size limit exceeded.`);
}
export interface CVDocument {
  id: string;
  name: string;
  updatedAt: string;
  data: ResumeData;
}
export interface Workspace {
  version: 1;
  documents: CVDocument[];
  selectedId: string | null;
}
export const blankResume: ResumeData = {
  basics: {
    name: "",
    label: { es: "", en: "" },
    email: "",
    phone: "",
    url: "",
    location: "",
    summary: { es: "", en: "" },
    profiles: [],
  },
  skills: { languages: [], frameworks: [], cloud: [], concepts: [] },
  spokenLanguages: [],
  certifications: [],
  honors: [],
  experience: [],
  education: [],
  publications: [],
};
export function safeURL(value: string): string | undefined {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
function object(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`${path}: debe ser un objeto / must be an object.`);
  return value as Record<string, unknown>;
}
function str(value: unknown, path: string): string {
  if (typeof value !== "string" || value.length > MAX_TEXT_LENGTH)
    throw new Error(
      `${path}: texto requerido (máx. 20 000 caracteres) / text required.`,
    );
  return value;
}
function array<T>(
  value: unknown,
  path: string,
  parse: (value: unknown, path: string) => T,
): T[] {
  if (!Array.isArray(value) || value.length > MAX_LIST_ITEMS)
    throw new Error(
      `${path}: lista requerida (máx. 200 elementos) / list required.`,
    );
  return value.map((item, index) => parse(item, `${path}[${index}]`));
}
function local(value: unknown, path: string) {
  const o = object(value, path);
  return { es: str(o.es, `${path}.es`), en: str(o.en, `${path}.en`) };
}
function strings(value: unknown, path: string) {
  return array(value, path, str);
}
function fields(
  value: unknown,
  path: string,
  required: string[],
  optional: string[] = [],
) {
  const o = object(value, path);
  const result: Record<string, string> = {};
  required.forEach((key) => {
    result[key] = str(o[key], `${path}.${key}`);
  });
  optional.forEach((key) => {
    if (o[key] !== undefined) result[key] = str(o[key], `${path}.${key}`);
  });
  return result;
}
function url(value: unknown, path: string) {
  const s = str(value, path);
  if (s && !safeURL(s))
    throw new Error(
      `${path}: usa una URL http:// o https:// / use an HTTP(S) URL.`,
    );
  return s;
}
/** Parse into a fresh, known schema. Unknown properties never enter storage or renderers. */
export function validateResume(value: unknown): ResumeData {
  const root = object(value, "CV");
  const b = object(root.basics, "basics");
  const sk = object(root.skills, "skills");
  const basics = fields(b, "basics", ["name", "email", "phone", "location"]);
  const result: ResumeData = {
    basics: {
      ...basics,
      name: basics.name,
      email: basics.email,
      phone: basics.phone,
      location: basics.location,
      url: url(b.url, "basics.url"),
      label: local(b.label, "basics.label"),
      summary: local(b.summary, "basics.summary"),
      profiles: array(b.profiles, "basics.profiles", (v, p) => {
        const f = fields(v, p, ["network", "username", "url"]);
        return {
          network: f.network,
          username: f.username,
          url: url(f.url, `${p}.url`),
        };
      }),
    },
    skills: {
      languages: strings(sk.languages, "skills.languages"),
      frameworks: strings(sk.frameworks, "skills.frameworks"),
      cloud: strings(sk.cloud, "skills.cloud"),
      concepts: strings(sk.concepts, "skills.concepts"),
    },
    spokenLanguages: array(root.spokenLanguages, "spokenLanguages", (v, p) => {
      const f = fields(v, p, ["language", "fluency"]);
      return { language: f.language, fluency: f.fluency };
    }),
    certifications: array(root.certifications, "certifications", (v, p) => {
      const f = fields(v, p, ["name"], ["issuer", "date"]);
      return { name: f.name, ...f };
    }),
    honors: array(root.honors, "honors", (v, p) => {
      const f = fields(v, p, ["title"], ["context"]);
      return { title: f.title, ...f };
    }),
    experience: array(root.experience, "experience", (v, p) => {
      const o = object(v, p);
      const f = fields(v, p, ["company", "startDate", "endDate", "location"]);
      const h = object(o.highlights, `${p}.highlights`);
      return {
        company: f.company,
        startDate: f.startDate,
        endDate: f.endDate,
        location: f.location,
        position: local(o.position, `${p}.position`),
        highlights: {
          es: strings(h.es, `${p}.highlights.es`),
          en: strings(h.en, `${p}.highlights.en`),
        },
        ...(o.badges === undefined
          ? {}
          : { badges: strings(o.badges, `${p}.badges`) }),
      };
    }),
    education: array(root.education, "education", (v, p) => {
      const o = object(v, p);
      const f = fields(v, p, ["institution", "studyType", "date"]);
      return {
        institution: f.institution,
        studyType: f.studyType,
        date: f.date,
        area: local(o.area, `${p}.area`),
      };
    }),
    publications: array(root.publications, "publications", (v, p) => {
      const f = fields(v, p, ["title", "publisher", "date"]);
      return { title: f.title, publisher: f.publisher, date: f.date };
    }),
  };
  checkSize(result, MAX_RESUME_BYTES, "CV");
  return result;
}
export function validateWorkspace(value: unknown): Workspace {
  const o = object(value, "Workspace");
  if (o.version !== 1)
    throw new Error(
      "Versión de biblioteca no compatible / unsupported library version.",
    );
  const documents = array(o.documents, "documents", (v, p) => {
    const d = object(v, p);
    return {
      id: str(d.id, `${p}.id`),
      name: str(d.name, `${p}.name`),
      updatedAt: str(d.updatedAt, `${p}.updatedAt`),
      data: validateResume(d.data),
    };
  });
  if (
    documents.some(
      (d) =>
        !d.id || !d.name.trim() || !Number.isFinite(Date.parse(d.updatedAt)),
    ) ||
    new Set(documents.map((d) => d.id)).size !== documents.length
  )
    throw new Error("Biblioteca inválida / invalid library.");
  const result: Workspace = {
    version: 1,
    documents,
    selectedId: documents.some((d) => d.id === o.selectedId)
      ? (o.selectedId as string)
      : (documents[0]?.id ?? null),
  };
  checkSize(result, MAX_IMPORT_BYTES, "Biblioteca / Library");
  return result;
}
export function createDocument(name: string, data: ResumeData): CVDocument {
  return {
    id: crypto.randomUUID(),
    name: name.trim() || "Mi CV",
    updatedAt: new Date().toISOString(),
    data: structuredClone(data),
  };
}
export type ImportedData =
  | { kind: "resume"; data: ResumeData }
  | { kind: "workspace"; workspace: Workspace };

export function parseImportData(text: string): ImportedData {
  if (new Blob([text]).size > MAX_IMPORT_BYTES)
    throw new Error("El archivo supera 8 MiB / file exceeds 8 MiB.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("JSON inválido. Revisa el archivo / invalid JSON file.");
  }
  if (value && typeof value === "object" && "version" in value)
    return { kind: "workspace", workspace: validateWorkspace(value) };
  if (new Blob([text]).size > MAX_RESUME_BYTES)
    throw new Error("El CV supera 2 MiB / CV exceeds 2 MiB.");
  return { kind: "resume", data: validateResume(value) };
}
export function parseImport(text: string): ResumeData[] {
  const imported = parseImportData(text);
  return imported.kind === "workspace"
    ? imported.workspace.documents.map((d) => d.data)
    : [imported.data];
}
/** Export exactly the format accepted by the importer, including the same size limits. */
export function serializeExport(value: unknown): string {
  const parsed = value && typeof value === "object" && "version" in value
    ? validateWorkspace(value)
    : validateResume(value);
  return JSON.stringify(parsed, null, 2);
}
export function downloadJSON(value: unknown, name: string) {
  downloadText(serializeExport(value), name);
}
/** Raw recovery is deliberately separate from a validated, reimportable backup. */
export function downloadText(text: string, name: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function contentSnapshot(workspace: Workspace) {
  return JSON.stringify(workspace.documents);
}
export function hasUnsavedContent(workspace: Workspace, previous: string | null): boolean {
  if (!previous) return workspace.documents.length > 0;
  try {
    return contentSnapshot(validateWorkspace(workspace)) !== contentSnapshot(validateWorkspace(JSON.parse(previous)));
  } catch {
    return workspace.documents.length > 0;
  }
}
export class WorkspaceConflictError extends Error {
  constructor() {
    super("La biblioteca cambió en otra pestaña. Exporta tus cambios antes de recargar. / Library changed in another tab. Export your changes before reloading.");
  }
}

/** Validate before either storage slot is touched. Storage errors propagate to the UI. */
export function persistWorkspace(
  storage: Pick<Storage, "getItem" | "setItem">,
  workspace: Workspace,
  previous: string | null,
): string {
  const serialized = JSON.stringify(validateWorkspace(workspace));
  if (storage.getItem(STORAGE_KEY) !== previous)
    throw new WorkspaceConflictError();
  if (previous === serialized) return serialized;
  // Navigation must not rotate the only recovery copy. Never replace it with corrupt data.
  if (previous && hasUnsavedContent(workspace, previous)) {
    let validPrevious = false;
    try {
      validateWorkspace(JSON.parse(previous));
      validPrevious = true;
    } catch { /* The raw original remains available through recovery export. */ }
    if (validPrevious) storage.setItem(BACKUP_KEY, previous);
  }
  storage.setItem(STORAGE_KEY, serialized);
  return serialized;
}

export function linesError(value: string): string | undefined {
  return value && value.split("\n").length > MAX_LIST_ITEMS
    ? "Máximo 200 líneas. Reduce la lista para guardar y exportar. / Maximum 200 lines. Shorten the list to save and export."
    : undefined;
}
