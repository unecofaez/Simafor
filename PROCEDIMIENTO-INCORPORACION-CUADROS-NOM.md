# Procedimiento de incorporación de los Cuadros 3 y 6 de la NOM al marcador Rodal

**Fecha del análisis:** 24 de diciembre de 2026  
**Estado:** propuesta técnica y operativa para revisión. **No implementada aún.**  
**App base:** `forestal-pwa` versión 3.16 · formato de datos v5 · caché `rodal-v64`  
**Fuente analizada:** `forestal-pwa/Samples/Cuadros 3 y 6 de la NOM.xlsx`  
**Fuente geográfica de muestra:** `forestal-pwa/Samples/pmf_rodal_utm` (`.shp` + `.dbf` + `.prj`)

---

## 1. Resumen ejecutivo

El archivo reúne la información del **Programa de Manejo Forestal (PMF)** que la NOM pide
en dos cuadros: el **Cuadro 3** (existencias reales, intensidad de corta, residuales y
posibilidad por **especie** y Unidad Mínima de Manejo) y el **Cuadro 6** (programa de corta
por **anualidad**, rodal y género). Ambos usan como llave la **Unidad Mínima de Manejo
(UMM)**, que en el shapefile del programa de manejo es el campo `RODAL` y en la app es
`rodal.numero`.

La propuesta es incorporar esa información **sin romper el modelo actual** de la app:

1. **Vincular por clave de rodal** (`claveRodal`) las tablas del Excel con los polígonos
   del SHP y con los rodales ya existentes en la app. En la muestra la correspondencia es
   **1 a 1: 450 UMM de los Cuadros 3 y 6 = 450 rodales `APROVECHAMIENTO` del SHP**.
2. Guardar un objeto nuevo `rodal.nom` con el detalle completo (por género y por especie) y,
   al mismo tiempo, **alimentar los campos que la app ya usa** (`autorizado`, `existencias`,
   `intensidad`, `tratamiento`, `anualidad`, `superficieHa`, `existTotal`), de modo que el
   control de cupo por clave, total y grupo, el bloqueo de excesos y la leyenda **No
   programado para aprovechamiento** sigan funcionando sin cambios de fondo.
3. **Regla de precedencia ante datos contradictorios:** el **Cuadro 6 (2)** es la fuente de
   verdad para volumen autorizado, intensidad de corta y tratamiento; el **Cuadro 3** es la
   fuente de verdad para el detalle por especie (existencias, área basal, residuales,
   posibilidad); el **SHP aporta geometría y atributos de apoyo**, no los volúmenes. Las
   contradicciones detectadas se listan y quedan marcadas como *por verificar* (sección 2.6).
4. **Importador asistido** con vista previa y conciliación (sin tocar geometrías), más una
   **visualización en campo** en popup del mapa, ficha del rodal (pestaña NOM), captura,
   resumen, informe y exportaciones.
5. **Fases:** v3.17 modelo y carga; v3.18 visualización en campo; v3.19 Supabase/informe y
   documentación; v3.20 filtros y alertas. Cada fase con pruebas automáticas y publicación
   según el proceso vigente. (La versión 3.14 incorporó el módulo SiBiFor, la 3.15 el
   módulo Biodiversidad y la 3.16 el acervo de fichas y territorio de Biodiversidad, por
   lo que las fases de este procedimiento se renumeran a partir de v3.17.)

> **Hallazgo importante:** el archivo contiene **dos desalineaciones de columnas** (20 UMM
> con el encino del Cuadro 3 corrido y 6 rodales con el encino del SHP corrido) y una
> diferencia sistemática de superficie entre el área de corta del Cuadro 6 (3,928.64 ha) y
> el área de los polígonos `APROVECHAMIENTO` del SHP (4,734.97 ha). El procedimiento las
> contempla de forma explícita; no se deben importar los volúmenes del SHP a ciegas.

---

## 2. Análisis de las fuentes (24 dic 2026)

Integridad de los archivos analizados:

| Archivo | SHA-256 |
|---|---|
| `Cuadros 3 y 6 de la NOM.xlsx` | `A780458DD1F1C5F9BF664F4452A39FF07797A7EDA00488E36E92B0F96076BFE1` |
| `pmf_rodal_utm.dbf` | `736EFAF676A99CE49DDC1934AE09B351A510A65322E0AC3FDA9CA1CDCD86DC07` |
| `pmf_rodal_utm.shp` | `CA1EDEEE2145A11B73FB6D84BC34C76738D06B530DB1081B12ADF2C82A58F517` |

### 2.1 Hojas del libro

| Hoja | Filas | Contenido | Uso propuesto |
|---|---:|---|---|
| `cuadro 3` | 7,678 | Existencias reales, IC, residuales y posibilidad por **especie** en 450 UMM | **Detalle por especie** (fuente de existencias) |
| `cuadro 6` | 1,019 | Programa de corta por anualidad, rodal y género; encabezados repetidos, subtotales y total | Referencia / verificación |
| `cuadro 6 (2)` | 976 | Misma información del Cuadro 6 con encabezado limpio en la fila 1; **900 filas de datos** | **Fuente de verdad de volumen autorizado, IC y tratamiento** |
| `Hoja2` | 14 | Tabla dinámica: 450 rodales, 3,928.64 ha y **solo 93,323.47 m³** | **No usar como total**: corresponde únicamente a *Pinus* |

`cuadro 6` y `cuadro 6 (2)` se compararon llave por llave (anualidad, rodal, género): **900
de 900 registros idénticos, sin diferencias**; `cuadro 6 (2)` es la versión limpia.

### 2.2 Cuadro 3: estructura y totales

- **450 UMM únicas** × **11 especies** = **4,950 registros**; todas las UMM tienen
  exactamente 11 filas y ningún valor nulo.
- Bloques repetidos con encabezado (`Unidad Minima de Manejo`, `Especie`, `Existencias
  Reales`, `Intensidad de corta (%)`, `Residuales`, `Posibilidad`) y fila `Subtotal` al
  cierre de cada UMM; al final de cada sección de especie hay un `Subtotal` y al cierre del
  cuadro un `Total`.
- **Fórmulas del libro** (por fila, con `B` = Sup. (Ha)):
  - Existencias reales m³/UMM `= B × D` (m³/ha × superficie).
  - Residual m³/ha `= D − J`; Residual AB `= F × (100 − G) / 100`.
  - Posibilidad m³/ha `= D × G / 100`; Posibilidad m³/UMM `= J × B`.
  - En otras palabras: **Posibilidad = Existencias reales × Intensidad de corta**; el
    residual = existencias − posibilidad. Se verificó en todos los registros.
- **Secciones del cuadro:** primero los pinos (7 especies) y después las hoja­sas y otras
  coníferas (`Quercus sideroxyla`, `Arbutus xalapensis`, `Juniperus deppeana`,
  `Pseudotsuga menziessi`), también con 450 filas cada una. En la sección de encino y otras,
  la columna A repite el número de UMM en la primera fila del bloque.
- **La posibilidad (volumen autorizado) solo existe para 6 de los 7 pinos (todos menos
  *Pinus lumholtzzi*) y `Quercus sideroxyla`**;
  `Arbutus`, `Juniperus` y `Pseudotsuga` tienen existencias pero posibilidad cero.

Totales por especie y grupo (m³):

| Especie | Grupo app | Existencias reales | Posibilidad (m³ VTA) | ¿Tiene cupo? |
|---|---|---:|---:|---|
| *Pinus arizonica* | pino | 28,118.882 | 9,265.134 | Sí |
| *Pinus ayacahuite* | pino | 33,713.341 | 9,658.981 | Sí |
| *Pinus durangensis* | pino | 61,433.489 | 16,291.598 | Sí |
| *Pinus engelmanni* | pino | 6,016.782 | 1,657.999 | Sí |
| *Pinus leiophylla* | pino | 95,257.857 | 30,567.451 | Sí |
| *Pinus lumholtzzi* | pino | 13,045.353 | 0.000 | No |
| *Pinus teocote* | pino | 95,366.359 | 25,882.313 | Sí |
| **Subtotal pino** | **pino** | **332,952.063** | **93,323.475** | |
| *Quercus sideroxyla* | hojosa | 48,736.849 | 6,716.070 | Sí |
| *Arbutus xalapensis* | hojosa | 5,496.249 | 0.000 | No |
| **Subtotal hojosas** | **hojosa** | **54,233.099** | **6,716.070** | |
| *Juniperus deppeana* | oconif | 7,341.228 | 0.000 | No |
| *Pseudotsuga menziessi* | oconif | 781.021 | 0.000 | No |
| **Subtotal otras coníferas** | **oconif** | **8,122.249** | **0.000** | |
| **TOTAL** | | **395,307.411** | **100,039.545** | |

- **Residual total** = 395,307.411 − 100,039.545 = **295,267.866 m³**.
- **Área basal real acumulada** (Σ AB/ha × sup): pino 39,421.42 m²; hojosa 12,678.58 m²;
  otras coníferas 1,622.06 m².
- La IC de los pinos con volumen es **la misma dentro de cada UMM**, salvo dos casos con
  diferencia de centésimas (UMM 54: 27.68 vs 27.58; UMM 305: 25.62 vs 25.60). El Cuadro 6
  redondea la IC a un decimal.
- Conteo de especies de pino con posibilidad > 0 por UMM: 1 especie en 2 UMM, 2 en 100,
  3 en 159, 4 en 106, 5 en 57 y 6 en 26; **213 UMM tienen además posibilidad de encino**.

### 2.3 Cuadro 6 (2): estructura y totales

- **900 filas de datos = 450 rodales × 2 géneros** (`Pinus` y `Quercus`). Cada rodal
  aparece exactamente dos veces; anualidad, superficie y tratamiento coinciden salvo en los
  rodales 77 y 78 (ver 2.6).
- Columnas: `AC` (anualidad), `Rodal`, `Sup. (Ha)`, `Tratamiento silvícola`, `IC` (%),
  `Genero`, `m3 VTA`, `Volumen por infraestructura (m3 VTA)`,
  `Posibilidad mas volumen por infraestructura`. La última columna es `= G + H`; **la
  columna de infraestructura es 0 en los 900 registros** y la suma es igual a `m3 VTA`.
- **Volumen autorizado total:** `Pinus` **93,323.475 m³** + `Quercus` **6,716.070 m³** =
  **100,039.545 m³**; coincide exactamente con la posibilidad del Cuadro 3 por género
  (el cuadro 6 es el Cuadro 3 agregado por género y anualidad).
- **Superficie total:** **3,928.64 ha** (idéntica al subtotal del Cuadro 3).
- **Tratamientos por género (450 filas cada uno):** `Selección` 437, `Aclareo 3` 9,
  `Aclareo 4` 3, `Aclareo 2` 1; 900 filas en total. Por rodal, usando la fila de
  *Pinus*: 437 Selección, 9 Aclareo 3, 3 Aclareo 4 y 1 Aclareo 2 (los únicos cambios
  respecto a *Quercus* están en los rodales 77 y 78, H3).
- **IC:** en *Pinus* va de 15.0 a 42.4 % (450 rodales con IC > 0); en *Quercus* es 0 en
  237 rodales y > 0 en 213 (IC entre 12 y 30 %).
- **Claves con decimales (6):** `185.1`, `205.1`, `243.1`, `318.1`, `318.2`, `329.1`.
  Deben tratarse como **texto**, nunca como número flotante.
- La anualidad **`2017-2018`** (50 rodales) es un periodo de dos años; en el SHP aparece
  como `ANUALIDAD = 2017`, que es la clave correcta según la regla vigente (año de inicio).

### 2.4 Distribución por anualidad (Cuadro 6 (2))

| AC / clave | Rodales | Sup. (ha) | Pino m³ | Quercus m³ | Total m³ |
|---|---:|---:|---:|---:|---:|
| 2017-2018 → **2017** | 50 | 525.25 | 10,323.258 | 691.147 | 11,014.405 |
| 2018 | 34 | 227.51 | 8,397.153 | 279.775 | 8,676.928 |
| 2019 | 43 | 326.76 | 11,387.728 | 719.940 | 12,107.668 |
| 2020 | 42 | 350.21 | 10,569.913 | 1,316.254 | 11,886.167 |
| 2021 | 47 | 454.05 | 9,660.597 | 891.045 | 10,551.642 |
| 2022 | 61 | 550.07 | 8,790.709 | 389.332 | 9,180.042 |
| 2023 | 39 | 343.89 | 8,146.443 | 833.107 | 8,979.550 |
| 2024 | 63 | 493.93 | 8,472.032 | 399.495 | 8,871.526 |
| 2025 | 32 | 282.07 | 7,644.741 | 736.563 | 8,381.304 |
| 2026 | 39 | 374.90 | 9,930.901 | 459.412 | 10,390.313 |
| **Total** | **450** | **3,928.64** | **93,323.475** | **6,716.070** | **100,039.545** |

### 2.5 Shapefile de muestra `pmf_rodal_utm`

- **2,558 polígonos** en 8 clasificaciones de superficie: `CONSERVACIÓN A SUELOS` (1,083),
  `CONSERVACIÓN DE CLAROS` (980), `APROVECHAMIENTO` (**450**), `PRODUCCIÓN` (18),
  `CONSERVACIÓN A CORRIENTES DE AGUA` (10), `OTROS USOS` (9), `CONSERVACIÓN A VÍAS DE
  COMUNICACIÓN` (5) y `CONSERVACIÓN A LA FLORA` (3).
- Campos DBF: `RODAL`, `SUPERFICIE`, `CLAS_SUP`, `ANUALIDAD`, `TRAT_SILV`, `VOL_PINO`,
  `VOL_ENC`, `VOL_TOTAL`, `NSUP`, `CLAS_SUP1`, `SUBCLAS`.
- Los **450 polígonos `APROVECHAMIENTO`** corresponden 1 a 1 con las 450 UMM del Excel
  (intersección 450, sin sobrantes en ninguna de las dos partes). Los otros 2,108 polígonos
  no tienen volumen ni anualidad (no programados).
- **Superficie:** la suma de `SUPERFICIE` de los 450 polígonos de aprovechamiento es
  **4,734.97 ha**, mientras que la `Sup. (Ha)` del Cuadro 6 es **3,928.64 ha**. La razón
  por rodal tiene mediana 1.17 (máximo 3.40) y solo 2 de 450 coinciden. Es decir, **el área
  del polígono no es el área de corta autorizada**; no deben mezclarse.
- **Tratamiento:** el SHP usa otra redacción (`selección`, `2do Aclareo`, `3er Aclareo`,
  `4to Aclareo`); se normaliza sin pérdida al vocabulario del Cuadro 6.
- `ANUALIDAD` coincide en 450/450 al mapear `2017-2018 → 2017`.
- Los 450 rodales de aprovechamiento del SHP **no traen existencias reales**; `VOL_PINO`,
  `VOL_ENC` y `VOL_TOTAL` son el volumen autorizado (equivalente a `m3 VTA` del Cuadro 6),
  con las discrepancias de la sección 2.6.
- **Duplicado:** el rodal `2044` aparece dos veces en el DBF (ambos en conservación, sin
  volumen). No afecta a los 450 de aprovechamiento, pero el importador debe advertirlo y
  resolverlo por geometría/atributos (no crear dos rodales con la misma clave).

### 2.6 Hallazgos, contradicciones y regla de precedencia

| # | Hallazgo | Evidencia | Decisión para el procedimiento |
|---|---|---|---|
| H1 | **20 UMM con el encino del Cuadro 3 desalineado** | El valor de `Quercus sideroxyla` (IC, existencias y posibilidad) de esas filas corresponde a otra UMM; el total global sí coincide (6,716.07 m³) porque es una permutación. Lista y valores en el Anexo B. | Para esas 20 UMM se toma **Cuadro 6 (2)** para volumen e IC de encino; el detalle de existencias de encino se marca `por_verificar` y no se usa para cupo. El resto de especies no está afectado. |
| H2 | **6 rodales con el encino del SHP corrido** | `VOL_ENC` del SHP no coincide con el Cuadro 6 en los rodales 301, 302, 303, 305, 724 y 896 (Anexo C). En 301–305 los valores están corridos un rodal; 724 trae 9.21 donde el Cuadro 6 dice 0; 896 trae 8.96 donde dice 11.01. | **SHP = geometría y atributos de apoyo.** El volumen autorizado siempre sale del Cuadro 6 (2). Al importar se registra la discrepancia en `nom.discrepancias`. |
| H3 | **Tratamiento distinto entre géneros en 2 rodales** | Rodal 77: fila Pinus `Selección`, fila Quercus `Aclareo 3`; rodal 78: al revés. El DBF coincide con la fila de *Pinus*. | Tratamiento del rodal = **fila de *Pinus***; se conserva el de *Quercus* en el detalle y se marca discrepancia. |
| H4 | **Superficie de corta ≠ superficie del polígono** | Cuadro 6: 3,928.64 ha; SHP aprovechamiento: 4,734.97 ha; `SUPERFICIE` del DBF es mayor en 448 de 450 rodales. | `superficieHa` = **Sup. (Ha) del Cuadro 6** (igual a la del Cuadro 3) para cupo, densidades e informe; `nom.supPoligonoHa` guarda el área del polígono y se muestra como referencia. No se altera la geometría. |
| H5 | **Claves decimales** | Rodales `185.1`, `205.1`, `243.1`, `318.1`, `318.2`, `329.1`. | Clave de vinculación **siempre como texto normalizado**; no convertir a número. |
| H6 | **`2017-2018` no es un año** | 50 rodales en Cuadro 6 usan `2017-2018`; el DBF usa `ANUALIDAD = 2017`. | `rodal.anualidad = 2017` (clave de periodo); `nom.anualidadTexto = "2017-2018"` para mostrar. |
| H7 | **Hoja2 solo suma pinos** | 93,323.47 m³ = total *Pinus*; no incluye *Quercus* (6,716.07). | No usar Hoja2 como fuente de totales; solo como verificación de pinos. |
| H8 | **IC con distinta precisión** | Cuadro 3 con 2 decimales; Cuadro 6 con 1 decimal; dos UMM con IC de pinos distinta al centésimo. | `intensidad` del rodal = IC de *Pinus* del Cuadro 6 (1 decimal); el detalle por especie guarda la IC exacta del Cuadro 3. |
| H9 | **Infraestructura siempre cero** | Columna `Volumen por infraestructura` = 0 en las 900 filas; `posTotal = m3 VTA`. | Se conserva el campo en `nom` por trazabilidad; no se muestran columnas vacías en campo. |
| H10 | **Duplicado 2044 en el SHP** | Dos polígonos de conservación con `RODAL = 2044`. | Advertir y consolidar por clave; no afecta a los 450 programados. |
| H11 | **2,108 polígonos sin volumen ni anualidad** | Resto de clasificaciones del SHP. | Se importan como **No programado para aprovechamiento** (solo visualización), con la leyenda exacta y sin datos NOM. |

> **Precedencia resumida:** Cuadro 6 (2) → volumen autorizado, IC y tratamiento; Cuadro 3 →
> existencias, área basal, residuales y posibilidad por especie; SHP → geometría,
> clasificación, anualidad de apoyo y atributos de sitio. Cualquier diferencia entre
> fuentes se guarda como discrepancia y se muestra; no se promedia ni se corrige en
> silencio.

---

## 3. Modelo de datos propuesto

### 3.1 Principio: extender, no reemplazar

El estado local (`rodal.marqueo.v1`) y el formato v5 ya tienen por rodal: `numero`,
`nombre`, `anualidad`, `superficieHa`, `intensidad`, `clasSup`, `tratamiento`, `subclas`,
`nsup`, `autorizado` (por grupo: `pino`, `oconif`, `hojosa`), `existencias`,
`existTotal`, `observaciones`, `validacion`, `geometria`, `marqueos`, `marcas`, `fauna`.

La propuesta es:

- **Subir el formato a v6** (`normalize()` asigna `d.version = 6`; los rodales sin datos
  NOM conservan `nom: null`).
- Agregar **`rodal.nom`** con el detalle completo y trazable.
- **Copiar los agregados** a los campos existentes para que todo el flujo actual (cupo,
  captura, resumen, informes, CSV, control por anualidad) siga funcionando sin reescribirlo.

### 3.2 Contrato de `rodal.nom`

```json
"nom": {
  "fuente": "Cuadros 3 y 6 NOM",
  "archivo": "Cuadros 3 y 6 de la NOM.xlsx",
  "sha256": "A780458D…",
  "clave": "1012",
  "anualidadTexto": "2022",
  "supCortaHa": 7.8,
  "supPoligonoHa": 8.962,
  "tratamiento": "Selección",
  "generos": {
    "Pinus":   { "autorizadoM3": 57.94, "icPct": 17, "tratamiento": "Selección" },
    "Quercus": { "autorizadoM3": 0,     "icPct": 0,  "tratamiento": "Selección" }
  },
  "especies": [
    { "nombre": "Pinus ayacahuite", "grupo": "pino", "existenciasM3Ha": 3.49, "existenciasM3": 27.22, "abM2Ha": 0.42, "icPct": 17.03, "residualM3Ha": 2.90, "residualAbM2Ha": 0.35, "posibilidadM3Ha": 0.59, "posibilidadM3": 4.64 },
    { "nombre": "Pinus durangensis", "grupo": "pino", "existenciasM3Ha": 22.68, "existenciasM3": 176.92, "abM2Ha": 2.74, "icPct": 17.03, "residualM3Ha": 18.82, "residualAbM2Ha": 2.27, "posibilidadM3Ha": 3.86, "posibilidadM3": 30.13 }
  ],
  "totales": { "existenciasM3": 546.00, "posibilidadM3": 57.94, "residualM3": 488.06, "abM2": 68.25 },
  "estado": "conciliado",
  "discrepancias": []
}
```

Notas del contrato:

- `especies` guarda **las 11 filas** del Cuadro 3 para trazabilidad (el ejemplo muestra
  solo 2 por brevedad) o, si se quiere ahorrar espacio, solo las filas con algún valor > 0
  más un conteo `totalEspecies`; se recomienda conservar las 11 mientras el tamaño lo
  permita. El orden y los nombres son los del Cuadro 3, sin traducir ni abreviar.
- `grupo` usa la **misma clasificación de la app**: `pino`, `oconif`, `hojosa`.
- `estado`: `conciliado` | `conciliado_con_discrepancia` | `por_verificar` |
  `editado_manual` (si el usuario modifica después `autorizado`/`existencias` desde la
  ficha del rodal).
- `discrepancias`: arreglo de textos breves y códigos (p. ej.
  `{ codigo: "H1_QUERCUS_C3", detalle: "…" }`), para el aviso de la ficha y la exportación.
- `versionFuente` y `fechaImportacion` opcionales, útiles para actualizaciones anuales.

### 3.3 Correspondencia con los campos existentes

| Campo de la app | Valor al aplicar datos NOM | Regla |
|---|---|---|
| `autorizado.pino` | `generos.Pinus.autorizadoM3` (Cuadro 6) | Redondeo de hasta 3 decimales; el original queda en `nom.generos` |
| `autorizado.hojosa` | `generos.Quercus.autorizadoM3` (Cuadro 6) | Si hay otras hojosas con posibilidad, sumar por grupo de especie |
| `autorizado.oconif` | 0 | No hay posibilidad de *Juniperus* ni *Pseudotsuga* en la muestra |
| `existencias.pino` | Σ `existenciasM3` de especies grupo `pino` (Cuadro 3) | Incluye especies con posibilidad 0 |
| `existencias.hojosa` | Σ de grupo `hojosa` (Quercus + Arbutus) | Coincide con `VOL_ENC` conceptual del SHP |
| `existencias.oconif` | Σ de grupo `oconif` (Juniperus + Pseudotsuga) | |
| `existTotal` | Σ `existencias` | |
| `intensidad` | `generos.Pinus.icPct` (Cuadro 6) | Un solo número como hoy; el detalle por género queda en `nom.generos` |
| `tratamiento` | `generos.Pinus.tratamiento` normalizado | `Selección`, `Aclareo 2`, `Aclareo 3`, `Aclareo 4` |
| `anualidad` | Año de `AC` (`2017-2018` → `2017`) | Clave de anualidad vigente |
| `superficieHa` | `supCortaHa` (Cuadro 6) | La superficie del polígono queda en `nom.supPoligonoHa` |
| `clasSup`, `subclas`, `nsup` | Del SHP | Solo si se importó SHP; no sobrescribir con vacío |
| `numero` | `claveRodal(RODAL)` del SHP/Excel | Conserva texto con decimales |

Si el volumen NOM excede el cupo del oficio de la clave, se aplica la **regla vigente de
importación**: se toma el límite autorizado del oficio, se ajustan proporcionalmente los
volúmenes de los rodales seleccionados y se registra la **observación**. En ese caso
`nom.generos` conserva el valor original del Cuadro 6 y `nom.estado` pasa a
`editado_manual` (o `ajustado_por_cupo`) para que el informe muestre la trazabilidad.

### 3.4 Ciclo de vida y edición

- La ficha de edición del rodal (`rodalForm`) sigue mostrando los campos actuales. Los
  campos derivados de NOM se muestran como **referencia** y, si el usuario los edita, se
  marca `nom.estado = "editado_manual"` sin borrar `nom` (permite comparar).
- **Reimportación idempotente:** volver a importar el mismo Excel **actualiza** los
  rodales existentes por clave, no los duplica. Si el predio tiene marqueos, no se tocan.
- **Desvincular NOM** (opcional, solo admin): limpia `nom` y puede dejar los campos
  actuales como estaban antes; útil si se importó el archivo equivocado. Se recomienda
  hacer respaldo JSON antes de aplicar.

---

## 4. Vinculación por el campo rodal

### 4.1 Normalización de la clave

```text
claveRodal(v):
  1. Si v es número, formatear sin notación científica y sin ceros decimales sobrantes
     (185.10 → "185.1"; 2044.0 → "2044"; 2044 → "2044").
  2. Si v es texto: recortar espacios, quitar prefijo "Rodal"/"Polígono"/"Parcela",
     unificar coma decimal solo si es claro (185,1 → 185.1).
  3. Comparar sin distinguir mayúsculas; nunca usar parseFloat para la llave.
```

Ejemplos: `"1012"` = `"1012"`; `"29"` ≠ `"29.0"` (se normaliza a `"29"`); `"185.1"` se
conserva como texto.

### 4.2 Matriz de cruce

| Origen A | Origen B | Llave | Resultado esperado (muestra) |
|---|---|---|---|
| Cuadro 3 (UMM, especie) | Cuadro 6 (2) (rodal, género) | `claveRodal` | 450/450; posibilidades por género iguales salvo H1 (20 UMM de encino) |
| Cuadro 6 (2) | SHP `RODAL` | `claveRodal` | 450/450 en `APROVECHAMIENTO`; 0 sobrantes |
| Cuadro 6 (2) `AC` | SHP `ANUALIDAD` | `AC === "2017-2018" ? 2017 : Number(AC)` | 450/450 |
| Cuadro 6 (2) `Tratamiento silvícola` | SHP `TRAT_SILV` | Normalización de catálogo | 450/450 tras normalizar |
| Cuadro 6 (2) `Genero` | Grupos de la app | `Pinus → pino`, `Quercus → hojosa` | 450/450 |
| Cuadro 3 `Especie` | Grupos de la app | catálogo del Anexo A | 11/11 |

### 4.3 Casos de no correspondencia

| Caso | Tratamiento |
|---|---|
| Rodal en Excel sin polígono en SHP | Se informa en la conciliación. Si ya existe un rodal en la app con esa clave, se le aplican los datos NOM. Si no, se ofrece crearlo sin geometría (queda en listado y ficha; sin mapa). |
| Polígono `APROVECHAMIENTO` en SHP sin fila en Cuadro 6 | Se importa sin datos NOM; si no tiene volumen ni anualidad queda **No programado para aprovechamiento** y se avisa como anomalía. |
| Polígono de otra clasificación (no aprovechamiento) | Se importa como **No programado para aprovechamiento** (anualidad 0, autorizado 0), conservando `clasSup`, `subclas`, `superficieHa` del SHP. No recibe `nom`. |
| Dos filas del mismo rodal y género en Cuadro 6 | **Error de importación** (no se promedia); se detiene y se señala la fila. |
| Duplicado de clave en SHP | Advertencia; si es `APROVECHAMIENTO` se pide elegir/depurar; si es conservación (como 2044) se consolida en un solo rodal no programado. |

---

## 5. Procedimiento de importación

### 5.1 Insumos y opciones técnicas

La app no incluye hoy lector de `.xlsx` (en `vendor/` hay Leaflet, `shpjs`, PDF.js, QR y
`offline`). Para leer el libro directamente en el dispositivo hay dos opciones:

- **Recomendada:** incorporar **SheetJS (comunidad, Apache-2.0)** como copia local en
  `forestal-pwa/vendor/xlsx/` y precachearla en `sw.js` (funciona sin conexión). El
  importador lee el `.xlsx` tal cual lo entrega el prestador de servicios.
- **Alternativa sin dependencia:** un script acompañante (Python/Excel) que convierta el
  libro a un **JSON normalizado** (`nom-<predio>.json`) que la app importa; el JSON lleva
  los mismos campos del contrato de la sección 3.2. Sirve para pruebas y para quien
  prefiera no cargar el `.xlsx` en el teléfono.

En ambos casos el SHP se lee con el lector ya existente (`shpjs`) y la geometría sigue la
ruta actual (`normalizeGeoFeatures`, redondeo a 6 decimales, vista previa paginada).

### 5.2 Flujo operativo paso a paso (admin o Responsable Técnico)

1. **Respaldo:** exportar respaldo JSON (Ajustes → Respaldo) antes de aplicar datos NOM.
2. **Entrar al predio** y abrir la nueva acción **Importar NOM (Cuadros 3 y 6)** (o
   **Cargar SHP + NOM** si el predio aún no tiene rodales).
3. **Seleccionar archivos:**
   - Ruta A (recomendada): ZIP del SHP `pmf_rodal_utm` + `Cuadros 3 y 6 de la NOM.xlsx`.
   - Ruta B: Excel únicamente, contra los rodales ya importados del predio.
4. **Lectura y normalización** (en el dispositivo, sin enviar datos a la nube):
   - parsear `cuadro 3` (bloques por UMM), `cuadro 6 (2)` (filas por rodal y género) y
     `Hoja2` solo como verificación de pinos;
   - parsear SHP/DBF si se proporcionó;
   - construir las tablas en memoria y ejecutar el **motor de conciliación** (5.3).
5. **Vista previa de conciliación** (pantalla nueva, paginada, con semáforo):
   - tarjetas de totales: 450 rodales, 3,928.64 ha, 100,039.545 m³ (pino 93,323.475,
     encino 6,716.070), existencias 395,307.411 m³, 2,108 polígonos no programados;
   - **3 listas filtrables:** *Conciliados*, *Con discrepancia* (H1/H2/H3/H10) y
     *Sin correspondencia*;
   - interruptores: importar polígonos no programados del SHP (sí por defecto), conservar
     observaciones existentes, aplicar volúmenes NOM aunque el oficio tenga otro cupo
     (sujeto a la regla vigente de ajuste y observación).
   - **Nada se escribe en el estado hasta confirmar.**
6. **Confirmar importación:** crear/actualizar rodales, aplicar `nom` y agregados,
   registrar observaciones/discrepancias, guardar el **reporte de conciliación** (JSON/CSV)
   en el dispositivo y mostrar el toast con **Ver resumen** (tabla por anualidad vigente).
7. **Revisar la tabla por anualidad** del predio contra el oficio (ya existe): debe mostrar
   las 10 claves (2017 a 2026), 450 rodales y la superficie/volumen conciliados.
8. **Sincronizar** si hay conexión (el snapshot y las tablas normales se actualizan tras
   aplicar el cambio de esquema de la sección 7).
9. **Verificación en campo:** abrir un rodal programado en el mapa, comprobar popup y
   pestaña **NOM**; abrir un no programado y comprobar que conserva la leyenda exacta.

### 5.3 Motor de conciliación y reglas de validación

Tolerancias: superficie `0.01 ha`; volumen `0.01 m³`; IC `0.05 %`; año exacto.

| Regla | Condición | Resultado |
|---|---|---|
| R1 | Cuadro 3: 450 claves y 11 especies por clave | OK; si falta una especie o sobran filas → error |
| R2 | Cuadro 6 (2): 2 filas por rodal (`Pinus` y `Quercus`) | OK; si no → error |
| R3 | `supCorta` Cuadro 3 = Cuadro 6 (±0.01 ha) | OK en 450/450 (verificado) |
| R4 | Σ `posibilidadM3` por género del Cuadro 3 = `generos[g].autorizadoM3` del Cuadro 6 (±0.01) | OK en pinos 450/450; encino 430/450 (H1: 20 UMM) → `discrepancia` |
| R5 | `posTotal = G + H`; `H = 0` | OK en 900/900 |
| R6 | `IC` por género de Cuadro 6 = IC de las especies con volumen (redondeo a 1 decimal) | OK salvo centésimas en UMM 54 y 305 → advertencia menor |
| R7 | Tratamiento fila Pinus = fila Quercus | Falla en 77 y 78 (H3) → usar Pinus, marcar |
| R8 | `AC` del Cuadro 6 = `ANUALIDAD` del SHP (`2017-2018→2017`) | OK 450/450 |
| R9 | Tratamiento normalizado Cuadro 6 = `TRAT_SILV` normalizado | OK 450/450 |
| R10 | `VOL_PINO` SHP = autorizado Pinus Cuadro 6 (±0.01) | Falla en 579 (−0.203), 650 (−0.100), 834 (+0.017) → informativo (SHP no es fuente de volumen) |
| R11 | `VOL_ENC` SHP = autorizado Quercus Cuadro 6 (±0.01) | Falla en 301, 302, 303, 305, 724, 896 (H2) → `discrepancia` |
| R12 | `VOL_TOTAL` SHP = `VOL_PINO + VOL_ENC` | OK 450/450 |
| R13 | `SUPERFICIE` SHP vs `supCorta` Cuadro 6 | Diferente en 448/450; no es error (H4): se guardan ambas y se muestra la de corta |
| R14 | Suma por anualidad y género = Hoja2 (solo pino) y totales del Cuadro 6 | OK: 93,323.475 m³ pinos |
| R15 | Todos los valores ≥ 0; IC entre 0 y 100; posibilidad ≤ existencias | OK en 4,950 registros |
| R16 | Claves únicas; decimales preservados como texto | OK salvo duplicado 2044 en SHP (H10) |

**Salida de conciliación** (`conciliacion-nom-AAAAMMDD.json` y `.csv`): una fila por rodal
con `clave`, `estado`, `anualidad`, `tratamiento`, `supCortaHa`, `supPoligonoHa`,
`pinoM3`, `quercusM3`, `existenciasM3`, `icPinus`, `icQuercus`, lista de discrepancias y
fila de origen en cada hoja. Se guarda copia en el dispositivo y se puede exportar desde
la ficha del predio.

---

## 6. Visualización para la toma de decisiones en campo

### 6.1 Criterios de diseño

- **Lo primero que decide el marcador:** cuánto puede cortar por grupo, qué intensidad le
  corresponde, qué tratamiento tiene el rodal, qué especies están presentes y cuáles tienen
  cupo, y cuánto hay en pie frente a lo que se puede cortar.
- **No saturar:** el popup del mapa se mantiene compacto (máximo ~9 filas); el detalle
  completo vive en la **pestaña NOM** de la ficha del rodal y en el informe.
- **Conservar reglas vigentes:** leyenda exacta **No programado para aprovechamiento** solo
  en rodales no programados; el popup de un rodal programado nunca la muestra; **Abrir
  marqueo** sigue habilitado solo con GPS activo dentro del polígono, actualizado en vivo;
  no se agregan botones de edición al popup del límite del predio.
- **Todo en español**, sin concepto de lotes, sin enviar datos fuera del dispositivo para
  la importación.

### 6.2 Popup del rodal en el mapa (`popupHTML`)

Hoy muestra: nombre del predio, Rodal N, métricas (marcado / autorizado / avance),
superficie, intensidad, árboles, barras por grupo y el bloque GPS. Se propone añadir,
debajo de las métricas y antes de las barras de grupo:

```text
Predio · Rodal 1012 · 2022
[ 0.0 m³ marcados ] [ 58 m³ autorizados ] [ 0.0 % avance ]
Superficie de corta   7.80 ha
Tratamiento           Selección
Intensidad            17 % pino · 0 % encino
Existencias reales    546 m³
Posibilidad (IC)      58 m³
● Pino     0.0 / 58 m³
● Hojosa   0.0 / 0 m³   ← Sin cupo de encino
Especies con cupo: P. ayacahuite, P. durangensis, P. teocote (3)
[ GPS / Abrir marqueo ]
[ Ver ficha NOM → ]
```

Reglas del popup:

- `Tratamiento` solo si existe; si no hay datos NOM, no se muestran filas vacías.
- `Existencias reales` y `Posibilidad` solo si > 0.
- En las barras por grupo se conserva el formato actual `marcado / autorizado`; si el
  grupo tiene autorizado 0 pero existencias > 0 (caso de `hojosa` en 237 rodales), se
  muestra `Sin cupo` y, si se quiere, `(existencias N m³)` en la línea del grupo.
- Línea de especies con cupo: máximo 3 nombres + contador; se calcula de
  `nom.especies` con `posibilidadM3 > 0`.
- `Ver ficha NOM` abre el rodal en la pestaña **NOM** (`data-action="open-rodal"` con
  `data-tab="nom"`).
- **Rodal no programado:** se conserva el popup actual (`.pop-noprog` con la leyenda
  exacta); se le pueden mostrar existencias del SHP si vienen y nada de NOM.
- El botón de marqueo conserva `data-require-gps` y el bloque `popupGpsGateHTML`; no se
  cambia el mecanismo de bloqueo.

### 6.3 Ficha del rodal: nueva pestaña **NOM**

`viewRodal()` hoy tiene 4 pestañas (`Marqueo`, `Resumen`, `Marqueos`, `Fauna`) con
`.segmented.four`. Se propone una **quinta pestaña `NOM`** (`.segmented.five`,
desplazable en 360 px) visible siempre que el rodal tenga `nom` o exista el Excel del
predio; si no hay datos NOM muestra un estado vacío con el botón **Importar NOM**.

Contenido de la pestaña:

1. **Cabecera NOM:** clave de UMM/rodal, `AC` (con `2017-2018` visible), superficie de
   corta vs polígono, tratamiento, IC por género, estado de conciliación (badge verde
   *Conciliado* o ámbar *Por verificar*).
2. **Panel de decisión en campo:**
   - barra **marcado / autorizado (Cuadro 6)** y **posibilidad / existencias**;
   - dos barras por género: cupo autorizado (`Pinus`, `Quercus`), existencias y avance;
   - indicadores derivados, calculados solo con datos de la fuente: *% del volumen en pie
     que se aprovecha* (posibilidad / existencias), *residual* (existencias − posibilidad),
     *n.º de especies con cupo*, *especie dominante por posibilidad*.
   - *Reglas de decisión mostradas sin inventar silvicultura:* "IC autorizada pino X % ·
     encino Y %" y "Sin cupo de encino en este rodal" cuando `autorizado.hojosa = 0`.
3. **Mezcla de especies (Cuadro 3):** tabla por especie con columnas: Especie, Grupo,
   Existencias (m³/ha y m³), Área basal (m²/ha), IC %, Residual (m³/ha y AB), Posibilidad
   (m³/ha y m³). Ordenar por posibilidad descendente y luego por existencias; resaltar las
   especies con posibilidad > 0; las de posibilidad 0 se agrupan al final o en un
   desplegable. En móvil, tabla con scroll horizontal y primera columna fija.
4. **Resumen por género:** filas `Pinus` y `Quercus` con volumen autorizado, existencias,
   posibilidad, IC y tratamiento; incluir la suma de existencias de hojosas (con *Arbutus*)
   y otras coníferas, aclarando que la posibilidad de estas es cero.
5. **Trazabilidad:** fuente, hoja, filas de origen, fecha de importación, discrepancias
   (p. ej. H1 en UMM 29: "Encino del Cuadro 3 desalineado; se usó Cuadro 6 para cupo"),
   botón **Exportar detalle NOM (CSV)** y acceso al reporte de conciliación del predio.
   Si el rodal no programado no tiene `nom`, se muestra el aviso estándar.

**Otras ubicaciones en la ficha:**

- `tabMarqueo` (rodal programado): debajo del panel de marcado, una **tira compacta NOM**
  con `Anualidad`, `Tratamiento`, `IC pino/encino`, `Existencias`, `Posibilidad` y
  `Especies con cupo`. Ayuda a decidir antes de tocar el primer árbol y reemplaza la
  referencia actual de "intensidad aplicada" con la IC autorizada real del Cuadro 6.
  En modo resumen de libreta, la misma tira queda visible.
- `tabResumen`: agregar debajo de **Por grupo** un bloque **Contexto del Programa de
  Manejo** con: volumen marcado vs posibilidad (Cuadro 3) vs autorizado (Cuadro 6), m³/ha
  marcados vs posibilidad/ha, y la tabla de especies con la posibilidad del Cuadro 3. No se
  alteran las métricas ni el gráfico existentes; el volumen marcado sigue siendo el de
  marcas/resumen.
- `rodalForm` (edición): mostrar en solo lectura un resumen NOM y una nota que indique que
  editar `autorizado`/`existencias` a mano marca `nom.estado = "editado_manual"`.
- **No programado:** conservar el banner y el flujo actual; si el rodal tiene datos del
  SHP sin volumen, mostrar en la pestaña NOM solo la procedencia SHP y "Sin programa de
  corta en Cuadros 3 y 6".

### 6.4 Listado de rodales, tabla por anualidad y filtros

- En el listado de rodales (`rodalRowsHTML`) añadir en la meta línea el tratamiento y la
  anualidad (ya se muestra anualidad en el listado del predio) sin alargar en exceso:
  `Rodal 1012 · 2022 · Selección · 7.8 ha`.
- Filtros del mapa (`rodalMatchesFilters`): añadir filtro opcional por **tratamiento** y por
  **estado de conciliación** (solo si hay datos NOM), manteniendo los actuales de búsqueda,
  anualidad y estado. El filtro no cambia el orden de dibujo de programados sobre no
  programados.
- Tabla resumen por anualidad del predio: agregar columnas informativas de **tratamientos**
  (lista corta) y **especies con cupo** por anualidad; el control de cupo vigente no cambia.

### 6.5 Informe (`informe.html` y reportes embebidos)

- Nueva sección **Programa de Manejo Forestal – Cuadros 3 y 6 NOM** después del resumen
  de marqueo del rodal:
  - datos generales: clave, anualidad, superficie de corta, polígono, tratamiento, IC;
  - tabla **por género** (autorizado, existencias, posibilidad, IC);
  - tabla **por especie** (las 11 filas) con las mismas columnas de la pestaña NOM;
  - totales y notas de discrepancias;
  - para informes por anualidad, resumen por anualidad de superficies y volúmenes de los
    Cuadros 6 y 3, separado del volumen marcado.
- `informe.html` tiene su propia copia de `stats()` y del modelo; **actualizar ambos**
  (app y standalone) y agregar una prueba que compare los totales NOM del informe con el
  estado. La edición del resumen de libreta desde el informe sigue igual.

### 6.6 Exportaciones

- CSV de rodales (`export-csv`, `export-all-csv`): agregar columnas
  `anualidadTexto`, `tratamiento`, `intensidadPinoPct`, `intensidadQuercusPct`,
  `supCortaHa`, `supPoligonoHa`, `posibilidadPinoM3`, `posibilidadQuercusM3`,
  `especiesConCupo`, `estadoNom`. Las columnas actuales (`arboles`, `origen`) no cambian.
- Nuevo botón **Exportar detalle NOM (CSV)**: una fila por rodal y especie con las 10
  columnas del Cuadro 3 más clave, anualidad, tratamiento y estado; y otro por género si se
  requiere. Sirve para análisis en Excel y para cotejo con el expediente.
- El respaldo JSON incluye `nom` automáticamente (está dentro del estado).

### 6.7 Alertas y ayudas de decisión derivadas (sin inventar reglas técnicas)

Todas se calculan de los datos de la fuente y se muestran como texto/insignia:

| Condición | Mensaje en campo |
|---|---|
| `nom.estado = conciliado_con_discrepancia` / `por_verificar` | "Datos NOM por verificar: revisar discrepancias" (ámbar) |
| `autorizado.hojosa = 0` y `existencias.hojosa > 0` | "Sin cupo de encino en este rodal" (la app ya deshabilita el grupo sin cupo) |
| `autorizado.hojosa > 0` | "Cupo de encino: X m³ · IC Y %" |
| Tratamiento distinto de `Selección` | Insignia del tratamiento tal cual (`Aclareo 3`, etc.), sin interpretación adicional |
| IC pino ≥ 30 % | "IC alta: X % en pino" (umbral solo informativo y configurable) |
| Posibilidad / existencias | "Se aprovecha X % del volumen en pie; residual Y m³/ha" |
| Varias especies con cupo | "N especies con cupo · dominante: Especie (Z %)" |

No se agregan recomendaciones silvícolas automáticas; el tratamiento y la IC se muestran
para que el Responsable Técnico decida.

---

## 7. Almacenamiento, sincronización y Supabase

- **Local:** `normalize()` debe aceptar `nom` (objeto o `null`) y rellenar valores por
  defecto; subir `d.version` a 6. El respaldo JSON y la restauración funcionan sin más
  cambios. Tamaño estimado: el objeto `nom` por rodal ronda 1–3 KB (11 especies × 8
  números); 450 rodales ≈ 0.5–1.3 MB adicionales. Con IndexedDB (respaldo ampliado ya
  existente) no debe haber problema de cuota; comprobarlo con una prueba de carga real de
  los 450 rodales y el SHP.
- **Informe standalone:** leer `nom` desde `localStorage` (`rodal.marqueo.v1`) con
  tolerancia a estados v5 (sin `nom`).
- **Supabase (snapshot y tablas normales):**
  1. `alter table public.rodal_rodales add column if not exists nom jsonb;`
  2. Actualizar la RPC `public.rodal_sync` (sección 5.4.2 de `supabase/schema.sql`,
     alrededor de la línea 1033) para incluir `nom` en el `insert` y en el
     `on conflict do update`: `case when jsonb_typeof(r -> 'nom') = 'object' then r -> 'nom'
     else null end`. Actualizar también las vistas que expongan el rodal si corresponde.
  3. Opcional para reportes SQL: vistas normalizadas
     `rodal_nom_especies (user_id, workspace, rodal_id, especie, grupo, existencias_m3,
     ic_pct, posibilidad_m3, …)` y `rodal_nom_generos (…, genero, autorizado_m3, ic_pct)`.
     No son necesarias para el funcionamiento de la app porque `nom` viaja en el snapshot;
     se recomiendan si se van a explotar consultas externas. Si se crean, deben poblarse en
     la misma RPC.
  4. Re-ejecutar `supabase/schema.sql` completo (es idempotente). Verificar con
     `cloud-sync-test.mjs` y una prueba de ida y vuelta (subir/bajar) con `nom`.
- **Conflicto de edición:** el bloqueo optimista por revisión y la mezcla de tres vías ya
  existentes se aplican igual; `nom` es un campo más del rodal.

---

## 8. Plan de implementación por fases

| Fase | Versión / caché | Alcance | Entregables | Pruebas / criterios |
|---|---|---|---|---|
| **0. Validación** | sin cambio de app | Revisar este procedimiento con el Responsable Técnico; idealmente pedir al prestador que corrija el Excel (H1) y el SHP (H2) en origen. Congelar hash de fuentes. | Este documento aprobado; fuentes con hash. | Firmas/OK del Responsable Técnico. |
| **1. Modelo y carga** | v3.16 / `rodal-v64` | Lector XLSX local (SheetJS) o JSON normalizado; parser Cuadro 3/6(2); motor de conciliación; objeto `nom`; aplicar agregados; wizard **Cargar SHP + NOM** e **Importar NOM**; reimportación idempotente; reporte de conciliación; migración v5→v6. | Cambios en `app.js`, `sw.js`, `vendor/xlsx/`, `styles.css`, `supabase/schema.sql` (columna `nom`), `README`/manual. | Prueba nueva `nom-import-test.mjs` (450/450, totales 3,928.64 ha, 93,323.475 + 6,716.070 m³, existencias 395,307.411, 2,108 no programados, claves decimales, H1/H2/H3, idempotencia). Regresiones: `shp-real-import-test.mjs`, `shp-real-quota-test.mjs`, `no-programado-test.mjs`, `anualidad-clave-test.mjs`, `anualidad-resumen-test.mjs`, `predio-flow-test.mjs`, `cloud-sync-test.mjs`, `resumen-libreta-test.mjs`. |
| **2. Visualización en campo** | v3.17 / `rodal-v65` | Popup enriquecido; pestaña **NOM** (quinta pestaña); tira NOM en Marqueo; contexto NOM en Resumen; badges de discrepancia; exportaciones CSV y detalle NOM; listado con tratamiento. | `app.js`, `styles.css`, `informe.html` (si se adelanta) | Pruebas: popup de programado con tratamiento/IC/existencias y sin la leyenda de no programado; popup de no programado intacto; pestaña NOM con 11 especies; CSV con columnas nuevas; `mapa-rodal-popup-gps-test.mjs`, `resumen-libreta-test.mjs`, `no-programado-test.mjs`, `descarga-githubpages-test.mjs`, `mapa-solape-programado-test.mjs`. Screenshots 412×915. |
| **3. Informe y nube** | v3.18 / `rodal-v66` | Sección NOM en `informe.html` y reportes por anualidad; columnas/vistas Supabase y RPC; actualización de `schema.sql`; documentación y ZIP. | `informe.html`, `supabase/schema.sql`, docs y copias de entrega | `cloud-sync-test.mjs` con `nom`; prueba de informe NOM; comparación de totales app–informe; verificación en vivo tras publicar. |
| **4. Filtros y mejoras** | v3.19 / `rodal-v67` | Filtro por tratamiento/estado NOM en mapa; alertas configurables; actualización anual de PMF (reimportar solo diferencias); exportación de conciliación desde el predio. | `app.js`, docs | Pruebas de filtros y de actualización anual. |

Proceso de entrega en cada fase (vigente): actualizar app, docs, caché, copias en
`Entrega-Documentacion/`, regenerar ZIP, commit y push a `main`, workflow de GitHub Pages,
y verificar sitio, versión visible, `sw.js` y pruebas de regresión.

---

## 9. Verificación y criterios de aceptación

### 9.1 Datos de control (fixtures)

Con el Excel y el SHP de muestra, la importación debe producir exactamente:

- 450 rodales con `nom`, 2,108 rodales no programados del SHP (sin `nom` y con `anualidad = 0`).
- Totales NOM: **3,928.64 ha**; pino **93,323.475 m³**; encino **6,716.070 m³**; total
  **100,039.545 m³**; existencias **395,307.411 m³**; residual **295,267.866 m³**.
- Por grupo de existencias: pino 332,952.063; hojosa 54,233.099; oconif 8,122.249 m³.
- Por anualidad: la tabla de la sección 2.4 (10 claves, 450 rodales).
- **Rodal 1012:** AC 2022; 7.80 ha; Selección; IC pino 17 %, encino 0 %; pino
  57.940 m³; encino 0; existencias 546.00 m³; posibilidad 57.94 m³; 3 especies de pino con
  cupo (ayacahuite 4.635, durangensis 30.129, teocote 23.176 m³). `supPoligonoHa` =
  8.962 ha.
- **Rodal 184:** AC `2017-2018` → `anualidad = 2017`; 13.43 ha; Selección; IC pino 27 %,
  encino 17 %; pino 298.837 m³; encino 46.036 m³.
- **Rodal 301:** el SHP trae `VOL_ENC = 0`; la app debe asignar encino del Cuadro 6
  (16.274 m³) y marcar discrepancia H2.
- **Rodal 29:** discrepancia H1; el cupo de encino debe ser 17.588 m³ (Cuadro 6), no
  41.514 (Cuadro 3); detalle de existencias de encino marcado *por verificar*.

### 9.2 Lista de comprobación manual

- [ ] La importación no cambia geometrías ni marqueos existentes.
- [ ] Los 450 rodales NOM quedan **programados** (volumen > 0 y anualidad > 0); la leyenda
      **No programado para aprovechamiento** aparece solo en los no programados.
- [ ] El popup de un rodal programado no contiene la leyenda de no programado.
- [ ] El popup muestra tratamiento, IC por género, existencias, posibilidad y especies con
      cupo; **Abrir marqueo** sigue condicionado a GPS dentro del polígono y se actualiza en
      vivo; el botón forzado sigue bloqueado.
- [ ] La pestaña **NOM** muestra las 11 especies de un rodal (p. ej. 1012) y el estado de
      conciliación.
- [ ] La tabla por anualidad muestra las 10 claves y la superficie/volumen conciliados.
- [ ] El control de cupo por clave, total y grupo se mantiene; si el oficio tiene otro
      cupo, se aplica la regla vigente de ajuste con observación y se conserva el original
      en `nom`.
- [ ] El respaldo JSON y Supabase conservan `nom`; el informe standalone lo lee.
- [ ] Reimportar el mismo Excel no duplica rodales ni duplica volúmenes.
- [ ] Sin conexión: la importación y la consulta funcionan (SheetJS local y datos en el
      dispositivo).

---

## 10. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Datos fuente con desalineaciones (H1, H2) | Precedencia definida y documentada; discrepancias visibles; insistir en corrección en origen; pruebas con los rodales 29, 301, 302. |
| Confundir superficie de corta con superficie del polígono | Campos separados (`superficieHa`/`supCortaHa` y `nom.supPoligonoHa`); etiquetas explícitas en ficha e informe. |
| Ajuste por cupo del oficio altera los volúmenes NOM | Se conserva el original en `nom`; estado `editado_manual`/`ajustado_por_cupo`; observación existente. |
| Peso del XLSX en el PWA / falta de librería | SheetJS local precacheada o JSON normalizado; prueba de cuota con 450 rodales + SHP; IndexedDB ya disponible. |
| Confusión de claves decimales | `claveRodal` como texto; pruebas con `185.1` y `205.1`. |
| Registros duplicados al reimportar | Actualización por clave (upsert), no inserción; aviso en claves duplicadas. |
| Edición manual posterior | `nom.estado = "editado_manual"` y comparación visible; no se borra la fuente. |
| Cambios de esquema en Supabase | `schema.sql` idempotente, columna `nom jsonb`, RPC actualizada, prueba de sincronización antes de publicar. |

---

## 11. Anexos

### Anexo A. Catálogo de especies y grupos de la app

| Especie (Cuadro 3) | Grupo de la app | Autorizado en Cuadro 6 (2) |
|---|---|---|
| *Pinus arizonica* | `pino` | Sí |
| *Pinus ayacahuite* | `pino` | Sí |
| *Pinus durangensis* | `pino` | Sí |
| *Pinus engelmanni* | `pino` | Sí |
| *Pinus leiophylla* | `pino` | Sí |
| *Pinus lumholtzzi* | `pino` | No (posibilidad 0) |
| *Pinus teocote* | `pino` | Sí |
| *Quercus sideroxyla* | `hojosa` | Sí |
| *Arbutus xalapensis* | `hojosa` | No |
| *Juniperus deppeana* | `oconif` | No |
| *Pseudotsuga menziessi* | `oconif` | No |

**Tratamientos:** normalizar sin distinguir mayúsculas ni acentos.

| Cuadro 6 (2) | SHP `TRAT_SILV` | App `tratamiento` |
|---|---|---|
| `Selección` | `selección` | `Selección` |
| `Aclareo 2` | `2do Aclareo` | `Aclareo 2` |
| `Aclareo 3` | `3er Aclareo` | `Aclareo 3` |
| `Aclareo 4` | `4to Aclareo` | `Aclareo 4` |

### Anexo B. Las 20 UMM con encino del Cuadro 3 desalineado (H1)

Valores de *Quercus sideroxyla* (m³ y %). La columna "C3" es lo que dice la fila del
Cuadro 3 con esa etiqueta; "C6" es lo que dice el Cuadro 6 (2) para esa misma UMM.

| UMM | IC C3 | IC C6 | Posibilidad C3 | Posibilidad C6 |
|---:|---:|---:|---:|---:|
| 29 | 18 | 17 | 41.514 | 17.588 |
| 30 | 17 | 17 | 17.588 | 33.652 |
| 31 | 17 | 12 | 33.652 | 7.903 |
| 67 | 12 | 12 | 7.903 | 8.247 |
| 76 | 12 | 0 | 8.247 | 0.000 |
| 77 | 0 | 13 | 0.000 | 27.275 |
| 78 | 13 | 0 | 27.275 | 0.000 |
| 85 | 0 | 12 | 0.000 | 8.356 |
| 89 | 12 | 18 | 8.356 | 29.102 |
| 90 | 18 | 24 | 29.102 | 35.148 |
| 91 | 24 | 24 | 35.148 | 32.241 |
| 92 | 24 | 12 | 32.241 | 8.333 |
| 97 | 12 | 0 | 8.333 | 0.000 |
| 98 | 0 | 12 | 0.000 | 9.596 |
| 100 | 12 | 19 | 9.596 | 22.064 |
| 101 | 19 | 15 | 22.064 | 27.353 |
| 103 | 15 | 22 | 27.353 | 37.314 |
| 104 | 22 | 12 | 37.314 | 8.671 |
| 105 | 12 | 25 | 8.671 | 147.204 |
| 110 | 25 | 18 | 147.204 | 41.514 |

La suma global de las 20 filas es la misma en C3 y C6 (6,716.07 m³ en total); se trata de
una permutación de filas, por lo que los totales no delatan el problema. El resto de UMM
(430) coincide.

### Anexo C. Los 6 rodales con encino del SHP desalineado (H2)

| Rodal | `VOL_ENC` SHP | Quercus C6 (2) | Observación |
|---:|---:|---:|---|
| 301 | 0.000 | 16.274 | valor de 301 ausente en el SHP |
| 302 | 16.27 | 62.018 | trae el valor de 301 |
| 303 | 62.02 | 78.451 | trae el valor de 302 |
| 305 | 78.45 | 68.786 | trae el valor de 303; el de 305 no aparece |
| 724 | 9.21 | 0.000 | valor sin respaldo en Cuadros 3 y 6 |
| 896 | 8.96 | 11.009 | no coincide |

Diferencias menores de *Pinus* del SHP (solo informativas, no bloquean): 579 (−0.203 m³),
650 (−0.100 m³), 834 (+0.017 m³). El SHP siempre es geometría.

### Anexo D. Extracto del contrato `rodal.nom` (ejemplo completo abreviado)

```json
{
  "nom": {
    "fuente": "Cuadros 3 y 6 NOM",
    "archivo": "Cuadros 3 y 6 de la NOM.xlsx",
    "sha256": "A780458DD1F1C5F9BF664F4452A39FF07797A7EDA00488E36E92B0F96076BFE1",
    "clave": "1012",
    "anualidadTexto": "2022",
    "supCortaHa": 7.8,
    "supPoligonoHa": 8.962,
    "tratamiento": "Selección",
    "generos": {
      "Pinus": { "autorizadoM3": 57.94, "icPct": 17, "tratamiento": "Selección" },
      "Quercus": { "autorizadoM3": 0, "icPct": 0, "tratamiento": "Selección" }
    },
    "especies": [
      { "nombre": "Pinus arizonica",   "grupo": "pino", "existenciasM3Ha": 0.00, "existenciasM3": 0.00,   "abM2Ha": 0.00, "icPct": 0.00,  "residualM3Ha": 0.00,  "residualAbM2Ha": 0.00, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Pinus ayacahuite",  "grupo": "pino", "existenciasM3Ha": 3.49, "existenciasM3": 27.22,  "abM2Ha": 0.42, "icPct": 17.03, "residualM3Ha": 2.90,  "residualAbM2Ha": 0.35, "posibilidadM3Ha": 0.59, "posibilidadM3": 4.64 },
      { "nombre": "Pinus durangensis", "grupo": "pino", "existenciasM3Ha": 22.68,"existenciasM3": 176.92, "abM2Ha": 2.74, "icPct": 17.03, "residualM3Ha": 18.82, "residualAbM2Ha": 2.27, "posibilidadM3Ha": 3.86, "posibilidadM3": 30.13 },
      { "nombre": "Pinus engelmanni",  "grupo": "pino", "existenciasM3Ha": 0.00, "existenciasM3": 0.00,   "abM2Ha": 0.00, "icPct": 0.00,  "residualM3Ha": 0.00,  "residualAbM2Ha": 0.00, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Pinus leiophylla",  "grupo": "pino", "existenciasM3Ha": 0.00, "existenciasM3": 0.00,   "abM2Ha": 0.00, "icPct": 0.00,  "residualM3Ha": 0.00,  "residualAbM2Ha": 0.00, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Pinus lumholtzzi",  "grupo": "pino", "existenciasM3Ha": 22.68,"existenciasM3": 176.92, "abM2Ha": 2.74, "icPct": 0.00,  "residualM3Ha": 22.68, "residualAbM2Ha": 2.74, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Pinus teocote",     "grupo": "pino", "existenciasM3Ha": 17.45,"existenciasM3": 136.09, "abM2Ha": 2.11, "icPct": 17.03, "residualM3Ha": 14.48, "residualAbM2Ha": 1.75, "posibilidadM3Ha": 2.97, "posibilidadM3": 23.18 },
      { "nombre": "Quercus sideroxyla","grupo": "hojosa","existenciasM3Ha": 2.10,"existenciasM3": 16.38,  "abM2Ha": 0.26, "icPct": 0.00,  "residualM3Ha": 2.10,  "residualAbM2Ha": 0.26, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Arbutus xalapensis", "grupo": "hojosa","existenciasM3Ha": 0.70,"existenciasM3": 5.46,  "abM2Ha": 0.19, "icPct": 0.00,  "residualM3Ha": 0.70,  "residualAbM2Ha": 0.19, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Juniperus deppeana","grupo": "oconif","existenciasM3Ha": 0.90,"existenciasM3": 7.02,  "abM2Ha": 0.30, "icPct": 0.00,  "residualM3Ha": 0.90,  "residualAbM2Ha": 0.30, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 },
      { "nombre": "Pseudotsuga menziessi","grupo": "oconif","existenciasM3Ha": 0.00,"existenciasM3": 0.00, "abM2Ha": 0.00, "icPct": 0.00,  "residualM3Ha": 0.00,  "residualAbM2Ha": 0.00, "posibilidadM3Ha": 0.00, "posibilidadM3": 0.00 }
    ],
    "totales": { "existenciasM3": 546.00, "posibilidadM3": 57.94, "residualM3": 488.06, "abM2": 68.25 },
    "estado": "conciliado",
    "discrepancias": []
  }
}
```

### Anexo E. Referencias de código para la implementación

| Punto | Archivo / función (v3.16) | Cambio previsto |
|---|---|---|
| Modelo del rodal | `forestal-pwa/app.js` · `normalize()` (≈451) | Aceptar `nom`, subir versión a 6 |
| Parsers | `app.js` · `normalizeGeoFeatures()` (≈7103), `parseShpBuffers()` (≈7222) | Mantener SHP; agregar parser XLSX y conciliación |
| Vista previa/importación | `app.js` · `renderGeoPreview()` (≈7342), `commitGeoImport()` (≈7750) | Wizard NOM con conciliación; reutilizar control de cupo |
| Cupo por clave | `app.js` · `rodalCupoHTML()`, `rodalExcessMessages()`, `yearControl()` (control de límites) | Sin cambios de regla; alimentar con `nom` |
| Ficha del rodal | `app.js` · `viewRodal()` (≈4819), `tabMarqueo()` (≈4886), `tabResumen()` (≈5062) | Nueva pestaña `nom`; tira NOM; contexto NOM |
| Popup del mapa | `app.js` · `popupHTML()` (≈6269), `popupGpsGateHTML()` (≈6251) | Filas NOM; conservar bloqueo GPS |
| Edición del rodal | `app.js` · `rodalForm()` (≈5817) | Resumen NOM de solo lectura; estado editado |
| Exportaciones | `app.js` · exportadores CSV (`export-csv`, `export-all-csv`) | Columnas NOM y CSV de especies |
| Informe | `forestal-pwa/informe.html` · `stats()` standalone | Sección NOM y totales |
| Estilos | `forestal-pwa/styles.css` | `.segmented.five`, tabla de especies, badges |
| Caché | `forestal-pwa/sw.js` · `CACHE` | Subir caché en cada fase; precachear `vendor/xlsx` |
| Supabase | `supabase/schema.sql` · `rodal_rodales`, RPC `rodal_sync` (≈1033) | Columna `nom jsonb` y RPC actualizada |

### Anexo F. Cómo citar la fuente en la app

En la interfaz y en los informes usar el nombre de la fuente tal cual:
"Cuadros 3 y 6 de la NOM (Programa de Manejo Forestal)" y, cuando aplique, el aviso de
la app: *"La información proviene del programa de manejo y debe cotejarse con el oficio de
autorización vigente."* No llamar "lotes" a los rodales; usar **rodal** y **UMM** como en
el expediente.

---

*Documento de procedimiento. No modifica la aplicación; la implementación se realizará por
fases conforme a la sección 8.*
