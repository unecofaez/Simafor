# Módulo SiBiFor · parámetros biométricos por UMAFOR

**Fecha de incorporación:** 26 de diciembre de 2026  
**Estado:** implementado en la versión **3.14**, reubicado en **Ajustes** en la **3.15**, movido a **Guía** y vinculado al marqueo en la **3.28**, vigente en la **3.34** de `forestal-pwa` (caché `controlforestal-v82`)  
**Fuentes técnicas:**
- *SiBiFor: Sistema Biométrico para la Planeación del Manejo Forestal Sostenible de los Bosques de México* (Vargas-Larreta et al., 2018; CONAFOR–CONACYT; 100 páginas).
- Quiñonez-Barraza, G. (2015). *Sistema Volumétrico Eco-regional para la UMAFOR 1005 “Santiago Papasquiaro y Anexos”*. INIFAP, Campo Experimental Valle del Guadiana (cartel). Modelos Vf y Vta de 8 especies.
- Shapefile `UMAFORES_2013` (capa de referencia SEMARNAT/CONAFOR, `Umafores_shape.zip`): 224 UMAFOR de México, simplificadas a tolerancia 0.002° en `forestal-pwa/umafor-geo.js`.
**Carácter:** herramienta independiente de apoyo. **No es software oficial de la SEMARNAT, CONAFOR ni SiMarFor.**

---

## 1. Propósito y alcance

La versión **3.28** integró el módulo **SiBiFor** con el **cálculo del volumen del arbolado
marcado** y lo movió de **Ajustes** a **Guía** (hoy quinta pestaña, después de **Manejo forestal**):

1. **Predio → UMAFOR:** al crear o editar un predio con su límite geográfico (KML/KMZ/SHP/
   GeoJSON, polígono del oficio o vértices pegados), la app identifica a qué **UMAFOR**
   (Unidad de Manejo Forestal) pertenece con la capa `UMAFORES_2013` y guarda en el predio
   `umafor`, `umaforNombre`, `umaforEntidad` y `volModo`.
2. **Predio ↔ modelos:** los modelos SiBiFor de esa UMAFOR quedan vinculados al predio. La
   ficha del predio muestra la UMAFOR, el número de modelos disponibles y el selector de
   modo de cálculo.
3. **Marqueo:** en la pestaña **Marqueo** del rodal se elige **Fórmula + coeficiente
   mórfico** (la fórmula histórica `V = (π/4)·(D/100)²·H·f`) o **Modelos SiBiFor** de la
   UMAFOR. Con SiBiFor, cada árbol usa el modelo de la UMAFOR y la **especie** capturada
   (**Vf** de fuste; si no hay Vf, **Vta** total árbol). Si la especie no tiene modelo
   aplicable, se usa la fórmula con el coeficiente del grupo y se avisa en pantalla.
4. **UMAFOR 1005 incluida:** la app siembra una sola vez (`semilla1005`) los **16 modelos
   Schumacher-Hall** publicados para la **UMAFOR 1005 “Santiago Papasquiaro y Anexos”**
   (8 especies × Vf/Vta) con su fuente, notas y estadísticos de validación.
5. **Trazabilidad:** el modo de cálculo y la UMAFOR se guardan en el predio, se muestran en
   la ficha, en Marqueo y en el informe (`informe.html`); al cambiar de modo se recalculan
   las marcas del predio. El esquema SQL agrega columnas aditivas.

El módulo conserva además su carácter de calculadora y captura editable de parámetros por
UMAFOR para volumen (Schumacher-Hall), ahusamiento-volumen (Fang et al., 2000) e índice de
sitio (GADA Chapman-Richards). Las **6,414 ecuaciones oficiales** del SiBiFor vienen en el
**CD-ROM anexo** al manual y ese anexo no está incluido en el PDF distribuido: la app no
las inventa; solo incluye los 3 ejemplos demostrativos del manual de la UMAFOR 0801 y los
16 modelos publicados para la UMAFOR 1005.

Estados piloto seleccionados: **Chihuahua (`08`), Durango (`10`) y Sinaloa (`25`)**.

---

## 2. Reglas de UMAFOR y estados

- **Catálogo de estados:** los 32 estados con clave de dos dígitos (`SIBIFOR_ESTADOS`).
- **Estados piloto:** `SIBIFOR_PILOTO = ['08', '10', '25']`.
- **Clave de UMAFOR:** exactamente **4 dígitos**; al guardar un parámetro se exige que
  inicie con el código del estado seleccionado (p. ej. `0801` con Durango se rechaza).
- **Catálogo geográfico:** `forestal-pwa/umafor-geo.js` define `window.UMAFOR_GEO` con
  `fuente`, `tol` y `features` (224 polígonos con clave `c`, nombre `n`, entidad `e`,
  bbox `b` y anillos aplanados `r`). Se carga antes de `app.js` y se precachea en `sw.js`.
  - `umaforFeatureByClave(c)` devuelve la UMAFOR y su nombre/entidad.
  - `umaforDetectGeometry(geom)` muestrea centroide y vértices del polígono (predio, oficio
    o primer rodal) y elige la UMAFOR con más coincidencias.
  - `predioUmafor(p)` devuelve la UMAFOR guardada o la detecta al vuelo desde la geometría.
  - En el formulario del predio se muestra la UMAFOR detectada y se puede corregir la clave
    manualmente; el nombre se autocompleta desde la capa.
- **Nombres de UMAFOR:** se autocompletan desde `UMAFORES_2013` (p. ej. `1003` →
  *Silvicultores del Norte de Tamazula*, `1005` → *Santiago Papasquiaro y anexos*); se
  conserva la referencia del manual (`0801` Casas Grandes, `0808` Guadalupe y Calvo).
- **UMAFOR 1005 en predios:** si el predio está dentro de la UMAFOR 1005 y se guarda con
  su límite, el modo por defecto es **Modelos SiBiFor**; en predios fuera de 1005 (sin
  modelos para su UMAFOR) permanece **Fórmula + coeficiente**. El usuario puede cambiar el
  modo en el formulario del predio, en la ficha del predio o en Marqueo.

---

## 3. Acceso e interfaz

### 3.1 Acceso

- **Guía → SiBiFor (único acceso):** la barra principal mantiene seis accesos **Predios,
  Marqueo, Mapa, Biodiversidad, Guía y Ajustes**. **Guía** tiene cinco pestañas: **Guía
  general**, **Manejo forestal**, **Registro de fauna**, **Sanidad forestal** y **SiBiFor**. Al abrir SiBiFor la
  barra marca **Guía** como activa; el botón **+** (FAB) aparece solo para Admin y
  Responsable Técnico.
- **Ajustes:** ya **no** contiene la tarjeta de SiBiFor; conserva categorías de marqueo,
  coeficientes, respaldo y mapas. En Guía general se explica el cálculo de volumen y hay un
  botón para abrir SiBiFor.
- **Roles:**
  - **Admin** y **Responsable Técnico:** consultan, capturan, editan, eliminan, cargan
    ejemplos y usan la calculadora; pueden cambiar el **modo de cálculo de volumen** del
    predio (`vol-modo`).
  - **Auxiliar de campo:** solo consulta, usa la calculadora y ve la tarjeta de cálculo de
    volumen en Marqueo; no ve **Nuevo**, **Editar**, eliminar, carga de ejemplos ni cambio
    de modo; el alta forzada se bloquea con el aviso *“Solo un administrador o responsable
    técnico puede editar los parámetros SiBiFor”*.

### 3.2 Vista SiBiFor

1. Aviso sobre los estados piloto, el CD-ROM no incluido y el carácter demostrativo de los
   ejemplos.
2. Tarjeta informativa **UMAFOR 1005 · modelos regionales incluidos** (16 modelos Vf/Vta,
   fuente INIFAP 2015) y explicación de la vinculación con el predio y Marqueo.
3. Chips de filtro: `Todos`, `Chihuahua`, `Durango`, `Sinaloa` con conteo (semilla inicial:
   19 = 3 ejemplos 0801 + 16 modelos 1005; `Durango 16`).
4. Buscador (UMAFOR, nombre, especie, código `sp`, estado, fuente, tipo de modelo) y botón
   **Nuevo** para editores.
5. Listado de tarjetas (`#sibifor-list`): especie, estado, UMAFOR y nombre, código `sp`,
   tipo de modelo, etiquetas `piloto`, `UMAFOR 1005` (modelos regionales), `ejemplo del
   manual` o `capturado`, grupo de especie, tipo de volumen (`Vf fuste` o `Vta total
   árbol`), resumen de parámetros, estadísticos (`n`, `R²`, `REMC`, `t_ref`), fuente, notas
   y acciones **Calcular**, **Editar** y eliminar.
6. Contador `#sibifor-count` (*X de N*) y tarjeta para recargar ejemplos del manual si
   faltan.
7. Nota al pie con los modelos y la cita del manual.

### 3.3 Formulario de captura / edición

Hoja `form[data-form="sibifor"]` con:

| Campo | Nombre | Reglas |
| --- | --- | --- |
| Tipo de modelo | `sb_tipo` | `volumen`, `ahusamiento` o `sitio` |
| Estado | `sb_estado` | Requerido; catálogo de 32 estados |
| Clave de UMAFOR | `sb_umafor` | Requerida; 4 dígitos; inicia con el código del estado |
| Nombre de UMAFOR | `sb_umafor_nombre` | Se autocompleta desde `UMAFORES_2013` o la referencia del manual; editable |
| Tipo de volumen | `sb_vol_tipo` | Solo volumen: `fuste` (Vf) o `total` (Vta) |
| Código de especie `sp` | `sb_sp` | Opcional (texto; p. ej. `Pd`, `Qs`) |
| Grupo de especie | `sb_grupo` | `pino`, `oconif` u `hojosa` |
| Especie | `sb_especie` | Requerida (p. ej. *Pinus durangensis*) |
| Parámetros | `sb_*` según tipo | Ver secciones 4 y 5 |
| Estadísticos | `sb_n`, `sb_remc`, `sb_r2` | Opcionales; `n ≥ 0`, `REMC ≥ 0`, `0 ≤ R² ≤ 1` |
| Fuente | `sb_fuente` | Texto libre (documento, tabla, página) |
| Notas | `sb_notas` | Texto libre |
| Marcar como ejemplo | `sb_ejemplo` | Casilla; etiqueta `ejemplo del manual` |

Se registran `creado` y `actualizado` (ISO); la edición conserva `id` y el origen
(`umafor1005` se conserva mientras no se marque como ejemplo). La eliminación pide
confirmación.

### 3.4 Calculadora

Cada tarjeta abre una hoja de calculadora con resultados en vivo (`[data-sib-out]`):

- **Volumen (Fuste Vf):** entradas `d` (cm) y `h` (m). Salidas `vrtacc`, `vramascc` (si
  `b0 > 0`), `vtacc` y `vrtasc`.
- **Volumen (Total árbol Vta):** entradas `d` y `h`; muestra `Vta = β0·Dn^β1·H^β2`.
- **Ahusamiento-volumen:** entradas `d`, `h`, `hst` e `hi`. Salidas `di`, `disc = di·g1`,
  `V`, `vi`, `q = hi/h` y tramo (`base`, `medio` o `superior`).
- **Índice de sitio:** entradas `H1`, `t1`, `t_ref` y `t2` (opcional). Salidas `IS`, `H2`
  (si se dio `t2`), `X` y el exponente `b0 + b1/X`.

Validaciones: volumen y ahusamiento `d > 7.5 cm`, `h > 0`; ahusamiento `0 ≤ hst < h` y
`hst ≤ hi ≤ h`; sitio `a > 0`, `b1 ≠ 0`, `H1 > 0`, `t1 > 0`, `t_ref > 0`, `t2 > 0` si se
proporciona, discriminante no negativo.

---

## 4. Modelo de datos

### 4.1 Parámetros SiBiFor

Se guardan en `db.config.sibifor.parametros[]`, con `db.config.sibifor.semilla1005 = true`
para no volver a sembrar los modelos 1005 si el usuario los elimina. Viajan en el respaldo
JSON y en el hash `config` de la sincronización.

```json
{
  "id": "sib-1005-pd-vf",
  "tipo": "volumen",
  "estado": "10",
  "umafor": "1005",
  "umaforNombre": "Santiago Papasquiaro y anexos",
  "sp": "Pd",
  "especie": "Pinus durangensis",
  "grupo": "pino",
  "volTipo": "fuste",
  "params": { "a0": 0.00012, "a1": 2.053, "a2": 0.624, "b0": 0, "g2": 0 },
  "stats": { "n": 0, "remc": 0.112, "r2": 0.97 },
  "tref": 0,
  "fuente": "Quiñonez-Barraza (2015). Sistema Volumétrico Eco-regional para la UMAFOR 1005 “Santiago Papasquiaro y Anexos”. INIFAP ... Cuadro 1 ... Cuadro 2 ...",
  "notas": "Volumen de fuste (Vf) = β0·Dn^β1·H^β2 ...",
  "esEjemplo": false,
  "origen": "umafor1005"
}
```

| Campo | Significado |
| --- | --- |
| `id` | Identificador único (`sib-1005-<sp>-vf` / `-vta` para los modelos 1005) |
| `tipo` | `volumen`, `ahusamiento` o `sitio` |
| `estado` | Clave INEGI de 2 dígitos del estado |
| `umafor` / `umaforNombre` | Clave de 4 dígitos y nombre de la UMAFOR |
| `sp` | Código de especie (`Pd`, `Pa`, `Pl`, `Pt`, `Pen`, `Plu`, `Pay`, `Qs` en 1005) |
| `especie` | Nombre científico |
| `grupo` | Grupo de la app: `pino`, `oconif`, `hojosa` |
| `volTipo` | En volumen: `fuste` (Vf) o `total` (Vta) |
| `params` | Según tipo (ver abajo) |
| `stats` | `{ n, remc, r2 }` |
| `tref` | Edad de referencia (sitio) |
| `fuente`, `notas` | Origen y observaciones |
| `esEjemplo` | `true` si es demostrativo (no se usa automáticamente en Marqueo) |
| `origen` | `umafor1005`, `ejemplo` o `capturado` |
| `creado`, `actualizado` | Fechas ISO |

Parámetros por tipo: `volumen` → `a0, a1, a2, b0, g2`; `ahusamiento` → `a0, a1, a2, b1,
b2, b3, p1, p2, g1, g2`; `sitio` → `a, b0, b1` (+ `tref`).

Al normalizar (`normalizeSibiforParam` / `normalizeSibifor`): se acepta estado por clave o
nombre, se limpian caracteres no numéricos de la UMAFOR, se descartan registros sin estado,
UMAFOR o especie, y si `semilla1005` no está activo se agregan los 16 modelos 1005 que
falten. Si el usuario elimina todos los parámetros, la lista vacía se respeta.

### 4.2 Predio

Campos nuevos en `predios[]` (respaldo, `localStorage`, IndexedDB y snapshot):

| Campo | Tipo | Significado |
| --- | --- | --- |
| `umafor` | texto | Clave de 4 dígitos detectada o capturada |
| `umaforNombre` | texto | Nombre de la UMAFOR |
| `umaforEntidad` | texto | Entidad federativa de la UMAFOR |
| `volModo` | texto | `formula` o `sibifor`; vacío = automático (SiBiFor si la UMAFOR tiene modelos) |

En Supabase (`supabase/schema.sql`, aditivo): `rodal_predios.umafor`,
`rodal_predios.umafor_nombre`, `rodal_predios.vol_modo` y `rodal_marcas.especie`, con
actualización en `public.rodal_sync(...)`.

---

## 5. Fórmulas y selección del modelo

Funciones puras en `forestal-pwa/app.js`: `sibiforCalcVolumen(rec, d, h)`,
`sibiforCalcFang(rec, d, h, hst, hi)`, `sibiforCalcSitio(rec, H1, t1, t2, tref)`,
`calcTreeVol(p, grupo, especie, d, h)`, `sibiforVolumeModelFor(p, grupo, especie)` y
`umaforDetectGeometry(geom)`.

### 5.1 Volumen (Schumacher-Hall)

```
vrtacc  = a0 · d^a1 · h^a2          (fuste con corteza; Vf, m³)
vramascc = b0 · d²                  (ramas con corteza, m³)
vtacc   = vrtacc + vramascc         (total árbol con corteza, m³)
vrtasc  = vrtacc · g2               (fuste sin corteza, m³)
```

`d` en cm, `h` en m; válido para `d > 7.5 cm`. `g2` es opcional. Para los modelos **Vta**
de la UMAFOR 1005 se usan `a0, a1, a2` de la ecuación total del árbol y `b0 = 0`.

### 5.2 Selección en Marqueo

1. `predioVolModo(p)` devuelve `p.volModo` si es `formula` o `sibifor`; si está vacío,
   usa `sibifor` cuando la UMAFOR del predio tiene modelos de volumen (no ejemplos) y
   `formula` en caso contrario.
2. En modo `formula`: `V = (π/4)·(D/100)²·H·f` con el coeficiente mórfico del grupo base.
3. En modo `sibifor`: `sibiforVolumeModelFor(p, grupo, especie)` busca modelos de volumen
   de la UMAFOR del predio (excluye `esEjemplo`), prefiere `Vf` (`volTipo: fuste`) y si no
   hay usa `Vta` (`total`). Coincide la especie por nombre científico (género + epíteto) o
   alias comunes de la UMAFOR 1005 (`pino durangensis`, `pino real`, `encino`, etc.).
   - Si hay especie y coincide más de un modelo del mismo tipo, toma el primero.
   - Si no hay especie (captura por grupo), solo aplica si hay un único modelo de volumen
     para ese grupo en la UMAFOR.
   - Si no hay modelo o el modelo falla (`d ≤ 7.5 cm`, `h ≤ 0`), usa fórmula + coeficiente
     y devuelve `reason: 'sin-modelo'` (la interfaz muestra el respaldo).
4. Al capturar un árbol (`altura`), la **vista previa** de las alturas y el `vol` guardado
   usan `calcTreeVol`; el aviso indica `· SiBiFor <sp>` cuando aplicó un modelo.
5. La **matriz de libreta** (`resumenRowVol(f, coef, p)`), las exportaciones CSV y el
   informe usan el mismo criterio. Al cambiar `volModo` se ejecuta
   `recalcPredioVolumes(p, true)` para recalcular las marcas existentes; al editar/eliminar
   parámetros SiBiFor se recalcula solo a predios cuyo modo efectivo es SiBiFor.

### 5.3 UMAFOR 1005 · modelos publicados (Quiñonez-Barraza, 2015)

`V = β0 · Dn^β1 · H^β2` (Dn en cm, H en m; volumen en m³). **Vf** = volumen de fuste,
**Vta** = volumen total árbol.

| sp | Especie | Grupo | Vf β0 | Vf β1 | Vf β2 | Vta β0 | Vta β1 | Vta β2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Pd | *Pinus durangensis* | pino | 0.00012 | 2.053 | 0.624 | 0.00011 | 2.098 | 0.663 |
| Pa | *Pinus arizonica* | pino | 0.00016 | 2.031 | 0.558 | 0.00014 | 2.105 | 0.565 |
| Pl | *Pinus leiophylla* | pino | 0.00015 | 1.843 | 0.777 | 0.00014 | 1.936 | 0.753 |
| Pt | *Pinus teocote* | pino | 0.00013 | 1.819 | 0.871 | 0.00012 | 1.910 | 0.852 |
| Pen | *Pinus engelmannii* | pino | 0.00011 | 2.036 | 0.679 | 0.00009 | 2.179 | 0.615 |
| Plu | *Pinus lumholtzii* | pino | 0.00006 | 1.697 | 1.296 | 0.00006 | 1.776 | 1.236 |
| Pay | *Pinus ayacahuite* | pino | 0.00014 | 1.815 | 0.803 | 0.00013 | 1.873 | 0.826 |
| Qs | *Quercus sideroxila* | hojosa | 0.00005 | 2.062 | 0.804 | 0.00004 | 2.302 | 0.632 |

Estadísticos de validación del cartel (Cuadro 2): Vf R²a 0.879–0.990 y RCME 0.062–0.158
m³; Vta R²a 0.798–0.979 y RCME 0.092–0.361 m³ (guardados en `stats.r2` y `stats.remc`).
Comprobación numérica (d=30 cm, h=20 m): *P. durangensis* Vf = **0.8386 m³**, Vta =
**1.0069 m³**; *Q. sideroxila* Vf = **0.6178 m³**. Con la fórmula (pino f=0.50) son
0.7069 y 1.9880 m³ para d=45, h=25, frente a Vf *P. durangensis* = **2.2159 m³**.

### 5.4 Ahusamiento-volumen (Fang et al., 2000)

Con `k = π / 40000`, `q = hi / h`, tramos no traslapados (`I1 = 1` si `p1 ≤ q < p2`;
`I2 = 1` si `q ≥ p2`; `q = p2` pertenece al tramo superior):

- `β = b1^(1−I1−I2) · b2^I1 · b3^I2`
- `r0 = (1 − hst/h)^(k/b1)`, `r1 = (1 − p1)^(k/b1)`, `r2 = (1 − p2)^(k/b2)`
- `α1 = (1 − p1)^((b2−b1)·k/(b1·b2))`, `α2 = (1 − p2)^((b3−b2)·k/(b2·b3))`
- `den = b1·(r0 − r1) + b2·(r1 − α1·r2) + b3·α1·r2`
- `c1 = sqrt(a0 · d^a1 · h^(a2 − k/b1) / den)`
- `di = c1 · sqrt( h^((k−b1)/b1) · (1−q)^((k−β)/β) · α1^(I1+I2) · α2^I2 )`
- `disc = di · g1`; `V = a0 · d^a1 · h^a2`
- `vi = c1² · h^(k/b1) · [ b1·r0 + (I1+I2)·(b2−b1)·r1 + I2·(b3−b2)·α1·r2 − β·(1−q)^(k/β)·α1^(I1+I2)·α2^I2 ]`

### 5.5 Índice de sitio (GADA · Chapman-Richards)

Con `f(t) = 1 − e^(−a·t)`:

```
L0   = ln(f(t1))
A    = ln(H1) − b0 · L0
X    = 0.5 · (A + sqrt(A² − 4·b1·L0))
IS   = H1 · [ f(t_ref) / f(t1) ]^(b0 + b1/X)
H2   = H1 · [ f(t2) / f(t1) ]^(b0 + b1/X)      (si se captura t2)
```

---

## 6. Ejemplos del manual y verificación numérica

Semilla `sibiforEjemplos()` (3 registros de la UMAFOR **0801 Casas Grandes, Chihuahua**,
`esEjemplo: true`, `origen: 'ejemplo'`):

| Ejemplo | Especie / tipo | Parámetros |
| --- | --- | --- |
| `sib-ej-0801-arizonica-vol` | *Pinus arizonica* · volumen | `a0=0.000055`, `a1=1.956748`, `a2=0.945138`, `b0=0.000068`, `g2=0.796097` |
| `sib-ej-0801-durangensis-vol` | *Pinus durangensis* · volumen | `a0=0.000044`, `a1=2.052745`, `a2=0.897032`, `b0=0.000078`, `g2=0` |
| `sib-ej-0801-durangensis-ahus` | *Pinus durangensis* · ahusamiento | `a0=0.000044`, `a1=2.052745`, `a2=0.897032`, `b1=0.000008`, `b2=0.000037`, `b3=0.000029`, `p1=0.045209`, `p2=0.639983`, `g1=0.883794`, `g2=0.796097` |

Resultados verificados con la app y con script independiente (tolerancia ±0.001 m³ / ±0.01
cm o m):

| Caso | Entradas | Resultado |
| --- | --- | --- |
| Volumen *P. arizonica* | `d = 45.5 cm`, `h = 27.3 m` | `vrtacc = 2.198`, `vramascc = 0.141`, `vtacc = 2.339`, `vrtasc = 1.750 m³` |
| Ahusamiento *P. durangensis* | `d = 46 cm`, `h = 19.2 m`, `hst = 0.05 m`, `hi = 16 m` | `di = 14.01 cm`, `disc = 12.38 cm`, `V = 1.614 m³`, `vi = 1.596 m³`, `q = 0.833` |
| Sitio · caso a | `a=0.054606`, `b0=−1.04135`, `b1=11.93028`; `H1=19`, `t1=32`, `t2=70`, `t_ref=40` | `H2(70) = 28.78 m` |
| Sitio · caso b | `H1=16`, `t1=21`, `t_ref=40` | `IS = 28.86 m` |
| Sitio · caso c | `H1=25`, `t1=40`, `t2=60`, `t_ref=40` | `IS = 25.00 m`, `H2(60) = 30.28 m` |
| UMAFOR 1005 *P. durangensis* Vf | `d = 30 cm`, `h = 20 m` | `0.8386 m³` |
| UMAFOR 1005 *P. durangensis* Vta | `d = 30 cm`, `h = 20 m` | `1.0069 m³` |
| UMAFOR 1005 *P. durangensis* Vf | `d = 45 cm`, `h = 25 m` | `2.2159 m³` (fórmula pino: 1.9880) |
| UMAFOR 1005 *Q. sideroxila* Vf | `d = 30 cm`, `h = 20 m` | `0.6178 m³` (fórmula hojosa: 0.5938) |

Erratas del manual documentadas: el ejemplo de ahusamiento imprime `b1 = 0.0000088` pero
usa `b1 = 0.000008`; el caso c de sitio imprime `H2 = 17.4 m` cuando la fórmula GADA da
`30.28 m` (mismo exponente que `IS = 25.00 m`). Se conserva el cálculo de la fórmula y la
nota en los registros.

---

## 7. Fuente, cita y límites

**Citas sugeridas:**

> Vargas-Larreta, B., López-Sánchez, C. A., Corral-Rivas, J. J., López-Martínez, J. O.,
> Aguirre-Calderón, C. G., & Álvarez-González, J. G. (2018). *SiBiFor: Sistema Biométrico
> para la Planeación del Manejo Forestal Sostenible de los Bosques de México*.
> CONAFOR–CONACYT. 100 pp.

> Quiñonez-Barraza, G. (2015). *Sistema Volumétrico Eco-regional para la UMAFOR 1005
> “Santiago Papasquiaro y Anexos”*. INIFAP, Campo Experimental Valle del Guadiana (cartel).

- El manual SiBiFor permite la reproducción con fines educativos y sin lucro otorgando el
  crédito correspondiente. Las **6,414 ecuaciones oficiales** por UMAFOR y especie están
  en el **CD-ROM anexo**, no distribuido con el PDF; la app no las incluye.
- Los **16 modelos de la UMAFOR 1005** provienen del cartel de INIFAP (2015) con
  coeficientes Vf y Vta para 8 especies; son modelos regionales publicados para esa UMAFOR
  y quedan etiquetados, editables y verificables. En límites dudosos o para otras UMAFOR,
  captura y valida las tablas oficiales que tengas.
- La capa `umafor-geo.js` deriva de `UMAFORES_2013` (224 polígonos simplificados a 0.002°
  para uso offline). Es una referencia para vincular el predio; verifica la UMAFOR en
  límites dudosos o cuando la capa no cubra el polígono.
- Sinaloa no aparece en el manual; sus campos existen para capturar tablas oficiales.
- Los resultados son de apoyo técnico: el responsable debe cotejar parámetros, unidades y
  estadísticos contra la tabla oficial vigente antes de usarlos en el programa de manejo o
  en el marqueo.

---

## 8. Pruebas realizadas (v3.28–v3.29)

`umafor-sibifor-test.mjs` (Edge/Playwright, 390 × 844) comprueba:

1. `umafor-geo.js` carga 224 UMAFOR; `umaforDetectGeometry` identifica 1005 y 0802;
   `sibiforModelsForUMAFOR('1005')` devuelve 16 modelos (8 Vf + 8 Vta) y los predios demo
   fuera de 1005 permanecen en fórmula.
2. Alta de predio desde el formulario con vértices dentro de 1005: detecta y guarda
   `umafor=1005`, nombre, entidad y `volModo=sibifor`; la ficha muestra 16 modelos.
3. Marqueo con autorización de *Pinus durangensis* y *Quercus sideroxila*: tarjeta de
   cálculo con UMAFOR 1005; vista previa 45/25 = 2.216 m³; marca Vf 2.216 m³ (toast
   `SiBiFor Pd`); *Quercus* 30/20 = 0.618 m³ (total 2.834 m³).
4. *Pinus spp.* sin coincidencia usa fórmula (1.988 m³) con `reason: sin-modelo`.
5. Matriz de libreta en modo resumen calcula 2.216 m³ con el modelo por especie.
6. Cambio a **Fórmula + coeficiente** recalcula las marcas (1.988 y 0.594, total 2.582) y
   regreso a **Modelos SiBiFor** restaura 2.216/0.618 (total 2.834).
7. `informe.html` incluye UMAFOR 1005, método SiBiFor y 2.834 m³; sin errores JS.
8. Móvil sin desbordes horizontales; rol **Auxiliar de campo** ve la tarjeta pero los
   botones de modo están deshabilitados.

`sibifor-test.mjs` (actualizado): fórmulas puras contra los ejemplos del manual; SiBiFor
en **Guía** (19 tarjetas = 3 ejemplos + 16 modelos 1005; chips Todos 19, Chihuahua 3,
Durango 16, Sinaloa 0; 16 etiquetas UMAFOR 1005); buscador, calculadoras de volumen (2.1981
/ 0.1408 / 2.3389 / 1.7499), ahusamiento (di 14.01, disc 12.38, V 1.614, vi 1.596, q
0.833) y sitio (28.86 / 25.00 / 30.28); alta en Durango con UMAFOR 1003 y nombre
autocompletado *Silvicultores del Norte de Tamazula*; alta de sitio en Sinaloa; recarga y
persistencia (21 parámetros); edición sin duplicar; eliminación; recarga de ejemplo; que
**Ajustes ya no contiene SiBiFor**; lectura y cálculo para rol Auxiliar de campo; sin
desbordes ni errores JS.

Regresiones en verde: suite completa de 27 pruebas Playwright (Guía, Marqueo, nueva
funcionalidad, biodiversidad, NOM, mapas, QR, anualidades, resúmenes, roles, informes y
descargas) y validación de `supabase/schema.sql` en PGlite (columnas `umafor`,
`umafor_nombre`, `vol_modo` en `rodal_predios` y `especie` en `rodal_marcas`).

---

## 9. Uso paso a paso

1. **Crear o editar el predio** en **Predios → Agregar predio** (o editar uno existente) e
   importar/pegar su límite. En la sección **UMAFOR y cálculo de volumen** revisa la UMAFOR
   detectada (p. ej. `1005 · Santiago Papasquiaro y anexos (Durango)`), corrige la clave si
   hace falta y elige **Fórmula + coeficiente** o **Modelos SiBiFor**; guarda el predio.
2. **Revisar la ficha del predio:** la tarjeta **UMAFOR y modelos de volumen** muestra la
   UMAFOR, los modelos de la UMAFOR y permite cambiar el modo o abrir SiBiFor.
3. **Abrir SiBiFor:** **Guía → SiBiFor**. Filtra por Chihuahua, Durango o Sinaloa (o busca
   `1005`); usa **Calcular** en una tarjeta para probar Vf/Vta o la calculadora de Fang y
   sitio. Para capturar un modelo propio: **+** → tipo, estado, UMAFOR (nombre se
   autocompleta), especie, parámetros, fuente y notas → **Guardar parámetro**.
4. **Marcar árboles:** **Marqueo → elegir predio → rodal**. En la tarjeta **Cálculo de
   volumen** verifica la UMAFOR y el modelo para la especie seleccionada; alterna
   **Fórmula + coeficiente** / **Modelos SiBiFor** si eres Admin o Responsable Técnico.
   Captura especie, diámetro y altura: la vista previa y el volumen guardado usan el modo
   elegido; si una especie no tiene modelo se avisa y se aplica la fórmula.
5. **Resumen de libreta, CSV e informe:** usan el mismo modo; el informe muestra UMAFOR,
   método de cálculo y los volúmenes resultantes.
6. **Roles:** Auxiliar de campo puede consultar SiBiFor, calcular y ver el modo del predio,
   pero no editar parámetros ni cambiar el cálculo.
