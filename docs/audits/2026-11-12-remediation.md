# Correcciones para compartir CV Studio

Seguimiento de la [auditoría inicial](2026-11-12.md), realizado el 12 de noviembre de 2026. Esta revisión reúne las correcciones y la evidencia local para su publicación en el repositorio existente. El historial Git anterior se conserva.

## Cambios

- El primer arranque y el registro de plantillas utilizan únicamente `src/data/resumes/example.json`, con contenido ficticio. Los CV, ofertas, documentos históricos y el diseño anterior con contenido personal se conservaron en `private/originals/`, ignorado por Git. Los PDF generados también quedan excluidos de la distribución.
- Next.js y su configuración ESLint pasaron a 16.4.6; React y React DOM a 19.3.1; se actualizaron el renderizador PDF y las dependencias transitivas. Un override acotado al parser TypeScript utiliza minimatch 11.0.8 o posterior para cerrar su aviso de seguridad; no modifica el minimatch antiguo que necesita ESLint. Debe revisarse al actualizar el parser.
- Las fuentes Inter y JetBrains Mono se sirven desde npm. Se conservan sus licencias OFL en `public/fonts/`. El build ya no depende de descargar Google Fonts. Los comandos dev/build seleccionan Webpack, soportado por Next.js; Turbopack intentaba abrir un puerto de procesamiento CSS restringido por este entorno de verificación.
- La importación y la exportación comparten validadores y límites de bytes: 2 MiB por CV, 8 MiB por biblioteca. Una biblioteca mayor de 2 MiB puede exportarse y restaurarse. Los límites se aplican al formato JSON exportado, incluida su sangría.
- Solo los cambios de documentos renuevan la copia local; la navegación conserva la anterior. Restaurar conserva a su vez el estado reemplazado, sujeto a la cuota de almacenamiento. Los formatos y claves de almacenamiento v1 se mantienen.
- La escritura comprueba que el valor almacenado siga siendo el esperado. Se utiliza Web Locks cuando está disponible para coordinar escrituras entre pestañas; los cambios externos pausan el guardado. Los cambios locales pendientes mantienen la protección de salida incluso bajo bloqueo.
- **Restaurar respaldo JSON** reemplaza explícitamente la biblioteca, después de confirmación, y conserva nombres, IDs y selección. **Importar JSON** sigue siendo una operación aditiva con nuevos IDs.
- Los errores de URL y listas aparecen junto al campo. Se impide presentar contenido inválido como respaldo o PDF; se ofrece un borrador sin validar para recuperación manual. Se ocultan secciones vacías en los dos renderizadores, se evitan separadores de ubicación vacía y se corrigió una superposición entre idioma y nivel en el PDF. La biblioteca trunca correctamente los nombres largos.
- Se añadió MIT, Node.js 26 en `.nvmrc` y `engines`, pruebas de navegador, CI, un validador JSON de terminal y un generador de paquete de fuentes. README, manual e instrucciones de arquitectura reflejan el editor actual.

## Distribución

`npm run share:bundle` crea `output/share/cv-studio-source.tar.gz` desde una lista explícita de fuentes, incluidos los archivos nuevos. No copia `.git`, `private/`, `output/`, dependencias instaladas ni almacenamiento del navegador. La copia resultante tiene fuentes, pruebas, documentación y lockfile para ejecutar `npm ci`.

El historial Git anterior conserva las versiones personales que ya se hubieran registrado. El paquete ofrece una entrega del estado corregido sin ese historial. La publicación en el [repositorio existente](https://github.com/jucarBM/cv-platform) actualiza sus fuentes y conserva el historial; no crea un repositorio nuevo ni reescribe versiones anteriores.

La rama local `main` conserva las 20 revisiones que no estaban en el remoto. La revisión de publicación parte de `origin/main` e incorpora el estado actual en un solo commit, para no publicar versiones personales intermedias. El historial que ya existía en GitHub no se reescribe.

## Verificación

| Control | Resultado |
| --- | --- |
| Instalación desde el paquete en una carpeta temporal vacía | `npm ci`: PASS, con 415 paquetes instalados y 0 vulnerabilidades. No reutilizó `node_modules` del checkout. |
| Datos y recuperación | 13 pruebas de regresión: PASS. Incluyen límites, respaldo mayor de 2 MiB, navegación, restauración, conflictos y cuota simulada. |
| Lint, TypeScript y build | PASS desde la copia limpia. El build funciona con las fuentes locales y sin acceso a Google Fonts. |
| Navegador sobre el build de la copia limpia | 9 pruebas: PASS con Chrome en un perfil aislado. Incluyen creación, recarga, duplicado, validación, restauración y conflictos. |
| Seguridad | `npm audit --json`: 0 avisos, incluyendo dependencias de desarrollo, con el lockfile actualizado. |
| JSON de ejemplo y documentación | Validador de terminal, roundtrip, enlaces locales y `git diff --check`: PASS. |
| Distribución | El archivo de fuentes excluye `.git`, originales personales, dependencias y archivos generados. Nueve originales seguidos por Git se compararon byte por byte con su versión previa: preservados. |

Los dos PDF cortos (ES/EN, una página cada uno) y los dos extensos (ES/EN, tres páginas cada uno) se descargaron desde la aplicación, se renderizaron con Poppler y se inspeccionaron página por página. En cada CV extenso se recuperaron las 48 viñetas mediante extracción de texto. La revisión visual permitió corregir la superposición de idiomas y conservar el título de habilidades con su contenido. Las capturas y PDF de verificación quedan en `output/qa/`, fuera del paquete de fuentes.

La CI está configurada en `.github/workflows/ci.yml` y se ejecuta en cada push o pull request. Su resultado remoto se puede consultar en [GitHub Actions](https://github.com/jucarBM/cv-platform/actions/workflows/ci.yml). La verificación local usó Node.js 26.5.0, npm 11.17.0 y Chrome en macOS. No se certifican aquí otros sistemas, navegadores ni compatibilidad con ATS.

## Alcance

La aplicación guarda datos en el navegador y puede agotar su cuota antes de alcanzar el límite del formato. En ese caso conserva el estado en memoria y muestra el error; se debe exportar antes de cerrar. La copia local tiene un solo estado y comparte el riesgo de borrado con la biblioteca. No se añadieron cuentas, sincronización, traducción automática, múltiples diseños ni certificación ATS. Publicar las fuentes en GitHub no despliega un sitio web: el uso local sigue los pasos del README.
