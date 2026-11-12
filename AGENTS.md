# Working on CV Studio

CV Studio is a local, bilingual CV editor built with Next.js, React, TypeScript and `@react-pdf/renderer`.

## Commands

Use Node.js 26 (see `.nvmrc`) and `npm ci`.

- `npm run dev`: development server.
- `npm run check`: unit/regression tests, lint, types and production build.
- `npm run test:e2e`: browser journeys; run `npx playwright install chromium` first.
- `npm run validate:json -- path.json`: validate a CV or library backup.
- `npm run share:bundle`: create an explicit source archive without Git history or personal originals.

## Data and privacy

- `src/data/resumes/example.json` is the fictional starter and public example. `index.ts` registers content templates; they share one layout.
- The selected workspace document is the source for the editor, web preview and PDF. Browser edits never rewrite the starter JSON.
- `src/types/resume.ts` defines content types. `src/lib/workspace.ts` validates imported, stored and exported data and implements storage safeguards.
- Personal originals and historical material are preserved in ignored `private/`; generated files go in ignored `output/`. Never add either directory to a public distribution.
- Do not commit or publish unless the user authorizes it. Preserve unrelated work.

## Rendering and localization

`LocalizedString` uses `{es, en}`. Highlight arrays use `{es: [], en: []}`; only these arrays fall back to English when the selected list is empty. Other shared fields are not translated automatically. Highlight bullets support `**bold**`.

Web components live in `src/components/resume/`; PDF components use separate renderer primitives and styles in `src/components/pdf/`. Update and verify both trees for content/display changes. Empty sections should be omitted. Fonts are bundled locally; the build does not fetch Google Fonts.

## Persistence and backup contract

Storage keys remain `cv-studio.workspace.v1` and `cv-studio.backup.v1`. Keep existing libraries compatible. Limits are 200 documents, 200 list items, 20,000 UTF-16 units per string, 2 MiB per CV and 8 MiB per library, measured against the formatted export. Normal exports must be valid and reimportable. Raw recovery drafts are explicitly separate.

Only changes to documents rotate the local backup; navigation must preserve it. Check the expected current value before writing and use the browser storage lock when available. Changes from other tabs pause saves. Unsaved content still needs an exit warning while saving is blocked.

Update types, validation, editor, web/PDF views, documentation and relevant regression tests when the contract changes. Add tests for data loss, recovery and import/export boundaries. Do not claim that a successful build establishes PDF layout or ATS compatibility.
