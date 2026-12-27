# Módulo Biodiversidad · registro de fauna e indicios por rodal

**Fecha de incorporación:** 26 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.15** de `forestal-pwa` (caché `rodal-v63`)  
**Fuente funcional:** transcripción del video *SiMarFor, una herramienta tecnológica innovadora para el marqueo forestal* (`forestal-pwa/fuente/transcripcion_simarfor.txt`, marcas `[90:06]`, `[90:43]`, `[110:03]`, `[110:43]` y `[111:23]`)  
**Carácter:** herramienta independiente de apoyo. **No es software oficial de la SEMARNAT, CONAFOR ni SiMarFor.**

---

## 1. Propósito y alcance

La versión **3.15** incorpora **Biodiversidad** como una de las cinco pestañas
principales de la app, en sustitución de SiBiFor, que desde esta versión se abre
únicamente desde **Ajustes**. El módulo registra **avistamientos e indicios de fauna**
durante el recorrido del marqueo y los organiza por **rodal**, que es la **unidad mínima
de manejo** del programa.

El módulo permite:

- Registrar aves, mamíferos y reptiles como **avistamiento** (individuos, parvadas,
  machos adultos) o **indicio** (huella; rasgo y signo; restos; piel; heces; otro).
- Guardar especie o descripción, **cantidad**, **sexo**, **edad**, **fecha**, **hora**,
  nota y, de forma **opcional**, la **coordenada GPS** del avistamiento o hallazgo.
- Consultar un tablero con **registros, riqueza de especies, avistamientos e indicios**,
  riqueza por grupo, los índices **Shannon (H′)** y **equidad de Pielou (J′)** y las
  especies más registradas.
- Filtrar por grupo, tipo, predio, rodal, año y texto; exportar a CSV los registros
  filtrados y editar o eliminar registros con confirmación.
- Compartir los mismos registros con la pestaña **Fauna** de cada rodal, el respaldo JSON,
  la sincronización con Supabase y la exportación CSV de biodiversidad.

Las referencias de la fuente sobre el uso de estos datos son: riqueza de especies como
métrica sencilla de biodiversidad, coordenada del avistamiento o hallazgo, muestreo anual
de referencia de **1/10, 1/5 o 1/12** de la superficie aprovechable y apoyo a
**auditorías técnicas preventivas** (ATP), **certificación** forestal y revisiones de la
autoridad. La app documenta esas referencias, pero **no impone** la fracción de muestreo
ni sustituye los requisitos de la autoridad o del certificador.

---

## 2. Acceso e interfaz

### 2.1 Barra principal y navegación

La barra inferior queda con cinco accesos:

**Predios · Mapa · Biodiversidad · Guía · Ajustes**

- **Biodiversidad** es la tercera pestaña (`data-action="nav-biodiversidad"`,
  `route.name = 'biodiversidad'`, icono de huella).
- El botón flotante **+** abre el alta de un registro de biodiversidad
  (`data-action="bio-add"`) para **todos los roles**, incluido Auxiliar de campo.
- **SiBiFor** ya no ocupa la barra: se abre desde la tarjeta **SiBiFor** de **Ajustes**.
  Mientras se consulta SiBiFor la barra marca **Ajustes** como activo y la barra superior
  ofrece el botón de volver a Ajustes (`nav-ajustes`).
- Si no hay predios con rodales, la vista muestra un estado vacío que invita a crear el
  primer predio; el botón **Agregar predio** solo aparece para roles con permiso de alta
  de predios.

### 2.2 Vista Biodiversidad

1. **Aviso del módulo:** unidad mínima de manejo = **rodal**, tipos de registro,
   referencia de muestreo anual (1/10, 1/5 o 1/12 de la superficie aprovechable) y apoyo a
   auditorías técnicas preventivas y certificación.
2. **Chips de grupo:** `Todos`, `Aves`, `Mamíferos`, `Reptiles`, cada uno con su conteo.
3. **Chips de tipo:** `Todo tipo`, `Avistamientos`, `Indicios`, cada uno con su conteo.
4. **Buscador** (`#bio-search`): coincide sin acentos ni mayúsculas con especie, nota,
   subtipo, grupo, predio, municipio y número de rodal. Al escribir actualiza solo el
   tablero y la lista, sin perder el foco.
5. **Filtros:** **Predio**, **Rodal** (dependiente del predio; si no hay predio elegido
   lista los rodales de todos los predios) y **Año**.
6. **Exportar CSV** de los registros filtrados y **Limpiar** filtros cuando hay alguno
   activo.
7. **Tablero** (`#bio-results`): cuatro métricas, tarjeta de riqueza y listado agrupado
   por **predio + rodal**.

### 2.3 Tablero y riqueza de especies

- **Métricas:** `Registros`, `Riqueza` (número de especies distintas del filtro),
  `Avistamientos` e `Indicios`.
- **Riqueza por grupo:** especies distintas y número de registros de Aves, Mamíferos y
  Reptiles.
- **Shannon (H′):** `H′ = −Σ pᵢ · ln(pᵢ)`, donde `pᵢ` es la proporción de **registros**
  de la especie `i` en el conjunto filtrado. Es una métrica descriptiva calculada con la
  frecuencia de registros (no con abundancia ajustada por detectabilidad).
- **Equidad de Pielou (J′):** `J′ = H′ / ln(S)` con `S` = riqueza; si hay una sola
  especie (o ninguna), `J′ = 0`.
- **Especies más registradas:** hasta 10 etiquetas con el nombre de la especie y su
  número de registros, ordenadas de mayor a menor.
- En los datos de ejemplo iniciales (3 registros, 3 especies distintas) el tablero muestra
  `H′ = 1.10` y `J′ = 1.00`.

### 2.4 Listado

Los registros se agrupan por **predio + rodal** en encabezados con el número de registros
y de especies del grupo (`El Cajón · Rodal 1 — 2 reg. · 2 esp.`). Cada fila es un
`fauna-row` con:

- icono del grupo;
- especie o descripción;
- meta: `Grupo · Avistamiento|Indicio [· subtipo] [· ×cantidad] [· sexo] [· edad] · fecha [hora]`;
- nota, si existe;
- `GPS lat, lng (±precisión m)`, si existe coordenada;
- botones **Editar** (`bio-edit`) y **Eliminar** (`bio-del`) con confirmación.

Las fechas se muestran en formato corto local (`20 dic 2026`) y la hora capturada
(`06:45`). Los registros antiguos sin campos nuevos se ven con los valores por defecto
(`cantidad = 1`, subtipo/sexo/edad/hora vacíos, sin GPS).

### 2.5 Pestaña Fauna del rodal

La pestaña **Fauna** de la ficha del rodal usa el mismo formato de fila y el mismo
formulario compartido con selección de predio y rodal:

- Alta desde el rodal: `add-fauna`, con predio y rodal precargados.
- Edición: `edit-fauna`.
- Eliminación: `del-fauna` (directa, como en versiones anteriores).
- Las métricas del rodal muestran Aves, Mamíferos y Reptiles, y el encabezado indica
  número de registros y de especies del rodal.

---

## 3. Campos y validaciones

Cada registro se guarda dentro de `r.fauna[]` en el rodal seleccionado:

| Campo | Tipo / valores | Regla |
|---|---|---|
| `id` | texto | Único; se conserva al editar o mover de rodal |
| `grupo` | `ave`, `mamifero`, `reptil` | Obligatorio en el formulario; si falta o es inválido se normaliza a `ave` en datos antiguos |
| `tipo` | `avistamiento`, `indicio` | Si es distinto de `indicio` se normaliza a `avistamiento` |
| `subtipo` | `huella`, `rasgo`, `restos`, `piel`, `heces`, `otro` | Solo aplica a `indicio`; si está vacío o es inválido se guarda vacío |
| `especie` | texto (máx. 80) | Obligatorio; el formulario tiene datalist ampliado con especies comunes |
| `cantidad` | entero ≥ 1 | Por defecto 1; se redondea y nunca baja de 1 |
| `sexo` | `macho`, `hembra`, `mixto` o vacío | Opcional |
| `edad` | `cria`, `juvenil`, `adulto`, `mixto` o vacío | Opcional |
| `nota` | texto (máx. 240) | Opcional |
| `fecha` | ISO 8601 | Se forma con fecha y hora locales; si no se captura hora se usa **12:00 local**; si no se captura fecha se usa el momento actual |
| `hora` | `HH:MM` o vacío | Se valida el formato de 24 h con dos dígitos |
| `lat` | número entre −90 y 90 | Opcional; debe venir junto con `lng` |
| `lng` | número entre −180 y 180 | Opcional; debe venir junto con `lat` |
| `acc` | número ≥ 0 (precisión en metros) | Opcional; se guarda solo si hay coordenada válida |

Reglas de interfaz:

- Al elegir **Indicio** aparece el selector **Tipo de indicio**; al elegir
  **Avistamiento** se oculta y el subtipo se guarda vacío.
- Al cambiar el **Predio** del formulario se recargan los rodales de ese predio; al
  editar y cambiar de predio y rodal, el registro se **mueve** al rodal destino y conserva
  su `id`.
- **GPS opcional:** el botón **Usar mi ubicación** toma la posición disponible (en una
  prueba o con GPS activo), llena latitud, longitud y precisión, y muestra
  `Precisión ±N m`. **Quitar** limpia la coordenada. También se puede escribir la
  coordenada manualmente. Si solo se captura una de las dos coordenadas, o alguna está
  fuera de rango, el formulario bloquea el guardado con un aviso.
- El GPS del dispositivo requiere HTTPS o `localhost`; sin señal se puede guardar solo
  fecha y hora.
- No se usa el concepto “Lote” en ningún texto ni campo.

---

## 4. Normalización y compatibilidad de datos

`normalizeFauna(f, fallbackId)` se ejecuta al cargar y al normalizar el estado:

- Usa solo constantes definidas antes de la carga inicial (`FAUNA_GRUPOS`,
  `FAUNA_GRUPO_ICON`, `FAUNA_SUBTIPOS`, `FAUNA_SEXOS`, `FAUNA_EDADES`,
  `FAUNA_ESPECIES`).
- Conserva `id` y, si no existe, genera uno o usa el `fallbackId`.
- Garantiza los campos mínimos y sanea valores inválidos: `cantidad` entero ≥ 1,
  `hora` con formato `HH:MM`, coordenadas finitas dentro de rango, `acc ≥ 0`; si la
  coordenada está incompleta o es inválida, `lat` y `lng` quedan en `null`.
- Los registros de versiones anteriores (solo `id`, `grupo`, `tipo`, `especie`,
  `nota`, `fecha`) se migran automáticamente a `subtipo = ''`, `cantidad = 1`,
  `sexo = ''`, `edad = ''`, `hora = ''`, `lat = null`, `lng = null`, `acc = null`.

No hay cambio de formato de almacenamiento ni de protocolo de sincronización: los
registros siguen viajando en `r.fauna[]` dentro de `db.predios[]`.

---

## 5. Persistencia, sincronización y Supabase

- **Local:** `rodal.marqueo.v1` en `localStorage`; si no cabe, el respaldo completo en
  **IndexedDB** (`rodal-almacen` / `estado` / `actual`), igual que el resto del estado.
- **Respaldo JSON:** incluye los campos nuevos de fauna sin cambiar la versión 5 del
  formato.
- **Manifiesto y mezcla de tres vías:** `fauna` ya formaba parte de los manifiestos,
  hashes y mezcla; los campos nuevos se comparan y fusionan como parte del objeto del
  registro.
- **Supabase:** tabla `rodal_fauna` ampliada con `subtipo`, `cantidad` (entero, por
  defecto 1), `sexo`, `edad`, `hora`, `lat`, `lng` y `precision_m`; el RPC `rodal_sync`
  inserta y actualiza esos campos leyendo `subtipo`, `cantidad`, `sexo`, `edad`, `hora`,
  `lat`, `lng` y `acc` (como `precision_m`) del JSON de cada registro. El script
  `supabase/schema.sql` incluye `create table` actualizado y `alter table ... add column
  if not exists` para bases existentes.
- **RPC y políticas:** no se modifican roles, conteos ni borrado; las políticas de solo
  lectura y la escritura vía RPC se conservan.
- **Importante:** en una instalación existente hay que volver a ejecutar
  `supabase/schema.sql` en **SQL Editor** para crear las columnas nuevas antes de
  sincronizar registros con campos ampliados. El JSONB del snapshot ya los conserva
  aunque la tabla normalizada aún no tenga las columnas, pero conviene actualizarla para
  reportes y consultas.

---

## 6. Exportación CSV

**Biodiversidad → CSV** descarga `biodiversidad_registros.csv` con los registros que
cumplen los filtros activos (o todos si no hay filtros):

```text
predio,rodal,anualidad,grupo,tipo,subtipo,especie,cantidad,sexo,edad,fecha,hora,lat,lng,precision_m,nota
```

- Codificación UTF-8 con BOM (para Excel en español) y comillas dobles en textos.
- `grupo`, `subtipo`, `sexo` y `edad` se exportan con su etiqueta legible (`Mamífero`,
  `Huella`, `Hembra`, `Adulto`).
- `tipo` se exporta como `avistamiento` o `indicio`.
- `fecha` se exporta en ISO 8601; `hora` en `HH:MM` si existe.
- `anualidad` usa la del rodal o, si falta, la del predio.
- Los campos opcionales vacíos se exportan vacíos.

---

## 7. Permisos

El registro de fauna es una tarea de campo y **no se restringe** en `DATA_ACTIONS`:

| Rol | Capturar | Editar | Eliminar | Ver/exportar | Agregar predio desde el estado vacío |
|---|---|---|---|---|---|
| Admin | Sí | Sí | Sí | Sí | Sí |
| Responsable Técnico | Sí | Sí | Sí | Sí | Sí |
| Auxiliar de campo (`campo`) | Sí | Sí | Sí | Sí | No |

SiBiFor sigue con su propio control de permisos (consulta y cálculo para Auxiliar de
campo; captura/edición/eliminación para Admin y Responsable Técnico) y se abre desde
**Ajustes**.

---

## 8. Verificación

La entrega 3.15 se validó con pruebas automatizadas en navegador (Edge/Playwright,
móvil 412 × 915 y `serviceWorkers: 'block'`) y comprobaciones de sintaxis/SQL:

- Barra con cinco accesos (`Predios`, `Mapa`, `Biodiversidad`, `Guía`, `Ajustes`) y
  Biodiversidad activa; SiBiFor ausente de la barra y presente en Ajustes.
- Vista inicial: aviso con rodal/unidad mínima y muestreo 1/10, 1/5, 1/12; 4 métricas;
  riqueza por grupo; Shannon `1.10` y Pielou `1.00` con 3 especies; listado agrupado por
  predio y rodal; chips con conteos; migración de los 3 registros de ejemplo iniciales.
- Funciones puras: normalización de registro antiguo, conservación de campos ampliados y
  saneo de valores inválidos (`cantidad`, hora, coordenadas, `acc`); cálculo de riqueza,
  Shannon, Pielou y frecuencia por especie con tolerancia numérica.
- Filtros combinados de grupo y tipo, limpieza, predio, rodal dependiente, todos los
  rodales, año actual y búsqueda sin pérdida de foco.
- Alta completa de un indicio con predio/rodal, subtipo, especie, cantidad, sexo, edad,
  fecha, hora, nota y GPS simulado (`Rodal.gps(29.1, -108.2, 6)`): persistencia de todos
  los campos en `localStorage`, fila con meta y GPS formateado y nueva agrupación.
- CSV con BOM, encabezado completo, 4 filas, campos ampliados, valores por defecto en
  registros antiguos y respeto a filtros.
- Recarga con persistencia; edición con precarga completa, cambio de avistamiento a
  indicio y viceversa, movimiento de rodal conservando `id`, edición de registro antiguo
  y regreso a la pestaña Fauna del rodal.
- Eliminación con confirmación desde el módulo; rol `campo` puede crear/editar/eliminar y
  no ve `add-predio`; SiBiFor en Ajustes con barra marcando Ajustes, botón volver y solo
  lectura para `campo`; sin desbordes horizontales y sin errores JS.

---

## 9. Límites y uso responsable

- **No es un formato oficial** de la SEMARNAT ni de SiMarFor; es una herramienta de apoyo.
- La lista de especies del datalist es una ayuda de captura, no un catálogo taxonómico
  oficial ni exhaustivo; la especie se captura como texto libre validado como no vacío.
- Los índices **Shannon** y **Pielou** se calculan con la **frecuencia de registros** por
  especie, no con abundancia corregida por esfuerzo o detectabilidad. Sirven como
  resumen descriptivo del conjunto filtrado, no como evaluación poblacional.
- La fracción anual de muestreo **1/10, 1/5 o 1/12** es una referencia de la fuente para
  planear el recorrido; la app no la verifica ni la hace obligatoria.
- La coordenada GPS es opcional y depende de la precisión del dispositivo; en interiores,
  cañadas o sin señal puede no estar disponible. El registro sigue siendo válido sin
  coordenada.
- Los avistamientos e indicios se registran durante el recorrido del marqueo; no
  sustituyen inventarios de fauna, monitoreos con transectos, trampas cámara ni planes
  de manejo de vida silvestre.
- Para auditorías técnicas preventivas, certificación o revisiones de la autoridad, los
  datos son un apoyo: deben cotejarse con el programa de manejo, la autorización vigente
  y los requisitos aplicables.
- En bases Supabase existentes hay que actualizar el esquema (`supabase/schema.sql`) para
  persistir los campos nuevos en `rodal_fauna`.
- No se usa el término “Lotes”; la unidad de captura y reporte es el **rodal**.

---

## 10. Referencias de código

| Punto | Ubicación |
|---|---|
| Constantes de fauna | `forestal-pwa/app.js` · `FAUNA_GRUPOS`, `FAUNA_GRUPO_ICON`, `FAUNA_SUBTIPOS`, `FAUNA_SEXOS`, `FAUNA_EDADES`, `FAUNA_ESPECIES` |
| Normalización | `normalizeFauna()` y `normalize()` |
| Navegación | `render()`, `topbarBiodiversidad()`, `renderTabbar()`, `syncFab()` |
| Vista y métricas | `viewBiodiversidad()`, `bioFilteredRecords()`, `biodiversidadStats()`, `bioResultsHTML()` |
| Listado y formulario | `faunaRowHTML()`, `tabFauna()`, `faunaForm()`, `syncFaunaForm()`, `fillFaunaGps()` |
| Acciones | `onAction` (`nav-biodiversidad`, `bio-add`, `bio-edit`, `bio-del`, `confirm-del-bio`, `bio-grupo`, `bio-tipo`, `bio-clear-filters`, `bio-export-csv`, `fauna-use-gps`, `fauna-clear-gps`, `add-fauna`, `edit-fauna`, `del-fauna`) |
| Guardado | `onSubmit` (`type === 'fauna'`) |
| CSV | `bioExportCsv()`, `download()` |
| Estilos | `forestal-pwa/styles.css` · bloque `Biodiversidad` |
| Supabase | `supabase/schema.sql` · `rodal_fauna` y RPC `rodal_sync` |
| Prueba | `biodiversidad-test.mjs` (Playwright/Edge) |
