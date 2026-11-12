# Manual de uso y formato JSON

Esta guía describe CV Studio después de las correcciones del 12 de noviembre de 2026. El contrato implementado está en `src/types/resume.ts`; la validación de importación y almacenamiento está en `src/lib/workspace.ts`.

## Primer uso

1. Instala Node.js 26 LTS y npm. `.nvmrc` selecciona esa línea; utiliza su parche disponible más reciente.
2. En la carpeta del repositorio, ejecuta `npm ci` y `npm run dev -- --port 3100`.
3. Abre `http://localhost:3100` en un navegador moderno. No hacen falta cuentas, claves ni variables de entorno.
4. Pulsa **Crear un CV**, escribe un nombre para reconocerlo en tu biblioteca y elige **En blanco**. El primer arranque incluye un ejemplo ficticio; puedes editarlo directamente o copiarlo al crear otro CV.
5. Completa las secciones del editor. Cambia el idioma para revisar las dos versiones. La aplicación no traduce automáticamente.
6. Espera a ver el mensaje de cambios guardados. Revisa **Vista previa** y **Exportar PDF** → **Descargar PDF**. El PDF usa el idioma seleccionado y un diseño propio.
7. Exporta **JSON** para conservar el contenido de un CV, o **Respaldar biblioteca** para conservar también los nombres de todos los documentos.

Para usar el servidor de producción: `npm run build` y después `npm start -- --port 3100`. Las fuentes se sirven desde paquetes npm instalados localmente; el build no necesita descargar Google Fonts. La instalación inicial de dependencias sí necesita acceso al registro npm.

La biblioteca se guarda en este navegador y origen. Cambiar puerto, hostname, perfil o dispositivo abre otra biblioteca. Las ediciones del navegador no modifican los archivos de `src/data/resumes/`. No hay sincronización entre dispositivos.

## Importar un CV

Puedes completar el formulario sin editar JSON. Para trabajar con archivos, copia [el ejemplo ficticio](../src/data/resumes/example.json), edítalo como UTF-8 e impórtalo con **Importar JSON**. No es compatible automáticamente con cualquier formato llamado «JSON Resume».

Todos los objetos y listas principales del ejemplo son obligatorios, incluso si no tienes contenido. Usa `""` para texto vacío y `[]` para una lista vacía. No uses `null`, ni omitas una sección obligatoria. Solo `certifications[].issuer`, `certifications[].date`, `honors[].context` y `experience[].badges` son opcionales.

| Campo | Contenido |
| --- | --- |
| `basics.name` | Nombre que aparecerá en el CV y en el nombre del PDF. |
| `basics.label` | Título profesional: objeto con textos `es` y `en`. |
| `basics.email`, `phone`, `url`, `location` | Contacto y ubicación, compartidos entre idiomas. `url` debe ser HTTP(S) o estar vacía. |
| `basics.summary` | Resumen: objeto con textos `es` y `en`. |
| `basics.profiles` | Lista de objetos con `network`, `url` y `username`, todos de texto. |
| `skills` | Cuatro listas de texto: `languages`, `frameworks`, `cloud` y `concepts`. `languages` son lenguajes de programación. |
| `spokenLanguages` | Idiomas humanos: objetos con `language` y `fluency`. |
| `certifications` | Objetos con `name` y, opcionalmente, `issuer` y `date`. |
| `honors` | Objetos con `title` y, opcionalmente, `context`. |
| `experience` | Objetos con `company`, `position`, `startDate`, `endDate`, `location`, `highlights` y, opcionalmente, `badges`. |
| `education` | Objetos con `institution`, `area`, `studyType` y `date`. `area` es bilingüe. |
| `publications` | Objetos con `title`, `publisher` y `date`. |

`experience[].position` también usa `{ "es": "...", "en": "..." }`. Los logros usan `{ "es": ["..."], "en": ["..."] }`. Cada elemento es una viñeta. Solo los logros interpretan `**texto**` como negrita; no hay soporte general para Markdown o HTML.

Las etiquetas `Corporate`, `Startup` y `Research` tienen colores específicos. Se permiten otras etiquetas como texto con estilo predeterminado. Son etiquetas visuales, no diseños de CV distintos: las «plantillas» actuales son variantes de contenido.

## Idiomas, fechas y campos vacíos

- Debes mantener ambas claves `es` y `en`, aunque dejes uno de sus valores vacío.
- Los logros usan la lista inglesa si la lista del idioma solicitado está vacía. No hay fallback equivalente para el título, el resumen, el cargo o la especialidad.
- Los datos restantes se comparten entre idiomas. Cambiar la interfaz a inglés no traduce `studyType`, fechas, nombres de idiomas ni niveles.
- Las fechas del CV son texto libre; no se ordenan ni traducen. Escribe su versión final, por ejemplo `2024-2026`, si necesitas que funcione en ambos idiomas.
- Se conserva el orden de los registros. Puedes subirlos o bajarlos en el editor.
- Las secciones vacías se omiten en la web y el PDF.

## Límites y validación

La importación y exportación aceptan hasta 2 MiB (2 097 152 bytes) por CV y 8 MiB (8 388 608 bytes) por biblioteca, con un máximo de 200 CV, 200 elementos por lista y 20 000 unidades de texto JavaScript por cadena. El límite de contenido se comprueba sobre el JSON normalizado con sangría; el archivo de entrada también debe respetar su límite de bytes. La cuota de almacenamiento del navegador puede alcanzarse antes, porque almacena biblioteca y copia local.

Las URL solo admiten `http://` y `https://`, o texto vacío. No pongas `mailto:`, `tel:`, `javascript:` ni rutas relativas en los campos URL. El correo tiene su propio campo. La validación no comprueba si el enlace existe ni si las afirmaciones del CV son correctas.

Las propiedades desconocidas se descartan al validar. No guardes información adicional dentro del JSON esperando conservarla tras importar/exportar.

Si la importación falla, revisa primero el tamaño, luego la sintaxis JSON y finalmente la ruta del campo que indica el aviso, por ejemplo `experience[0].position.es`. JSON usa comillas dobles y no acepta comentarios ni comas finales.

## Biblioteca y recuperación

Un respaldo de biblioteca tiene esta envoltura; `data` contiene el CV completo con el contrato anterior:

```json
{
  "version": 1,
  "documents": [
    {
      "id": "ejemplo-1",
      "name": "Mi CV",
      "updatedAt": "2026-11-12T12:00:00.000Z",
      "data": {}
    }
  ],
  "selectedId": "ejemplo-1"
}
```

El fragmento muestra únicamente la envoltura: `data: {}` no es un CV válido. Genera la envoltura con **Respaldar biblioteca** para evitar montarla a mano. Los IDs deben ser únicos y no vacíos; `name` debe tener texto y `updatedAt` debe ser una fecha interpretable. **Importar JSON** conserva nombres y contenido, genera IDs nuevos y agrega documentos a los existentes. **Restaurar respaldo JSON** pide confirmación y reemplaza la biblioteca con nombres, IDs y selección del respaldo. Esta segunda opción también sirve para una biblioteca vacía.

Comprueba periódicamente que puedas importar un respaldo en otro origen de prueba sin tus datos habituales. Los mismos validadores y límites controlan importación y exportación. Si un CV o la biblioteca superan sus límites, se indica el problema y no se descarga un archivo presentado como respaldo válido.

**Restaurar última copia** reemplaza la biblioteca con el estado local anterior de contenido. Navegar entre documentos no renueva esa copia. La restauración conserva el estado reemplazado como nueva copia cuando el guardado termina correctamente. No es un historial de versiones; biblioteca y copia comparten la cuota y el riesgo de borrado. Exporta antes de restaurar.

Si otra pestaña cambia la biblioteca, la aplicación pausa la edición y el guardado. Exporta los cambios pendientes antes de recargar o cerrar. Si el guardado falla por validación o cuota, los cambios permanecen en memoria; corrige el campo o exporta antes de salir. La exportación normal se bloquea si los datos no son válidos. Puedes usar **Descargar borrador sin validar** para rescatar texto: su nombre indica que requiere reparación y no se presenta como un respaldo importable.

## Para mantener el proyecto

Las plantillas incluidas se registran en `src/data/resumes/index.ts`. Cambiar sus JSON afecta a futuras copias, no a los CV ya guardados en navegadores. Los nuevos campos requieren actualizar el tipo, el validador, el editor y ambos renderizadores. La web y el PDF tienen estilos independientes.

Comprueba cambios con `npm run check`, `npm run test:e2e` y `npm audit`. Las pruebas de navegador requieren el build y Chromium (`npx playwright install chromium`). Para validar un archivo sin abrir la app usa `npm run validate:json -- archivo.json`. Revisa también los PDF renderizados cuando cambien contenido o estilos.
