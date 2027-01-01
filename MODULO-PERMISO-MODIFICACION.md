# Módulo Importación de permisos de modificación al programa de manejo (v3.50–v3.51)

**Fecha de incorporación:** 31 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.51** (caché `controlforestal-v99`; incluye detección de varios polígonos por predio)  
**Ámbito:** `forestal-pwa/app.js` (`parseResolutivo`, `cleanAuthNoise`, `parseAuthModTable`, `authNum`, `cleanAuthSpecies`, `normalizeAutorizacion`, formularios y vistas), `supabase/schema.sql`  
**Documento analizado:** `output/Permiso2024.pdf` — Oficio **OR-130/GA/1693/2024**, Oficina de Representación en el Estado de Durango, 13 de noviembre de 2024, **COMUNIDAD BARAJAS**, municipio de Tepehuanes, Durango.

---

## 1. Qué cambia

La importación por **QR → PDF → ficha de predio** reconoce ahora dos formatos de la SEMARNAT:

1. **Autorización / resolutivo de aprovechamiento** (formato anterior, ya soportado).
2. **Autorización para adelantar el plan de corta, alterar el calendario aprobado o modificar el programa de manejo forestal** (formato 2024 y posteriores con la nueva portada, tabla de anualidades sin guiones y condicionantes numeradas).

El mismo analizador `parseResolutivo(texto)` se usa para PDF, texto pegado y texto obtenido desde el QR; por ello la mejora aplica a todo el flujo de importación y permite crear un predio nuevo o actualizar uno existente.

### Datos que ahora se extraen del permiso de modificación

| Dato | Valor en `Permiso2024.pdf` | Campo de la app |
|---|---|---|
| Oficio | OR-130/GA/1693/2024 | `oficio` |
| Bitácora | 10/S5-0139/09/24 | `bitacora` |
| Fecha del oficio | 2024-11-13 | `fecha` |
| Predio | COMUNIDAD BARAJAS | `predio` / `nombre` |
| Municipio / Estado | Tepehuanes / Durango | `municipio`, `estado` |
| Titular | POR CONDUCTO DEL COMISARIADO DE BIENES COMUNALES | `titular` |
| Tipo de aprovechamiento | aprovechamiento de recursos forestales maderables de arbolado vivo y muerto | **`tipoAprovechamiento`** (nuevo) |
| Tipo de modificación | al programa de manejo forestal | **`tipoModificacion`** (nuevo) |
| Tipo de documento | modificación | **`tipoDocumento`** (nuevo, derivado) |
| Autorización original | OR-130/GA/FS1/0004/2024 · 2024-01-04 | **`autorizacionOriginal`**, **`fechaAutorizacionOriginal`** (nuevos) |
| Fecha de solicitud | 2024-09-11 | **`fechaSolicitud`** (nuevo) |
| Fecha de dictamen | 2024-10-28 | **`fechaDictamen`** (nuevo) |
| Turno / ciclo de corta | 75 años / 15 años | `turno`, `cicloCorta` |
| Vigencia al | 2037-12-31 | `vigencia` |
| Método o sistema de manejo | Método Mexicano de Ordenación de Bosques Irregulares y Método de Desarrollo Silvícola | **`metodoSistemaManejo`** (nuevo); `metodo` queda vacío en este formato |
| Datum | WGS84 | `datum` |
| Superficie total | 34,044.7939 ha | `superficieTotalHa` |
| Superficie a intervenir | 12,107.48 ha | `superficieIntervenirHa` |
| Volumen total | 353,879.98 m³ | `volumenTotalM3` |
| Superficie a aprovechar / forestal | no aparece en este formato | se deja vacía (0/`—`) |
| Vértices UTM | 191 vértices (5 páginas) | `vertices`; polígono de 192 puntos |
| Polígonos del oficio | 1 polígono identificado (o varios si el oficio los separa) | **`poligonos`** con nombre, número de vértices y superficie; `geometria` Polygon/MultiPolygon; `vertices[].poligono` y `nLocal` |
| Anualidades | 65 filas (anualidades 2 a 15; 5 especies por año) | `anualidades` con `clave` = año de inicio |
| Especies | 9 especies (incluye `Pinus muerto`) | `especies` |
| Normas | no aparecen en este formato | `normas` vacío |
| Causas de la modificación | económicas | **`causasModificacion`** (nuevo) |
| Motivo de la modificación | programar las 14 anualidades restantes 2024–2037… | **`motivoModificacion`** (nuevo) |
| Superficie de protección / segregada | 1,588.78 ha de franjas para cauces, caminos y cuerpos de agua | **`superficieProteccionHa`**, **`proteccionDescripcion`** (nuevos) |
| Acordonamientos | 2,970.00 ha | **`superficieAcordonamientosHa`** (nuevo) |
| Reforestación | 295.08 ha; 1,200 plantas/ha; 10 años (2024–2037) | **`superficieReforestacionHa`**, **`densidadReforestacionPlantasHa`**, **`reforestacionDetalle`**, **`reforestacionPrograma`** (nuevos) |
| Condicionantes 7–14 | texto completo | **`condicionantes`** (nuevo) |
| Responsable técnico | UNIDAD DE ADMINISTRACION FORESTAL TEPEHUANES, S.C. | `responsable` |
| Registro forestal | Lib. DGO T-VI Vol. 1 Núm. 19 | `registroForestal` |
| Marqueo | martillo / 876UF | `martillo`, `monograma` |
| Código de identificación | P-10-035-BAR-004/24 | `codigoIdentificacion` |

> Los campos que el formato no contiene se dejan **vacíos** (texto `''`, número `0` en el modelo, mostrado como `—` o campo vacío en la ficha). No se inventan valores ni se rellenan con supuestos.

---

## 2. Cómo se analiza el PDF

### 2.1 Limpieza de encabezados y pies repetidos

`cleanAuthNoise(raw)` elimina:

- El pie `Boulevard Durango 198… Tels… www.gob.mx/semarnat / 11 <página>`.
- Las líneas repetidas `OFICINA DE REPRESENTACIÓN EN EL ESTADO DE…`, `Bitácora:`, `Oficio N°:`, `Asunto:…` y `Durango, Durango, a …`.

Esto es indispensable porque el PDF extraído con pdf.js inserta pies y encabezados entre páginas: sin limpiar, la lista de especies (página 10→11), las anualidades (página 7→8) y los vértices (páginas 2–7) se rompen. El texto original íntegro se conserva en `autorizacion.texto` para trazabilidad.

### 2.2 Portada de la tabla

`parseAuthModTable()` reconoce el orden de columnas del formato nuevo:

`TITULAR | NOMBRE DEL PREDIO | SUPERFICIE TOTAL (ha) | MUNICIPIO | ESTADO`

y separa el titular del nombre del predio usando el `Nombre del predio:` que aparece en la página de vértices. Si el PDF es el formato anterior, `parseAuthPredioTable()` sigue teniendo prioridad y no se altera.

### 2.3 Vértices UTM de varias páginas

El lector busca `Latitud Norte / Y (m)` con tolerancia a `(m )`, recorre **todo** el texto hasta `1. PROGRAMA DE APROVECHAMIENTO`, `2. TURNO` o `3. SUPERFICIES` y solo acepta renglones numerados en orden secuencial. Para `Permiso2024.pdf` recupera **191 vértices** (1 → 370402.12 / 2814100.405; 191 → 368317.5736 / 2813837.32719) y construye un anillo de 192 puntos para el mapa/KML.

### 2.4 Anualidades sin guion y con varias especies

La expresión de filas acepta tanto `13/11/24 - 31/05/25` (formato anterior) como `13/11/24 31/05/25` (formato de modificación) y `Metros cúbicos v.t.a.` con o sin acento. En este permiso:

- 65 filas.
- `anualidad` conserva el número del oficio (2…15).
- `clave` se calcula con el año de inicio del periodo (`2024`…`2037`), que es la clave que usa la app para agrupar rodales y marqueos.
- La suma de volúmenes de las 65 filas es **353,879.98 m³**, igual al resumen del permiso.

### 2.5 Resumen, protección, tratamiento y reforestación

- Resumen: `NOMBRE DEL PREDIO | SUPERFICIE A INTERVENIR (ha) | VOLUMEN (m³)` → `superficieIntervenirHa` y `volumenTotalM3`.
- Punto 11: `2,970.00 hectáreas de acordonamientos` → `superficieAcordonamientosHa` (se interpreta coma de miles: 2970, no 2.97).
- Punto 13: `1,588.78 hectáreas de franjas para la protección de cauces, caminos y cuerpos de agua` → `superficieProteccionHa` + `proteccionDescripcion`. No se reparte artificialmente entre las cuatro categorías del formato anterior; esas categorías quedan vacías.
- Punto 14: `1,200 plantas/ha`, `295.08 ha` y el desglose por año → `densidadReforestacionPlantasHa`, `superficieReforestacionHa`, `reforestacionPrograma` (10 filas).
- Puntos 7–14: `condicionantes` en texto plano (sin encabezados de página).

### 2.6 Especies y textos

`cleanAuthSpecies()` divide por comas y “y”, une género + epíteto y separa especies cuando el oficio omite la coma (`Arbutus xalapensis Pinus muerto`). También se corrigió `repairAuthText()` para no duplicar acentos en palabras ya correctas (`hectáreas` no se convierte en `hectááreas`).

### 2.7 Varios polígonos separados en un mismo predio (v3.51)

Un mismo oficio o predio puede contener **varios polígonos independientes** (por ejemplo, dos o más fracciones separadas con sus propios vértices). El lector `extractAuthPolygonGroups()` identifica los grupos y los conserva ligados al mismo predio:

1. **Encabezados de polígono:** `Polígono 1`, `Polígono 2`, `Polígono A`, `Polígono Norte`, `Polígono N° 2`, `Vértices del Polígono 2`, etc. El nombre se conserva en `poligonos[].nombre`. También reconoce un encabezado colocado antes de la tabla de vértices.
2. **Reinicio de numeración:** si la numeración vuelve a `1` después de un grupo de 3 o más vértices, se cierra el polígono anterior y se abre uno nuevo.
3. **Vértice de cierre repetido:** si un vértice coincide con el primero del polígono y después hay más vértices, se cierra el grupo y el siguiente vértice inicia otro polígono (el punto repetido no se duplica).

Cada grupo se normaliza con:

- `poligonos`: `[{ id: 'pol-1', nombre: 'Polígono 1', nVertices: 4, superficieHa: 100 }, ...]` (metadatos para identificar y mostrar cada polígono).
- `vertices`: lista plana con numeración global `n` (1…total, única para la llave de la tabla SQL), `nLocal` (número dentro del polígono) y `poligono` (índice 1…k).
- `geometria`: `Polygon` si hay un solo polígono o **`MultiPolygon`** si hay varios; cada anillo corresponde a un polígono y el conjunto queda ligado al mismo predio.
- La superficie total (`authAreaHa`) suma la superficie shoelace de cada polígono por separado; no se calcula un shoelace único que cruzaría polígonos.

La ficha del predio muestra el estado del límite con el número de polígonos (`Polígonos del oficio SEMARNAT · 2 polígonos · 8 vértices`) y una lista con nombre, vértices y superficie de cada uno. La vista de autorización, la tarjeta del predio, el mapa y el KML usan la misma lista: el **KML exporta un `Placemark` independiente por polígono** con su nombre y el mapa dibuja cada polígono con color propio y sus vértices etiquetados (`Polígono 2 · Vértice 3`). Los oficios de un solo polígono se comportan igual que antes (`Polygon`, “Polígono del oficio SEMARNAT”).

---

## 3. Formulario y vista

### 3.1 Ficha de predio y autorización

En la ficha unificada de **Nuevo predio** (y en **Editar predio**) y en **Editar autorización** se agregaron las secciones:

- **Permiso de modificación (si aplica):** tipo de aprovechamiento, tipo de modificación, oficio y fecha de la autorización original, fecha de solicitud, fecha de dictamen, causas, método o sistema de manejo y motivo.
- **Protección, tratamientos y reforestación:** superficie y descripción de protección, acordonamientos, superficie y densidad de reforestación, programa por año (solo lectura, se llena al importar), detalle de reforestación y condicionantes.

Los campos nuevos se guardan al crear el predio y al editar la autorización; el `reforestacionPrograma` se conserva aunque el formulario no lo modifique.

### 3.2 Vista de la autorización

`viewAutorizacion()` muestra:

- **Datos del permiso de modificación** (cuando hay algún dato nuevo): tipo de documento, tipo de aprovechamiento, tipo de modificación, autorización original y fecha, solicitud, dictamen, causas, método o sistema y motivo.
- **Protección, tratamientos y reforestación:** superficies, descripción, reforestación por año y detalle.
- **Condicionantes y modificaciones del permiso** en un desplegable antes del texto completo del oficio.
- Las superficies ausentes del formato se muestran como `—`; las anualidades siguen agrupadas por **Clave** (año de inicio) y conservan la columna **Anualidad** del oficio.

---

## 4. Supabase y SQL

Se agregaron columnas a `public.rodal_autorizaciones` (con migración idempotente `alter table … add column if not exists`):

`tipo_aprovechamiento`, `tipo_modificacion`, `tipo_documento`, `autorizacion_original`, `fecha_solicitud`, `fecha_dictamen`, `fecha_autorizacion_original`, `causas_modificacion`, `motivo_modificacion`, `metodo_sistema_manejo`, `superficie_proteccion_ha`, `proteccion_descripcion`, `superficie_acordonamientos_ha`, `superficie_reforestacion_ha`, `densidad_reforestacion_plantas_ha`, `reforestacion_detalle`, `reforestacion_programa`, `condicionantes`, `poligonos` (jsonb con la lista de polígonos).

La tabla `rodal_autorizacion_vertices` agrega la columna `poligono integer not null default 1`; la vista `rodal_autorizaciones_v` expone el número de `poligonos`. `authSQL()` también incluye `poligonos` y la columna `poligono` en la carga de vértices.

También se actualizaron:

- `public.rodal_sync()` para insertar y actualizar los campos nuevos desde el JSON de la app.
- `public.rodal_autorizaciones_v` para exponer tipo de documento, tipo de aprovechamiento, tipo de modificación y autorización original.
- `authSQL()` (Descargar SQL de la autorización) para incluir las columnas nuevas.

**Acción requerida:** ejecutar de nuevo `supabase/schema.sql` en Supabase para crear las columnas y actualizar `rodal_sync`/la vista. La app sigue guardando el JSON completo en `rodal_snapshots` y funciona en local sin Supabase.

---

## 5. Pruebas

- **`permiso-modificacion-test.mjs`** (nueva, Edge/Playwright 412×915):
  - Carga `output/Permiso2024.pdf` desde **Nuevo predio → Desde oficio SEMARNAT → PDF** y revisa los 30+ campos del formulario.
  - Verifica 191 vértices, 65 anualidades (suma 353,879.98 m³), 9 especies, campos ausentes vacíos, reforestación por año y condicionantes.
  - Guarda el predio nuevo y comprueba la autorización vinculada, el polígono y todos los campos en `db`.
  - Revisa la vista de autorización, la edición y persistencia de campos nuevos; sin desbordes ni errores.
  - Comprueba que un oficio del formato anterior conserva sus campos y deja los nuevos vacíos.
- **`predio-multipoligono-test.mjs`** (nueva, v3.51, Edge/Playwright 412×915): encabezados `Polígono A/B`, reinicio de numeración y vértice de cierre repetido; importación de un predio con dos polígonos (8 vértices, 200 ha), formulario con lista de polígonos, guardado de `MultiPolygon` de 2 anillos, vista con desglose, KML con 2 `Placemark`, SQL con `poligonos`/`poligono` y edición que conserva ambos polígonos.
- **`oficio-regresion-test.mjs`**: PDF QC del formato anterior y oficio sintético en texto siguen en verde.
- Regresiones: `nuevas-funciones-test.mjs`, `sibifor-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs`, `esquemas-guia-biodiversidad-test.mjs`, `guia-ambiental-test.mjs`, `biodiversidad-guia-test.mjs`, `mapas-gps-marqueo-test.mjs`, `gps-go-brujula-test.mjs` y `login-test.mjs`.
- SQL: `schema-test.mjs` (PGlite) en verde con el esquema v3.51; el SQL descargable con dos polígonos se ejecutó en PGlite (columnas `poligonos`/`poligono` y `rodal_sync`).

---

## 6. Límites y uso responsable

- El PDF debe tener **texto seleccionable**; si es un escaneo sin OCR, usar la pestaña **Texto** pegando el contenido o capturar manualmente.
- Si la SEMARNAT publica un nuevo formato o cambia el orden de las columnas, el analizador puede requerir ajuste; la ficha siempre permite revisar y corregir antes de guardar.
- Los importes, superficies, anualidades y condicionantes deben cotejarse con el oficio oficial antes de usarlos en trámites, informes o marqueo.
- Esta herramienta es apoyo independiente; **no es software oficial de la SEMARNAT**.
