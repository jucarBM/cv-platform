# CV Studio

Editor local de CV bilingües (ES/EN), con biblioteca, creación en blanco, duplicado, búsqueda, importación/exportación JSON y descarga de PDF A4. El primer arranque carga un ejemplo ficticio que puedes modificar. No necesitas cuenta, claves ni servicios externos.

## Empezar

Instala **Node.js 26 LTS** y npm. Clona el repositorio con los comandos siguientes. Si usas nvm, `nvm install` y `nvm use` seleccionan la versión de `.nvmrc` después de entrar en la carpeta.

```bash
git clone https://github.com/jucarBM/cv-platform.git
cd cv-platform
npm ci
npm run dev -- --port 3100
```

También puedes descomprimir el paquete de fuentes, entrar en su carpeta y ejecutar los dos comandos de npm.

Abre [http://localhost:3100](http://localhost:3100). Edita el ejemplo o pulsa **Crear un CV** → **En blanco**. Completa los campos ES y EN, revisa **Vista previa** y usa **Exportar PDF** → **Descargar PDF**. Cambiar el idioma no traduce automáticamente el contenido.

Para usar el servidor de producción:

```bash
npm run build
npm start -- --port 3100
```

La instalación inicial requiere Internet. Las fuentes se incluyen en npm: el build y el editor no descargan Google Fonts ni envían tus CV a un servidor. Tras instalar las dependencias puedes compilar y trabajar localmente sin esa conexión. Los enlaces externos solo se abren al pulsarlos.

## Guardado y respaldos

- Los CV se guardan automáticamente en `localStorage` del navegador. Cambiar navegador, perfil, hostname o puerto abre otra biblioteca. Borrar sus datos elimina los CV; no hay sincronización entre dispositivos.
- **JSON** exporta el contenido de un CV. **Respaldar biblioteca** conserva también nombres, IDs y selección. Los archivos exportados se validan con el mismo contrato y los mismos límites que la importación: 2 MiB por CV, 8 MiB por biblioteca, 200 CV, 200 elementos por lista y 20 000 unidades de texto por cadena. La cuota del navegador puede alcanzarse antes.
- **Importar JSON** agrega documentos con IDs nuevos. **Restaurar respaldo JSON** reemplaza la biblioteca, después de confirmarlo, y conserva los IDs y la selección del respaldo. No se admite importar PDF.
- **Restaurar última copia** recupera el estado local anterior del contenido. Navegar entre CV no reemplaza esa copia. Restaurar conserva a su vez la biblioteca que reemplaza, si hay espacio. Es una copia de un solo estado, no un historial ni un respaldo externo.
- Los errores de URL y de número de líneas aparecen junto al campo. Un estado inválido no se exporta como respaldo ni como PDF. **Descargar borrador sin validar** permite rescatar cambios para corregirlos manualmente; ese archivo no garantiza importación directa.
- Los datos corruptos no se sobrescriben automáticamente. Si otra pestaña cambia o borra la biblioteca, se pausa el guardado. Exporta tus cambios antes de recargar. Los errores de cuota mantienen los cambios en memoria; no cierres la pestaña hasta corregirlos o exportarlos.

Lee el [manual JSON](docs/manual-json.md) y utiliza el [ejemplo ficticio](src/data/resumes/example.json) si prefieres editar un archivo. Para validarlo desde la terminal:

```bash
npm run validate:json -- src/data/resumes/example.json
```

## Verificar cambios

```bash
npm run check
npx playwright install chromium
npm run test:e2e
npm audit
```

`check` ejecuta pruebas de regresión, lint, TypeScript y build. Las pruebas de navegador usan el build de producción y almacenamiento aislado; comprueban edición, recuperación, límites, conflictos entre pestañas y descarga PDF ES/EN. También puedes usar Chrome instalado con `PLAYWRIGHT_CHANNEL=chrome npm run test:e2e` en macOS/Linux. El workflow de GitHub repite estas comprobaciones desde `npm ci`.

## Compartir esta versión

```bash
npm run share:bundle
```

Genera `output/share/cv-studio-source.tar.gz` con fuentes, documentación, pruebas y lockfile. Incluye los archivos nuevos aunque aún no hayas hecho commit; excluye `.git`, `node_modules`, los originales personales y las exportaciones.

Los materiales personales de la versión anterior están preservados localmente bajo `private/originals/`, ignorados por Git. No forman parte del ejemplo ni del paquete. Las bibliotecas ya guardadas en el navegador se conservan; también puedes importar tus JSON originales desde esa carpeta. El historial Git anterior conserva los archivos que ya se hubieran registrado; el paquete de fuentes permite compartir el estado limpio sin ese historial. Preparar un nuevo historial público requiere una decisión separada del dueño del repo.

## Arquitectura y licencia

El CV seleccionado en el estado de la aplicación alimenta el editor, la vista web y el PDF. `src/data/resumes/example.json` solo inicializa nuevas copias. Los tipos están en `src/types/resume.ts`; validación, serialización y persistencia en `src/lib/workspace.ts`; formularios en `src/components/studio/`; los árboles web y PDF tienen estilos independientes.

Consulta [AGENTS.md](AGENTS.md) para desarrollo y el [cierre de auditoría](docs/audits/2026-11-12-remediation.md) para evidencia y límites de la verificación. El código se distribuye bajo [MIT](LICENSE). Los datos de los CV que crees siguen bajo tu control; no se incluyen en la distribución del código.
