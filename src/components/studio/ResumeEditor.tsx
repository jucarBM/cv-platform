"use client";
import { useConfirmation } from "./Confirmation";
import { linesError, safeURL } from "@/lib/workspace";
import type { Language, ResumeData } from "@/types/resume";

type Schema = {
  key: string;
  es: string;
  en: string;
  kind?: "local" | "text" | "lines" | "bullets";
  optional?: boolean;
};
const f = (
  key: string,
  es: string,
  en: string,
  kind?: Schema["kind"],
  optional?: boolean,
): Schema => ({ key, es, en, kind, optional });
export const sections = [
  { key: "basics", es: "Perfil", en: "Profile" },
  { key: "profiles", es: "Enlaces", en: "Links" },
  { key: "experience", es: "Experiencia", en: "Experience" },
  { key: "education", es: "Educación", en: "Education" },
  { key: "skills", es: "Habilidades", en: "Skills" },
  { key: "spokenLanguages", es: "Idiomas", en: "Languages" },
  { key: "certifications", es: "Certificaciones", en: "Certifications" },
  { key: "honors", es: "Reconocimientos", en: "Honors" },
  { key: "publications", es: "Publicaciones", en: "Publications" },
];
const schemas: Record<string, Schema[]> = {
  basics: [
    f("name", "Nombre completo", "Full name"),
    f("label", "Título profesional", "Professional title", "local"),
    f("email", "Correo electrónico", "Email"),
    f("phone", "Teléfono", "Phone"),
    f("url", "Sitio web (https://)", "Website (https://)"),
    f("location", "Ubicación", "Location"),
    f("summary", "Resumen profesional", "Professional summary", "local"),
  ],
  profiles: [
    f("network", "Red o plataforma", "Network"),
    f("username", "Usuario", "Username"),
    f("url", "Enlace (https://)", "Link (https://)"),
  ],
  experience: [
    f("company", "Empresa", "Company"),
    f("position", "Cargo", "Position", "local"),
    f("startDate", "Fecha de inicio", "Start date"),
    f("endDate", "Fecha de fin / actualidad", "End date / present"),
    f("location", "Ubicación", "Location"),
    f(
      "highlights",
      "Logros · un punto por línea · **negrita**",
      "Highlights · one per line · **bold**",
      "bullets",
    ),
    f(
      "badges",
      "Etiquetas · una por línea (Corporate, Startup, Research)",
      "Badges · one per line (Corporate, Startup, Research)",
      "lines",
      true,
    ),
  ],
  education: [
    f("institution", "Institución", "Institution"),
    f("area", "Especialidad", "Field of study", "local"),
    f("studyType", "Grado / tipo de estudio", "Degree / study type"),
    f("date", "Fecha", "Date"),
  ],
  skills: [
    f(
      "languages",
      "Lenguajes · uno por línea",
      "Programming languages · one per line",
      "lines",
    ),
    f(
      "frameworks",
      "Frameworks · uno por línea",
      "Frameworks · one per line",
      "lines",
    ),
    f(
      "cloud",
      "Cloud e infraestructura · uno por línea",
      "Cloud & infrastructure · one per line",
      "lines",
    ),
    f(
      "concepts",
      "Conceptos y especialidades · uno por línea",
      "Concepts & specialties · one per line",
      "lines",
    ),
  ],
  spokenLanguages: [
    f("language", "Idioma", "Language"),
    f("fluency", "Nivel", "Proficiency"),
  ],
  certifications: [
    f("name", "Certificación", "Certification"),
    f("issuer", "Entidad emisora", "Issuer", undefined, true),
    f("date", "Fecha", "Date", undefined, true),
  ],
  honors: [
    f("title", "Reconocimiento", "Award"),
    f("context", "Contexto", "Context", undefined, true),
  ],
  publications: [
    f("title", "Título", "Title"),
    f("publisher", "Editorial / medio", "Publisher"),
    f("date", "Fecha", "Date"),
  ],
};
function newEntry(section: string) {
  return Object.fromEntries(
    schemas[section].map((field) => [
      field.key,
      field.kind === "local"
        ? { es: "", en: "" }
        : field.kind === "bullets"
          ? { es: [], en: [] }
          : field.kind === "lines"
            ? []
            : "",
    ]),
  );
}
type RecordValue = Record<string, unknown>;
export function ResumeEditor({
  data,
  onChange,
  lang,
  section,
}: {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  lang: Language;
  section: string;
}) {
  const t = (es: string, en: string) => (lang === "es" ? es : en);
  const askConfirmation = useConfirmation();
  const root = data as unknown as RecordValue;
  const single = ["basics", "skills"].includes(section);
  const raw = section === "profiles" ? data.basics.profiles : root[section];
  const entries = (single ? [raw] : raw) as RecordValue[];
  function update(entries: RecordValue[]) {
    onChange(
      (section === "profiles"
        ? { ...data, basics: { ...data.basics, profiles: entries } }
        : {
            ...data,
            [section]: single ? entries[0] : entries,
          }) as unknown as ResumeData,
    );
  }
  function fieldChange(index: number, key: string, value: unknown) {
    update(
      entries.map((entry, i) =>
        i === index ? { ...entry, [key]: value } : entry,
      ),
    );
  }
  function move(index: number, offset: number) {
    const next = [...entries];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    update(next);
  }
  const schema = schemas[section];
  return (
    <div className="editor-fields">
      <p className="editor-note">
        {t(
          "Los campos ES y EN se guardan por separado. Los demás datos se comparten entre idiomas.",
          "ES and EN fields are saved separately. Other data is shared between languages.",
        )}
      </p>
      {entries.length === 0 && (
        <div className="empty-section">
          {t(
            "Esta sección está vacía. Agrega tu primer registro.",
            "This section is empty. Add your first entry.",
          )}
        </div>
      )}
      {entries.map((entry, index) => (
        <fieldset className="entry-card" key={`${section}-${index}`}>
          {!single && (
            <legend>
              {t("Registro", "Entry")} {index + 1}
            </legend>
          )}
          {!single && (
            <div className="entry-actions">
              <button
                type="button"
                disabled={index === 0}
                aria-label={t("Subir registro", "Move entry up")}
                onClick={() => move(index, -1)}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === entries.length - 1}
                aria-label={t("Bajar registro", "Move entry down")}
                onClick={() => move(index, 1)}
              >
                ↓
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (
                    await askConfirmation(
                      t("¿Eliminar este registro?", "Delete this entry?"),
                      lang,
                    )
                  )
                    update(entries.filter((_, i) => i !== index));
                }}
              >
                {t("Eliminar", "Remove")}
              </button>
            </div>
          )}
          {schema.map((field) => (
            <div key={field.key} className="form-field">
              {field.kind === "local" || field.kind === "bullets" ? (
                <>
                  <div className="field-heading">{field[lang]}</div>
                  <div className="bilingual-fields">
                    {(["es", "en"] as const).map((language) => {
                      const localized = (entry[field.key] || {
                        es: "",
                        en: "",
                      }) as RecordValue;
                      const value = localized[language];
                      return (
                        <label key={language}>
                          <span>{language.toUpperCase()}</span>
                          <textarea
                            aria-invalid={field.kind === "bullets" && Boolean(linesError(Array.isArray(value) ? value.join("\n") : ""))}
                            rows={
                              field.key === "summary" ||
                              field.kind === "bullets"
                                ? 5
                                : 2
                            }
                            maxLength={20000}
                            aria-label={`${field[lang]} ${language.toUpperCase()}`}
                            value={
                              Array.isArray(value)
                                ? value.join("\n")
                                : String(value ?? "")
                            }
                            onChange={(event) =>
                              fieldChange(index, field.key, {
                                ...localized,
                                [language]:
                                  field.kind === "bullets"
                                    ? event.target.value.split("\n")
                                    : event.target.value,
                              })
                            }
                          />
                          {field.kind === "bullets" && linesError(Array.isArray(value) ? value.join("\n") : "") && (
                            <small className="field-error" role="alert">{linesError((value as string[]).join("\n"))}</small>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </>
              ) : (
                <label>
                  <span>
                    {field[lang]}
                    {field.optional && (
                      <small> · {t("opcional", "optional")}</small>
                    )}
                  </span>
                  {field.kind === "lines" ? (
                    <textarea
                      aria-label={field[lang]}
                      aria-invalid={Boolean(linesError(((entry[field.key] ?? []) as string[]).join("\n")))}
                      rows={4}
                      maxLength={20000}
                      value={((entry[field.key] ?? []) as string[]).join("\n")}
                      onChange={(event) =>
                        fieldChange(
                          index,
                          field.key,
                          event.target.value
                            ? event.target.value.split("\n")
                            : [],
                        )
                      }
                    />
                  ) : (
                    <input
                      aria-label={field[lang]}
                      maxLength={20000}
                      type={field.key === "url" ? "url" : "text"}
                      aria-invalid={field.key === "url" && Boolean(entry[field.key]) && !safeURL(String(entry[field.key]))}
                      value={String(entry[field.key] ?? "")}
                      onChange={(event) =>
                        fieldChange(index, field.key, event.target.value)
                      }
                    />
                  )}
                  {field.kind === "lines" && linesError(((entry[field.key] ?? []) as string[]).join("\n")) && (
                    <small className="field-error" role="alert">{linesError((entry[field.key] as string[]).join("\n"))}</small>
                  )}
                  {field.key === "url" && Boolean(entry[field.key]) && !safeURL(String(entry[field.key])) && (
                    <small className="field-error" role="alert">{t("Escribe un enlace completo con http:// o https://.", "Enter a complete HTTP(S) link.")}</small>
                  )}
                </label>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      {!single && (
        <button
          type="button"
          className="add-entry"
          onClick={() => update([...entries, newEntry(section)])}
          disabled={entries.length >= 200}
        >
          + {t("Agregar registro", "Add entry")}
        </button>
      )}
    </div>
  );
}
