# Módulo SiBiFor · parámetros biométricos por UMAFOR

**Fecha de incorporación:** 26 de diciembre de 2026  
**Estado:** implementado en la versión **3.14**, reubicado en **Ajustes** en la versión **3.15** y vigente en la versión **3.27** de `forestal-pwa` (caché `rodal-v75`)  
**Fuente técnica:** *SiBiFor: Sistema Biométrico para la Planeación del Manejo Forestal Sostenible de los Bosques de México* (Vargas-Larreta et al., 2018; CONAFOR–CONACYT; 100 páginas)  
**Carácter:** herramienta independiente de apoyo. **No es software oficial de la SEMARNAT, CONAFOR ni SiMarFor.**

---

## 1. Propósito y alcance

La versión 3.14 agregó en la app una **quinta pestaña**, **SiBiFor**, para capturar,
revisar y aplicar a modo de calculadora los **parámetros biométricos por UMAFOR y
especie** (volumen, ahusamiento-volumen e índice de sitio). Desde la versión **3.15**,
**SiBiFor** ya no ocupa la barra principal: desde la v3.25 la barra tiene seis accesos y **Biodiversidad** es la cuarta pestaña
y SiBiFor se abre **únicamente desde Ajustes** (tarjeta **SiBiFor · parámetros por
UMAFOR**), con la barra marcando **Ajustes** y un botón volver en la barra superior. El
módulo trabaja con
captura manual y editable: no incluye ni asume parámetros oficiales, porque las
**6,414 ecuaciones oficiales** del SiBiFor vienen en el **CD-ROM anexo** al manual y
ese anexo no está incluido en el PDF distribuido.

Estados piloto seleccionados: **Chihuahua (`08`), Durango (`10`) y Sinaloa (`25`)**.
El módulo permite capturar parámetros de cualquier estado de la República; los tres
pilotos aparecen como chips de filtro y con la etiqueta `piloto` en las tarjetas.

> Los registros marcados **“ejemplo del manual”** son demostrativos y solo sirven para
> validar fórmulas y el flujo de captura. **No sustituyen los parámetros oficiales.**
> La interfaz muestra la advertencia *“Las ecuaciones oficiales por UMAFOR y especie
> (6,414 modelos) vienen en el CD-ROM anexo al manual CONAFOR (2018), que no está
> incluido en el PDF: captura y valida aquí las tablas oficiales que tengas.”*

---

## 2. Reglas de UMAFOR y estados

- **Catálogo de estados:** los 32 estados con clave de dos dígitos (`SIBIFOR_ESTADOS`).
- **Estados piloto:** `SIBIFOR_PILOTO = ['08', '10', '25']` → Chihuahua, Durango y Sinaloa.
  Se muestran como chips de filtro en la vista SiBiFor y con acento `(piloto)` en el
  selector de estados.
- **Clave de UMAFOR:** exactamente **4 dígitos**. Debe iniciar con el código del estado
  seleccionado. Al guardar se rechaza, por ejemplo, `0801` con estado Durango:
  *“La UMAFOR 0801 no corresponde a Durango: debe iniciar con 10”*.
- **Nombre de UMAFOR (opcional):** solo se autocompleta para los códigos de referencia
  documentados (`SIBIFOR_UMAFOR_REF`):
  - `0801` → **Casas Grandes** (Chihuahua)
  - `0808` → **Guadalupe y Calvo** (Chihuahua)
- **No se inventan nombres** para UMAFOR de Durango o Sinaloa: el nombre queda vacío y
  se captura manualmente si se conoce. Si el usuario escribe un nombre a mano, el
  autocompletado no lo sobrescribe.

> El manual SiBiFor (2018) no contiene parámetros ni listado de **Sinaloa**; los campos
> de Sinaloa y Durango existen para que el usuario capture las tablas oficiales que le
> entregue CONAFOR o su prestador de servicios técnicos.

---

## 3. Acceso e interfaz

### 3.1 Acceso

- **Ajustes (único acceso):** tarjeta **SiBiFor · parámetros por UMAFOR** con el resumen
  de cuántos parámetros hay y cuántos de los estados piloto, y botón (`nav-sibifor`) para
  abrir el módulo. La barra inferior queda con **Predios, Marqueo, Mapa, Biodiversidad,
  Guía y Ajustes** (seis accesos desde la v3.25); al estar en SiBiFor, la pestaña **Ajustes** se marca como activa y la barra
  superior muestra el botón volver a Ajustes (`nav-ajustes`).
- **Roles:**
  - **Admin** y **Responsable Técnico:** consultan, capturan, editan, eliminan, cargan
    ejemplos y usan la calculadora.
  - **Auxiliar de campo:** solo consulta y usa la calculadora; no ve **Nuevo**, **Editar**,
    eliminar ni la carga de ejemplos, y el alta forzada se bloquea con el aviso
    *“Solo un administrador o responsable técnico puede editar los parámetros SiBiFor”*.

### 3.2 Vista SiBiFor

1. **Aviso informativo** sobre los estados piloto, el CD-ROM no incluido y el carácter
   demostrativo de los ejemplos.
2. **Chips de filtro:** `Todos`, `Chihuahua`, `Durango`, `Sinaloa`, cada uno con su
   conteo de parámetros.
3. **Buscador** (UMAFOR, nombre, especie, código `sp`, estado, fuente, tipo de modelo)
   y botón **Nuevo** para editores.
4. **Listado de tarjetas** (`#sibifor-list`): especie, estado, UMAFOR y nombre, código
   `sp`, tipo de modelo (Volumen / Ahusamiento-volumen / Índice de sitio), etiquetas
   `piloto`, `ejemplo del manual` o `capturado`, grupo de especie, resumen de
   parámetros, estadísticos (`n`, `R²`, `REMC`, `t_ref`), fuente, notas y acciones
   **Calcular**, **Editar** y eliminar.
5. **Contador** `#sibifor-count` (*X de N*).
6. Si faltan ejemplos del manual, tarjeta para **Cargar ejemplos del manual (0801
   Chihuahua)**; si el usuario eliminó todos los parámetros, la tarjeta ofrece
   **Capturar parámetro**.
7. Nota al pie con los modelos y la cita del manual.

### 3.3 Formulario de captura / edición

Hoja `form[data-form="sibifor"]` con:

| Campo | Nombre | Reglas |
| --- | --- | --- |
| Tipo de modelo | `sb_tipo` | `volumen`, `ahusamiento` o `sitio` (muestra solo el grupo de parámetros del tipo) |
| Estado | `sb_estado` | Requerido; catálogo de 32 estados |
| Clave de UMAFOR | `sb_umafor` | Requerida; 4 dígitos; inicia con el código del estado |
| Nombre de UMAFOR | `sb_umafor_nombre` | Opcional; autocompleta `0801` y `0808` |
| Código de especie `sp` | `sb_sp` | Opcional (texto) |
| Grupo de especie | `sb_grupo` | `pino`, `oconif` u `hojosa` (catálogo de Ajustes) |
| Especie | `sb_especie` | Requerida (p. ej. *Pinus durangensis*) |
| Parámetros | `sb_*` según tipo | Ver secciones 4 y 5 |
| Estadísticos | `sb_n`, `sb_remc`, `sb_r2` | Opcionales; `n ≥ 0`, `REMC ≥ 0`, `0 ≤ R² ≤ 1` |
| Fuente | `sb_fuente` | Texto libre (documento, tabla, página) |
| Notas | `sb_notas` | Texto libre |
| Marcar como ejemplo | `sb_ejemplo` | Casilla; etiqueta `ejemplo del manual` |

Al guardar se registran `creado` y `actualizado` (ISO). La edición conserva el `id` y no
duplica el registro; la eliminación pide confirmación indicando tipo y especie.

### 3.4 Calculadora

Cada tarjeta abre una hoja de calculadora con resultados en vivo (`[data-sib-out]`):

- **Volumen:** entradas `d` (cm) y `h` (m). Salidas `vrtacc`, `vramascc`, `vtacc` y
  `vrtasc` (m³).
- **Ahusamiento-volumen:** entradas `d`, `h`, `hst` (altura del tocón) e `hi` (altura de
  interés). Salidas `di` (cm), `disc = di·g1` (cm), `V` (m³), `vi` (m³), `q = hi/h` y
  tramo (`base`, `medio` o `superior`).
- **Índice de sitio:** entradas `H1` (m), `t1` (años), `t_ref` (años) y `t2` (opcional).
  Salidas `IS` (m), `H2` (m, si se dio `t2`), `X` y el exponente `b0 + b1/X`.

Validaciones de la calculadora:

- Volumen y ahusamiento: `d > 7.5 cm` (límite del manual), `h > 0`.
- Ahusamiento: `0 ≤ hst < h` y `hst ≤ hi ≤ h`.
- Sitio: `a > 0`, `b1 ≠ 0`, `H1 > 0`, `t1 > 0`, `t_ref > 0`, `t2 > 0` si se proporciona;
  discriminante no negativo.

---

## 4. Modelo de datos

Los parámetros se guardan en la configuración local del estado:
`db.config.sibifor.parametros[]`, dentro de `rodal.marqueo.v1` (formato interno v5) y se
incluyen en el respaldo JSON. En la nube, `config` viaja como hash único dentro del
snapshot, por lo que la sincronización existente los conserva sin cambios de esquema.

```json
{
  "id": "sib-ej-0801-arizonica-vol",
  "tipo": "volumen",
  "estado": "08",
  "umafor": "0801",
  "umaforNombre": "Casas Grandes",
  "sp": "3",
  "especie": "Pinus arizonica",
  "grupo": "pino",
  "params": { "a0": 0.000055, "a1": 1.956748, "a2": 0.945138, "b0": 0.000068, "g2": 0.796097 },
  "stats": { "n": 151, "remc": 0.119, "r2": 0.98 },
  "tref": 0,
  "fuente": "Manual SiBiFor 2018, Cuadro 3 (p. 28) y ejemplo (p. 29)",
  "notas": "Ejemplo del manual. g2 (δ1) = 0.796097.",
  "esEjemplo": true,
  "creado": "2026-12-26T00:00:00.000Z",
  "actualizado": "2026-12-26T00:00:00.000Z"
}
```

| Campo | Tipo | Significado |
| --- | --- | --- |
| `id` | texto | Identificador único |
| `tipo` | texto | `volumen`, `ahusamiento` o `sitio` |
| `estado` | texto | Clave INEGI de 2 dígitos del estado |
| `umafor` | texto | Clave de 4 dígitos de la UMAFOR |
| `umaforNombre` | texto | Nombre opcional de la UMAFOR |
| `sp` | texto | Código de especie del manual (opcional) |
| `especie` | texto | Nombre científico de la especie |
| `grupo` | texto | Grupo de la app: `pino`, `oconif`, `hojosa` |
| `params` | objeto | Parámetros del modelo según `tipo` (ver tabla siguiente) |
| `stats` | objeto | `{ n, remc, r2 }` estadísticos de ajuste opcionales |
| `tref` | número | Edad de referencia en años del índice de sitio (0 si no aplica) |
| `fuente` | texto | Documento, tabla o página de origen |
| `notas` | texto | Observaciones, erratas, unidades |
| `esEjemplo` | booleano | `true` si es demostrativo y no oficial |
| `creado`, `actualizado` | fecha ISO | Trazabilidad de captura |

Parámetros por tipo:

| Tipo | Parámetros |
| --- | --- |
| `volumen` | `a0`, `a1`, `a2`, `b0`, `g2` |
| `ahusamiento` | `a0`, `a1`, `a2`, `b1`, `b2`, `b3`, `p1`, `p2`, `g1`, `g2` |
| `sitio` | `a`, `b0`, `b1` (+ `tref` en el registro) |

Al normalizar (`normalizeSibiforParam` / `normalizeSibifor`): se acepta el estado por
clave o por nombre, se limpian caracteres no numéricos de la UMAFOR, se descartan
registros sin estado, UMAFOR o especie, y si `config.sibifor` no existe se siembran los
tres ejemplos del manual; si el usuario borra todos los parámetros (`parametros: []`),
la lista vacía se respeta.

### 4.1 Validación al guardar (captura y edición)

| Tipo | Regla de parámetros |
| --- | --- |
| `volumen` | `a0 > 0`, `a1 > 0`, `a2 > 0`, `b0 ≥ 0`, `g2 ≥ 0` |
| `ahusamiento` | `a0, a1, a2 > 0`; `b1, b2, b3 > 0`; `g1, g2 > 0`; `0 < p1 < p2 < 1` |
| `sitio` | `a > 0`, `b1 ≠ 0`, `t_ref > 0` (el parámetro `b0` puede ser negativo) |

Además: `R²` entre 0 y 1, `REMC ≥ 0`, `n` entero no negativo.

---

## 5. Fórmulas implementadas

Funciones puras en `forestal-pwa/app.js`:
`sibiforCalcVolumen(rec, d, h)`, `sibiforCalcFang(rec, d, h, hst, hi)` y
`sibiforCalcSitio(rec, H1, t1, t2, tref)`. Todas devuelven `{ ok: true, ... }` o
`{ ok: false, error }`.

### 5.1 Volumen (Schumacher-Hall)

```
vrtacc  = a0 · d^a1 · h^a2          (volumen de fuste con corteza, m³)
vramascc = b0 · d²                  (volumen de ramas con corteza, m³)
vtacc   = vrtacc + vramascc         (volumen total del árbol con corteza, m³)
vrtasc  = vrtacc · g2               (volumen de fuste sin corteza, m³)
```

- `d` en cm, `h` en m; válido para `d > 7.5 cm`.
- `g2` (δ1) es opcional: si es 0 o no se capturó, `vrtasc` se informa como
  *“Sin g2 capturado”*.

### 5.2 Ahusamiento-volumen (Fang et al., 2000)

Con `k = π / 40000`, `q = hi / h`:

- **Tramos no traslapados:** `I1 = 1` si `p1 ≤ q < p2`; `I2 = 1` si `q ≥ p2`; el punto
  de unión `q = p2` pertenece al **tramo superior**.
- `β = b1^(1−I1−I2) · b2^I1 · b3^I2`
- `r0 = (1 − hst/h)^(k/b1)`, `r1 = (1 − p1)^(k/b1)`, `r2 = (1 − p2)^(k/b2)`
- `α1 = (1 − p1)^((b2−b1)·k/(b1·b2))`, `α2 = (1 − p2)^((b3−b2)·k/(b2·b3))`
- `den = b1·(r0 − r1) + b2·(r1 − α1·r2) + b3·α1·r2`
- `c1 = sqrt(a0 · d^a1 · h^(a2 − k/b1) / den)`
- `di = c1 · sqrt( h^((k−b1)/b1) · (1−q)^((k−β)/β) · α1^(I1+I2) · α2^I2 )`
  (diámetro sin corteza a la altura `hi`, en **cm**)
- `disc = di · g1` (diámetro con corteza, en cm)
- `V = a0 · d^a1 · h^a2` (volumen total del fuste, m³)
- `vi = c1² · h^(k/b1) · [ b1·r0 + (I1+I2)·(b2−b1)·r1 + I2·(b3−b2)·α1·r2 − β·(1−q)^(k/β)·α1^(I1+I2)·α2^I2 ]`
  (volumen hasta la altura `hi`, m³)

La compatibilidad del sistema exige `a0, a1, a2, b1, b2, b3, g1, g2 > 0` y
`0 < p1 < p2 < 1`.

### 5.3 Índice de sitio (GADA · Chapman-Richards)

Con `f(t) = 1 − e^(−a·t)`:

```
L0   = ln(f(t1))
A    = ln(H1) − b0 · L0
X    = 0.5 · (A + sqrt(A² − 4·b1·L0))
IS   = H1 · [ f(t_ref) / f(t1) ]^(b0 + b1/X)
H2   = H1 · [ f(t2) / f(t1) ]^(b0 + b1/X)      (si se captura t2)
```

`IS` y `H2` en metros; `t1`, `t_ref` y `t2` en años.

---

## 6. Ejemplos del manual y verificación numérica

Semilla `sibiforEjemplos()` (3 registros de la UMAFOR **0801 Casas Grandes,
Chihuahua**, etiquetados `esEjemplo: true`):

| Ejemplo | Especie / tipo | Parámetros |
| --- | --- | --- |
| `sib-ej-0801-arizonica-vol` | *Pinus arizonica* · volumen | `a0=0.000055`, `a1=1.956748`, `a2=0.945138`, `b0=0.000068`, `g2=0.796097` |
| `sib-ej-0801-durangensis-vol` | *Pinus durangensis* · volumen | `a0=0.000044`, `a1=2.052745`, `a2=0.897032`, `b0=0.000078`, `g2=0` |
| `sib-ej-0801-durangensis-ahus` | *Pinus durangensis* · ahusamiento | `a0=0.000044`, `a1=2.052745`, `a2=0.897032`, `b1=0.000008`, `b2=0.000037`, `b3=0.000029`, `p1=0.045209`, `p2=0.639983`, `g1=0.883794`, `g2=0.796097` |

Resultados verificados con la app y con un script independiente de Node (tolerancia
±0.001 m³ / ±0.01 cm o m):

| Caso | Entradas | Resultado |
| --- | --- | --- |
| Volumen *P. arizonica* | `d = 45.5 cm`, `h = 27.3 m` | `vrtacc = 2.198`, `vramascc = 0.141`, `vtacc = 2.339`, `vrtasc = 1.750 m³` |
| Ahusamiento *P. durangensis* | `d = 46 cm`, `h = 19.2 m`, `hst = 0.05 m`, `hi = 16 m` | `di = 14.01 cm`, `disc = 12.38 cm`, `V = 1.614 m³`, `vi = 1.596 m³`, `q = 0.833` |
| Sitio · caso a | `a=0.054606`, `b0=−1.04135`, `b1=11.93028`; `H1=19`, `t1=32`, `t2=70`, `t_ref=40` | `H2(70) = 28.78 m` |
| Sitio · caso b | `H1=16`, `t1=21`, `t_ref=40` | `IS = 28.86 m` |
| Sitio · caso c | `H1=25`, `t1=40`, `t2=60`, `t_ref=40` | `IS = 25.00 m`, `H2(60) = 30.28 m` |

### 6.1 Errata del manual

- En el ejemplo de ahusamiento (p. 39), el texto de “Datos” imprime
  `b1 = 0.0000088`, pero el ejemplo resuelto usa `b1 = 0.000008`. La app adopta
  `0.000008`, que reproduce `di = 14.01 cm` y `vi = 1.596 m³`; la diferencia queda
  anotada en las notas del registro.
- En el caso c del índice de sitio, el manual imprime `H2 = 17.4 m`; con la fórmula GADA
  del propio manual se obtiene `H2(60) = 30.28 m` (mismo exponente que da `IS = 25.00 m`
  a `t_ref = 40`). Se documenta la discrepancia y se conserva el cálculo de la fórmula.

---

## 7. Fuente, cita y límites

**Cita sugerida:**

> Vargas-Larreta, B., López-Sánchez, C. A., Corral-Rivas, J. J., López-Martínez, J. O.,
> Aguirre-Calderón, C. G., & Álvarez-González, J. G. (2018). *SiBiFor: Sistema
> Biométrico para la Planeación del Manejo Forestal Sostenible de los Bosques de
> México*. CONAFOR–CONACYT. 100 pp.

- El manual permite la reproducción con fines educativos y sin lucro otorgando el
  crédito correspondiente.
- El PDF del manual (100 páginas) no contiene adjuntos embebidos; las **6,414 ecuaciones
  oficiales** por UMAFOR y especie están en el **CD-ROM anexo**, que no se distribuyó con
  el PDF. Por eso la app **no incluye parámetros oficiales** y trabaja con captura
  manual y ejemplos etiquetados.
- **Sinaloa no aparece en el manual**. Los campos de Sinaloa existen para capturar las
  tablas oficiales que el usuario obtenga por otra vía.
- Los nombres de UMAFOR solo se autocompletan para `0801` (Casas Grandes) y `0808`
  (Guadalupe y Calvo), documentados en el manual; para el resto se capturan a mano.
- Los resultados son de apoyo técnico: el responsable debe cotejar parámetros, unidades
  y estadísticos contra la tabla oficial vigente antes de usarlos en el programa de
  manejo o en el marqueo.

---

## 8. Pruebas realizadas en la versión 3.14 y actualización 3.15

Prueba Playwright `sibifor-test.mjs` (Edge en modo headless, vista 412×915), actualizada
y ejecutada en verde en las versiones 3.15, 3.16, 3.17, 3.18, 3.19, 3.20, 3.21, 3.22, 3.23, 3.24, 3.25, 3.26 y 3.27:

1. Fórmulas puras contra los ejemplos del manual (volumen, Fang y sitio en los cinco
   casos de la sección 6) y validaciones (`d = 7.5`, `0 < p1 < p2 < 1`, `t_ref`).
2. SiBiFor abierto desde **Ajustes**: 3 ejemplos semilla con etiquetas `piloto` y
   `ejemplo del manual`, advertencia del CD-ROM, conteos de chips (`Todos 3`,
   `Chihuahua 3`, `Durango 0`, `Sinaloa 0`), barra marcando **Ajustes**, botón volver y
   barra principal sin SiBiFor (`Predios, Marqueo, Mapa, Biodiversidad, Guía, Ajustes`, seis accesos).
3. Filtros por estado, restauración con **Todos** y búsqueda por especie.
4. Calculadora de volumen en la UI: `2.1981 / 0.1408 / 2.3389 / 1.7499 m³` y bloqueo de
   `d = 7 cm`.
5. Calculadora de ahusamiento en la UI: `di = 14.01 cm`, `disc = 12.38 cm`, `V = 1.614`,
   `vi = 1.596`, `q = 0.833`, y bloqueo de `hi > h`.
6. Alta en Durango: rechazo de UMAFOR `0801` por prefijo, nombre vacío para UMAFOR
   `1003` (no inventa nombre), validación de parámetros, `R²` en [0, 1], guardado y
   persistencia en `localStorage`.
7. Alta de índice de sitio en Sinaloa: validación de `b1 ≠ 0`, guardado de `b0` negativo
   y `t_ref`, actualización de conteos en los chips (`Sinaloa 1`, `Durango 1`).
8. Calculadora de sitio: `IS = 28.86 m` y `H2 = 28.78–30.28 m` en los casos b y c.
9. Persistencia de los 5 registros tras recargar; edición sin duplicar; eliminación con
   confirmación y recarga de ejemplos sin duplicar los existentes.
10. Ajustes: versión **3.27**, tarjeta de acceso a SiBiFor, navegación al módulo y botón
    volver a Ajustes.
11. Rol **Auxiliar de campo**: solo lectura y calculadora, sin alta/edición/eliminación;
    intento forzado de apertura y envío bloqueado.
12. Vista móvil sin desbordes horizontales y barra inferior con 6 accesos, con
    **Biodiversidad** en lugar de SiBiFor.

Regresiones ejecutadas en verde: `predio-flow`, `no-programado`, `mapa-rodal-popup-gps`,
`anualidad-clave`, `anualidad-resumen`, `mapa-solape-programado`, `cloud-sync`,
`net`, `fn-name`, `descarga-pdf-fallback`, `descarga-githubpages`, `shp-real-import`,
`shp-real-quota`, `idb-storage`, `roles-panel`, `login` y `resumen-matriz`.

---

## 9. Uso paso a paso

1. Abre la app → **Ajustes → SiBiFor** (tarjeta **SiBiFor · parámetros por UMAFOR**).
2. Filtra por **Chihuahua**, **Durango** o **Sinaloa** (o deja **Todos**).
3. Para revisar un ejemplo: **Calcular** en su tarjeta, captura `d` y `h` (y `hst`, `hi`
   o `H1`, `t1`, `t_ref` según el tipo) y lee los resultados en vivo.
4. Para capturar tus parámetros oficiales: **Nuevo** → elige **tipo de modelo**, estado,
   clave de UMAFOR (4 dígitos que inician con el estado), nombre (opcional), código `sp`,
   grupo, especie y los parámetros de la tabla oficial; agrega estadísticos, fuente y
   notas; deja **Marcar como ejemplo** desactivado si son oficiales.
5. Guarda. La tarjeta muestra los parámetros y el contador se actualiza.
6. Para corregir: **Editar**; para borrar: icono de eliminar y confirma.
7. Si eliminaste un ejemplo y quieres recuperarlo: **Cargar ejemplos del manual (0801
   Chihuahua)**.
