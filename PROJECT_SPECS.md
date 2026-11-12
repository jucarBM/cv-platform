# CV Studio: current scope

CV Studio edits a local library of bilingual CVs and renders each document as a web preview and downloadable A4 PDF. There are no accounts, remote database, automatic translations or synchronization.

The app starts with a fictional example from `src/data/resumes/example.json`. Users can edit it, create a blank CV, duplicate, rename, search and reorder records. The selected document in application state drives the editor and both outputs. Templates are content presets, not visual designs.

`src/types/resume.ts` and the runtime validator in `src/lib/workspace.ts` define the content contract. Import/export uses either a single CV or a version-1 workspace with document names and selection. Additive import creates new IDs; explicit restore replaces the library after confirmation. Navigation does not rotate the local content backup. Invalid content can be downloaded as a clearly labeled recovery draft, not a validated backup.

The supported runtime is Node.js 26. The project uses Next.js 16, React 19, TypeScript, Tailwind CSS and `@react-pdf/renderer`. UI fonts are npm assets served locally. Web and PDF have independent styles and omit empty sections.

See [README.md](README.md) for operation, [AGENTS.md](AGENTS.md) for development rules and [the JSON manual](docs/manual-json.md) for limits and recovery. Product recommendations from the original audit are not implementation requirements: additional visual templates, automatic CV writing and synchronization require separate scope.
