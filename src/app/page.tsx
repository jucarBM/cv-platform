"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ConfirmationProvider,
  useConfirmation,
} from "@/components/studio/Confirmation";
import {
  FileText,
  Plus,
  ShieldCheck,
  Upload,
  Download,
  Copy,
  Trash2,
} from "lucide-react";
import { templates } from "@/data/resumes";
import type { Language, ResumeData } from "@/types/resume";
import { Sidebar } from "@/components/resume/Sidebar";
import { MainContent } from "@/components/resume/MainContent";
import { ResumeEditor, sections } from "@/components/studio/ResumeEditor";
import {
  BACKUP_KEY,
  STORAGE_KEY,
  MAX_IMPORT_BYTES,
  blankResume,
  createDocument,
  downloadJSON,
  downloadText,
  serializeExport,
  hasUnsavedContent,
  WorkspaceConflictError,
  parseImportData,
  safeURL,
  persistWorkspace,
  validateWorkspace,
  type Workspace,
} from "@/lib/workspace";
const PDFDownloadButton = dynamic(
  () =>
    import("@/components/pdf/PDFDownloadButton").then(
      (m) => m.PDFDownloadButton,
    ),
  { ssr: false },
);
const empty: Workspace = { version: 1, documents: [], selectedId: null };
export default function Home() {
  return (
    <ConfirmationProvider>
      <Studio />
    </ConfirmationProvider>
  );
}

function Studio() {
  const askConfirmation = useConfirmation();
  const [workspace, setWorkspace] = useState<Workspace>(empty),
    [ready, setReady] = useState(false),
    [blocked, setBlocked] = useState(false),
    [error, setError] = useState(""),
    [savedSnapshot, setSavedSnapshot] = useState<string | null>(null),
    [rawRecovery, setRawRecovery] = useState<string | null>(null),
    [saveError, setSaveError] = useState(""),
    [deleted, setDeleted] = useState<Workspace["documents"][number] | null>(
      null,
    );
  const [lang, setLang] = useState<Language>("es"),
    [section, setSection] = useState("basics"),
    [view, setView] = useState("edit"),
    [creating, setCreating] = useState(false),
    [name, setName] = useState(""),
    [template, setTemplate] = useState("blank"),
    [search, setSearch] = useState(""),
    [exportPDF, setExportPDF] = useState(false),
    [backupAvailable, setBackupAvailable] = useState(false);
  const importer = useRef<HTMLInputElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    previous = useRef<string | null>(null),
    restoreImport = useRef(false),
    importing = useRef(false),
    latestWorkspace = useRef(workspace);
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const confirm = (message: string) => askConfirmation(message, lang);
  useEffect(() => { latestWorkspace.current = workspace; }, [workspace]);
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setRawRecovery(raw);
        previous.current = raw;
        setBackupAvailable(Boolean(localStorage.getItem(BACKUP_KEY)));
        if (raw) setWorkspace(validateWorkspace(JSON.parse(raw)));
        else {
          const first = createDocument(templates[0].label, templates[0].data);
          setWorkspace({ version: 1, documents: [first], selectedId: first.id });
        }
      } catch {
        setBlocked(true);
        setError(
          "No se pudo leer la biblioteca local. Los datos originales están protegidos. / Could not read local library. Original data is preserved.",
        );
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!ready || blocked) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const save = () => {
          if (cancelled) return;
          const serialized = persistWorkspace(localStorage, workspace, previous.current);
          previous.current = serialized;
          setBackupAvailable(Boolean(localStorage.getItem(BACKUP_KEY)));
          setSavedSnapshot(serializeExport(workspace));
          setSaveError("");
        };
        if (navigator.locks) await navigator.locks.request(STORAGE_KEY, save);
        else save();
      } catch (e) {
        if (cancelled) return;
        if (e instanceof WorkspaceConflictError) setBlocked(true);
        setSaveError(
          `${e instanceof Error ? e.message : ""} No se pudo guardar. Corrige los campos o exporta una copia. / Could not save. Correct fields or export a backup.`,
        );
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [workspace, ready, blocked]);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (creating) dialog.current?.showModal();
    else dialog.current?.close();
  }, [creating]);
  useEffect(() => {
    const listener = (e: BeforeUnloadEvent) => {
      if (ready && hasUnsavedContent(workspace, previous.current)) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", listener);
    return () => window.removeEventListener("beforeunload", listener);
  }, [workspace, ready]);
  useEffect(() => {
    const listener = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) {
        setBlocked(true);
        setError(
          "La biblioteca cambió en otra pestaña. Exporta tus cambios y recarga. / Library changed in another tab. Export your changes and reload.",
        );
      }
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  const current = workspace.documents.find(
    (d) => d.id === workspace.selectedId,
  );
  function changeData(data: ResumeData) {
    setExportPDF(false);
    setWorkspace((w) => ({
      ...w,
      documents: w.documents.map((d) =>
        d.id === w.selectedId
          ? { ...d, data, updatedAt: new Date().toISOString() }
          : d,
      ),
    }));
  }
  function addDocument() {
    const data =
      template === "blank"
        ? blankResume
        : templates.find((i) => i.id === template)!.data;
    const doc = createDocument(name, data);
    setExportPDF(false);
    setWorkspace((w) => ({
      ...w,
      documents: [doc, ...w.documents],
      selectedId: doc.id,
    }));
    setCreating(false);
    setView("edit");
    setSection("basics");
    setName("");
  }
  function exportJSON(value: unknown, filename: string) {
    try {
      downloadJSON(value, filename);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : t("Revisa el contenido antes de exportar.", "Check content before exporting."));
    }
  }
  async function importFile(file: File, restore = false) {
    if (importing.current) return;
    importing.current = true;
    try {
      if (file.size > MAX_IMPORT_BYTES)
        throw new Error(t("El archivo supera 8 MiB.", "File exceeds 8 MiB."));
      const imported = parseImportData(await file.text());
      if (restore) {
        if (imported.kind !== "workspace")
          throw new Error(t("Selecciona un respaldo de biblioteca, no un CV individual.", "Select a library backup, not an individual CV."));
        const expected = localStorage.getItem(STORAGE_KEY);
        if (!(await confirm(t(
          "¿Restaurar este respaldo JSON? Reemplazará la biblioteca actual. Exporta primero si deseas conservarla.",
          "Restore this JSON backup? It replaces the current library. Export first to keep it.",
        )))) return;
        previous.current = expected;
        setWorkspace(imported.workspace);
        setBlocked(false);
      } else {
        if (blocked) throw new Error(t("Recarga antes de importar. Exporta primero tus cambios pendientes.", "Reload before importing. Export pending changes first."));
        const docs = imported.kind === "workspace"
          ? imported.workspace.documents.map((d) => createDocument(d.name, d.data))
          : [createDocument(file.name.replace(/\.json$/i, ""), imported.data)];
        if (!docs.length) throw new Error(t("Biblioteca vacía.", "Empty library."));
        const current = latestWorkspace.current;
        const next = validateWorkspace({ ...current, documents: [...docs, ...current.documents], selectedId: docs[0].id });
        setWorkspace(next);
      }
      setExportPDF(false);
      setError("");
      setSaveError("");
      setView("edit");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    } finally {
      importing.current = false;
    }
  }
  async function recover() {
    try {
      const raw = localStorage.getItem(BACKUP_KEY);
      if (!raw)
        throw new Error(t("No hay copia disponible.", "No backup available."));
      const recovered = validateWorkspace(JSON.parse(raw));
      const expected = localStorage.getItem(STORAGE_KEY);
      if (
        !(await confirm(
          t(
            "¿Restaurar la última copia local? Reemplazará la biblioteca actual. Exporta primero para conservarla.",
            "Restore the last local backup? It replaces the current library. Export first to keep it.",
          ),
        ))
      )
        return;
      previous.current = expected;
      setExportPDF(false);
      setWorkspace(recovered);
      setBlocked(false);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
    }
  }
  let contentError = "";
  let serializedContent: string | null = null;
  try { serializedContent = serializeExport(workspace); }
  catch (e) { contentError = e instanceof Error ? e.message : "Error"; }
  const saved = serializedContent !== null && serializedContent === savedSnapshot;
  if (!ready)
    return (
      <div className="loading-studio">
        CV Studio · {t("Abriendo tu espacio…", "Opening your workspace…")}
      </div>
    );
  return (
    <div className="studio">
      <aside className="library">
        <div className="brand">
          <span className="brand-icon">
            <FileText size={20} />
          </span>
          CV <strong>Studio</strong>
          <span className="local-tag">LOCAL</span>
        </div>
        <div className="library-intro">
          <span className="eyebrow">
            {t("TU ESPACIO PROFESIONAL", "YOUR PROFESSIONAL SPACE")}
          </span>
          <h1>
            {t(
              "Una historia. Muchas oportunidades.",
              "One story. Many opportunities.",
            )}
          </h1>
          <p>
            {t(
              "Dale a cada oportunidad su mejor versión de ti.",
              "Bring your best version to every opportunity.",
            )}
          </p>
        </div>
        <button
          className="primary-button"
          disabled={blocked || workspace.documents.length >= 200}
          onClick={() => setCreating(true)}
        >
          <Plus size={17} />
          {t("Crear un CV", "Create a CV")}
        </button>
        <div className="library-heading">
          <h2>{t("Mi biblioteca", "My library")}</h2>
          <span>{workspace.documents.length.toString().padStart(2, "0")}</span>
        </div>
        <input
          className="search-input"
          aria-label={t("Buscar CV", "Search CVs")}
          placeholder={t("Buscar en tu biblioteca…", "Search your library…")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <nav
          className="document-list"
          aria-label={t("Biblioteca de CV", "CV library")}
        >
          {workspace.documents
            .filter((d) => d.name.toLowerCase().includes(search.toLowerCase()))
            .map((doc) => (
              <button
                key={doc.id}
                className={`document-card ${doc.id === current?.id ? "selected" : ""}`}
                onClick={async () => {
                  setWorkspace((w) => ({ ...w, selectedId: doc.id }));
                  setExportPDF(false);
                }}
              >
                <FileText size={18} />
                <span>
                  <strong>{doc.name}</strong>
                  <small>
                    {t("Editado", "Edited")}{" "}
                    {new Date(doc.updatedAt).toLocaleDateString(
                      lang === "es" ? "es-PE" : "en-US",
                      { day: "numeric", month: "short" },
                    )}
                  </small>
                </span>
              </button>
            ))}
          {!workspace.documents.some((d) =>
            d.name.toLowerCase().includes(search.toLowerCase()),
          ) && (
            <p className="muted">
              {t("No hay CV que mostrar.", "No CVs to show.")}
            </p>
          )}
        </nav>
        <div className="library-tools">
          <button disabled={blocked} onClick={() => { restoreImport.current = false; importer.current?.click(); }}>
            <Upload size={16} />
            {t("Importar JSON", "Import JSON")}
          </button>
          <button
            onClick={() => exportJSON(workspace, "cv-studio-backup.json")}
          >
            <Download size={16} />
            {t("Respaldar biblioteca", "Back up library")}
          </button>
          <button onClick={() => { restoreImport.current = true; importer.current?.click(); }}>
            <Upload size={16} />
            {t("Restaurar respaldo JSON", "Restore JSON backup")}
          </button>
          {backupAvailable && (
            <button onClick={recover}>
              {t("Restaurar última copia", "Restore last backup")}
            </button>
          )}
        </div>
        <div className="local-notice">
          <ShieldCheck size={19} />
          <div>
            <strong>
              {t("Tu CV se queda contigo", "Your CV stays with you")}
            </strong>
            <p>
              {t(
                "Guardado en este navegador. Sin cuentas ni nube. Exporta antes de borrar sus datos.",
                "Saved in this browser. No accounts or cloud. Export before clearing browser data.",
              )}
            </p>
          </div>
        </div>
      </aside>
      <main className="workspace">
        <header className="workspace-top">
          <span className="breadcrumb">
            {t("Espacio de trabajo", "Workspace")} <span>/</span>{" "}
            {current?.name || t("Biblioteca", "Library")}
          </span>
          <label className="ui-language">
            <span>{t("Idioma", "Language")}</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              aria-label="Idioma / Language"
            >
              <option value="es">Español</option>
              <option value="en">English</option>
            </select>
          </label>
        </header>
        {(error || saveError) && (
          <div className="error-banner" role="alert">
            <p>{error || saveError}</p>
            <div>
              {rawRecovery && blocked && (
                <button
                  onClick={() => downloadText(rawRecovery ?? "", "cv-studio-recovery.json")}
                >
                  {t("Descargar datos originales", "Download original data")}
                </button>
              )}
              <button
                onClick={() =>
                  exportJSON(workspace, "cv-studio-unsaved.json")
                }
              >
                {t("Exportar biblioteca actual", "Export current library")}
              </button>
              <button onClick={() => downloadText(JSON.stringify(workspace, null, 2), "cv-studio-draft-needs-repair.json")}>
                {t("Descargar borrador sin validar", "Download unvalidated draft")}
              </button>
              {blocked && (
                <button
                  onClick={async () => {
                    if (
                      await confirm(
                        t(
                          "¿Iniciar biblioteca vacía? Descarga los datos originales primero para conservarlos.",
                          "Start an empty library? Download original data first to preserve it.",
                        ),
                      )
                    ) {
                      previous.current = localStorage.getItem(STORAGE_KEY);
                      setExportPDF(false);
                      setWorkspace(empty);
                      setBlocked(false);
                      setError("");
                    }
                  }}
                >
                  {t("Iniciar biblioteca vacía", "Start empty library")}
                </button>
              )}
              {!blocked && (
                <button onClick={() => setError("")}>
                  {t("Cerrar aviso", "Dismiss")}
                </button>
              )}
            </div>
          </div>
        )}
        {deleted && (
          <div className="undo-banner" role="status">
            {t("CV eliminado.", "CV deleted.")}{" "}
            <button
              disabled={blocked || workspace.documents.length >= 200}
              onClick={async () => {
                setExportPDF(false);
                setWorkspace((w) => ({
                  ...w,
                  documents: [deleted, ...w.documents],
                  selectedId: deleted.id,
                }));
                setDeleted(null);
              }}
            >
              {t("Deshacer", "Undo")}
            </button>
          </div>
        )}
        {current ? (
          <>
            <div className="workspace-title">
              <div>
                <span className="eyebrow">
                  {t("CONSTRUYE TU SIGUIENTE PASO", "BUILD YOUR NEXT CHAPTER")}
                </span>
                <input
                  className="document-name"
                  aria-label={t("Nombre del CV", "CV name")}
                  value={current.name}
                  maxLength={120}
                  disabled={blocked}
                  onChange={(e) => {
                    const value = e.target.value;
                    setWorkspace((w) => ({
                      ...w,
                      documents: w.documents.map((d) =>
                        d.id === current.id
                          ? {
                              ...d,
                              name: value,
                              updatedAt: new Date().toISOString(),
                            }
                          : d,
                      ),
                    }));
                  }}
                  onBlur={() => {
                    if (!current.name.trim())
                      setWorkspace((w) => ({
                        ...w,
                        documents: w.documents.map((d) =>
                          d.id === current.id
                            ? { ...d, name: t("Mi CV", "My CV") }
                            : d,
                        ),
                      }));
                  }}
                />
                {contentError && <p className="field-error" role="alert">{contentError}</p>}
                <p className="save-state" role="status">
                  ●{" "}
                  {blocked
                    ? t("Guardado pausado", "Saving paused")
                    : saved
                      ? t(
                          "Todos los cambios guardados en este navegador",
                          "All changes saved in this browser",
                        )
                      : t(
                          "Cambios pendientes de guardar…",
                          "Changes pending save…",
                        )}
                </p>
              </div>
              <div className="document-actions">
                <button
                  disabled={blocked || workspace.documents.length >= 200}
                  title={t("Duplicar CV", "Duplicate CV")}
                  onClick={async () => {
                    const d = createDocument(
                      `${current.name} · ${t("copia", "copy")}`,
                      current.data,
                    );
                    setExportPDF(false);
                    setWorkspace((w) => ({
                      ...w,
                      documents: [d, ...w.documents],
                      selectedId: d.id,
                    }));
                  }}
                >
                  <Copy size={16} />
                  {t("Duplicar", "Duplicate")}
                </button>
                <button
                  disabled={blocked}
                  aria-label={t("Eliminar CV", "Delete CV")}
                  onClick={async () => {
                    if (
                      await confirm(
                        t(
                          `¿Eliminar “${current.name}”? Exporta una copia si deseas conservarlo.`,
                          `Delete “${current.name}”? Export a copy to keep it.`,
                        ),
                      )
                    ) {
                      setExportPDF(false);
                      setDeleted(current);
                      setWorkspace((w) => {
                        const documents = w.documents.filter(
                          (d) => d.id !== current.id,
                        );
                        return {
                          ...w,
                          documents,
                          selectedId: documents[0]?.id ?? null,
                        };
                      });
                    }
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="workspace-toolbar">
              <div className="view-switch">
                <button
                  className={view === "edit" ? "active" : ""}
                  onClick={() => setView("edit")}
                >
                  {t("Editar contenido", "Edit content")}
                </button>
                <button
                  className={view === "preview" ? "active" : ""}
                  onClick={() => setView("preview")}
                >
                  {t("Vista previa", "Preview")}
                </button>
              </div>
              <div className="export-actions">
                <button
                  onClick={() =>
                    exportJSON(
                      current.data,
                      `${current.name.replace(/[^\p{L}\p{N}\-_]/gu, "_")}.json`,
                    )
                  }
                >
                  <Download size={15} />
                  JSON
                </button>
                <button
                  className="dark-button"
                  disabled={Boolean(contentError)}
                  onClick={() => setExportPDF((v) => !v)}
                >
                  <Download size={15} />
                  {t("Exportar PDF", "Export PDF")}
                </button>
              </div>
            </div>
            {exportPDF && (
              <div className="pdf-export">
                <p>
                  {t(
                    "Documento A4 con el contenido actual ·",
                    "A4 document with current content ·",
                  )}{" "}
                  {lang.toUpperCase()}
                </p>
                <PDFDownloadButton
                  key={`${current.id}-${lang}`}
                  data={current.data}
                  lang={lang}
                  templateId={current.id}
                />
              </div>
            )}
            {view === "edit" ? (
              <div className="editing-layout">
                <nav
                  className="section-nav"
                  aria-label={t("Secciones del CV", "CV sections")}
                >
                  {sections.map((s, i) => (
                    <button
                      key={s.key}
                      className={section === s.key ? "active" : ""}
                      onClick={() => setSection(s.key)}
                    >
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {s[lang]}
                    </button>
                  ))}
                </nav>
                <section className="editor-panel">
                  <div className="editor-title">
                    <div>
                      <span className="eyebrow">
                        {t("CONTENIDO DEL CV", "CV CONTENT")}
                      </span>
                      <h2>{sections.find((s) => s.key === section)![lang]}</h2>
                    </div>
                    <span className="bilingual-tag">ES + EN</span>
                  </div>
                  <fieldset
                    disabled={blocked}
                    className="editor-disabled-wrapper"
                  >
                    <ResumeEditor
                      key={`${current.id}-${section}`}
                      data={current.data}
                      onChange={changeData}
                      lang={lang}
                      section={section}
                    />
                  </fieldset>
                </section>
              </div>
            ) : (
              <div className="preview-wrap">
                <div className="preview-meta">
                  <span>
                    {t("Vista web", "Web preview")} · {lang.toUpperCase()}
                  </span>
                  <span>
                    {t(
                      "El PDF usa su propio diseño A4",
                      "PDF uses its own A4 layout",
                    )}
                  </span>
                </div>
                <article className="resume-paper">
                  <header className="resume-header">
                    <h2>
                      {current.data.basics.name || t("Tu nombre", "Your name")}
                    </h2>
                    <p>{current.data.basics.label[lang]}</p>
                    <div>
                      {[
                        current.data.basics.email,
                        current.data.basics.phone,
                        current.data.basics.location,
                      ]
                        .filter(Boolean)
                        .map((v, i) => (
                          <span key={i}>{v}</span>
                        ))}
                      {safeURL(current.data.basics.url) && (
                        <a
                          href={safeURL(current.data.basics.url)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {current.data.basics.url}
                        </a>
                      )}
                      {current.data.basics.profiles.map((p, i) => (
                        <a
                          key={i}
                          href={safeURL(p.url)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          {p.network}: {p.username}
                        </a>
                      ))}
                    </div>
                  </header>
                  <div className="resume-columns">
                    <Sidebar
                      data={current.data}
                      lang={lang}
                      selectedId={current.id}
                      hideDownload
                    />
                    <MainContent data={current.data} lang={lang} />
                  </div>
                </article>
              </div>
            )}
          </>
        ) : (
          <section className="empty-workspace">
            <FileText size={48} />
            <h2>
              {t(
                "Tu próxima oportunidad empieza aquí",
                "Your next opportunity starts here",
              )}
            </h2>
            <p>
              {t(
                "Crea un CV o importa un JSON compatible. Prepara versiones para cada oportunidad.",
                "Create a CV or import compatible JSON. Prepare versions for each opportunity.",
              )}
            </p>
            <button
              className="primary-button"
              disabled={blocked}
              onClick={() => setCreating(true)}
            >
              <Plus size={17} />
              {t("Crear mi primer CV", "Create my first CV")}
            </button>
          </section>
        )}
      </main>
      <input
        ref={importer}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void importFile(file, restoreImport.current);
          e.target.value = "";
        }}
      />
      <dialog
        ref={dialog}
        className="create-dialog"
        onCancel={() => setCreating(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addDocument();
          }}
        >
          <span className="eyebrow">
            {t("UN NUEVO COMIENZO", "A FRESH START")}
          </span>
          <h2>{t("Crea tu próxima versión", "Create your next version")}</h2>
          <p>
            {t(
              "Empieza desde cero o con el contenido de una plantilla.",
              "Start from scratch or with a template’s content.",
            )}
          </p>
          <label>
            <span>{t("Nombre del CV", "CV name")}</span>
            <input
              autoFocus
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("Ej. Mi CV · Producto", "E.g. My CV · Product")}
            />
          </label>
          <label>
            <span>{t("Contenido inicial", "Starting content")}</span>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value)}
            >
              <option value="blank">{t("En blanco", "Blank")}</option>
              {templates.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <div className="dialog-actions">
            <button type="button" onClick={() => setCreating(false)}>
              {t("Cancelar", "Cancel")}
            </button>
            <button
              type="submit"
              className="primary-button"
              disabled={!name.trim()}
            >
              {t("Crear CV", "Create CV")}
              <Plus size={17} />
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
