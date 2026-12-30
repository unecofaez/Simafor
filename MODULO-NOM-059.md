# Módulo NOM-059-SEMARNAT-2026 · norma amigable, especies, fichas y match territorial

**Fecha de incorporación:** 28 de diciembre de 2026  
**Estado:** implementado y validado en la versión **3.17** de `forestal-pwa`, vigente en la versión **3.30** (caché `controlforestal-v78`)  
**Fuente normativa:** `forestal-pwa/Samples/2026_12_21_MAT_semarnat.doc` — NOM-059-SEMARNAT-2026, *Protección Ambiental-Especies Nativas de México de flora y fauna silvestres-Categorías de riesgo y especificaciones para su inclusión, exclusión o cambio* (SEMARNAT).  
**Fuente de coincidencias por entidad:** API pública de GBIF (registros de México con `country=MX`, faceta `stateProvince`) y API de categoría UICN de GBIF, consultadas el 28 de diciembre de 2026.  
**Carácter:** herramienta independiente de apoyo. **No es un formato ni software oficial de la SEMARNAT, CONAFOR ni SiMarFor.** El texto oficial del DOF es la referencia legal.

---

## 1. Propósito y alcance

La versión **3.17** incorpora **NOM-059** como cuarta sub-pestaña de **Biodiversidad**, junto a **Registros**, **Guía** y **Territorio**. El módulo permite:

- Consultar la **norma completa en formato amigable**: qué es, las cuatro categorías de riesgo (E, P, A, Pr), cómo se integra la Lista de Especies en Riesgo, los dos métodos MER (Anexos I y II), los cambios de la edición 2026, el texto íntegro de los apartados normativos, transitorios, anexos, considerandos y prefacio, y las **362 referencias bibliográficas** con buscador.
- Explorar **toda la Lista de Especies en Riesgo 2026**: **2,759 taxa** con búsqueda por nombre común o científico, filtros por grupo, categoría, entidad y endemicidad, y paginación.
- Abrir una **ficha NOM** para cada taxón: categoría y definición, datos taxonómicos, nombres comunes, sinónimos, autoridad, endemicidad, categoría UICN global, **zonas con registros públicos en México (GBIF)**, **referencias de la NOM** relacionadas y, cuando existe, una **ficha regional ampliada**.
- Hacer el **match territorial** por entidad (Chihuahua, Durango y Sinaloa): especies listadas con registros en cada estado, regiones y ANP de referencia del acervo local y fichas regionales destacadas.
- **Cruzar la Guía de campo (26 especies)** con la Lista 2026: cada ficha de la guía muestra ahora su categoría NOM-2026 con precisión de alcance (especie, subespecie o no listada) y un botón para abrir la ficha NOM.

No hay cambios en el esquema de datos, en `localStorage`, en el respaldo JSON ni en Supabase: el módulo es un acervo de consulta **estático y offline**.

---

## 2. La Lista 2026 en cifras

| Dato | Total |
|---|---:|
| Taxa listados | **2,759** |
| Probablemente extinta en el medio silvestre (E) | 47 |
| En peligro de extinción (P) | 599 |
| Amenazada (A) | 943 |
| Sujeta a protección especial (Pr) | 1,170 |
| Endémicas de México | 1,620 |
| Referencias bibliográficas (apartado 9) | 362 |

| Grupo | Taxa | E | P | A | Pr | Endémicas |
|---|---:|---:|---:|---:|---:|---:|
| Hongos | 53 | 0 | 18 | 29 | 6 | 24 |
| Plantas | 1,067 | 8 | 248 | 362 | 449 | 687 |
| Invertebrados | 70 | 1 | 27 | 29 | 13 | 42 |
| Peces | 227 | 14 | 96 | 73 | 44 | 144 |
| Anfibios | 188 | 0 | 17 | 42 | 129 | 140 |
| Reptiles | 466 | 0 | 30 | 158 | 278 | 302 |
| Aves | 404 | 16 | 106 | 134 | 148 | 134 |
| Mamíferos | 284 | 8 | 57 | 116 | 103 | 147 |

Subgrupos de plantas: Briofitas 6, Pteridofitas 31, Gimnospermas 89, Angiospermas 941. Subgrupos de invertebrados: Crustáceos 17, Moluscos 17, Insectos 13, Cnidarios 12, Arácnidos 8, Equinodermos 2, Merostomados 1.

---

## 3. Acceso e interfaz

### 3.1 Barra de Biodiversidad

- La barra de sub-pestañas queda: **Registros · Guía · Territorio · NOM-059**.
- La sub-pestaña **NOM-059** está disponible sin predios ni rodales.
- El botón flotante **+** se oculta en NOM-059 (es una sección de consulta).
- Dentro de NOM-059 hay un selector de tres vistas: **La norma · Especies · Zonas**.

> Desde la versión 3.25 la barra principal tiene seis accesos (**Predios, Marqueo, Mapa, Biodiversidad, Guía, Ajustes**); **Biodiversidad** es la cuarta pestaña, **Marqueo** es el nuevo menú de ruta y campo, y **SiBiFor** vive desde la v3.28 en **Guía** (hoy quinta pestaña; antes en Ajustes).

### 3.2 Vista «La norma»

1. **Hero**: título, propósito, cifras (2,759 taxa, 4 categorías, 362 referencias), fecha de publicación (21 de diciembre de 2026), vigencia (180 días naturales tras su publicación en el DOF) y accesos directos a *Explorar especies* y *Match territorial*.
2. **En 30 segundos**: resumen de qué es la norma y para qué sirve, con cuatro tarjetas clave (norma y Lista separadas; 8 grupos biológicos; 4 categorías; 2 métodos de evaluación).
3. **Las 4 categorías de riesgo**: acordeones E, P, A y Pr con el conteo de la Lista 2026, la definición normativa y la regla de asignación (puntaje MER o vías directas).
4. **¿Cómo se integra la Lista?**: propuestas abiertas, expediente completo (5.7.1 a 5.7.4), nivel taxonómico, evaluación del riesgo, revisión y publicación (plazos), exclusión y cambios taxonómicos.
5. **¿Cómo se evalúa el riesgo?**: acordeones para el **Anexo I** (fauna, hongos e invertebrados: criterios A–D con sus niveles y puntajes; 12–14 = P, 10–11 = A, Pr argumentada, E justificada) y el **Anexo II** (plantas: criterios normalizados y tabla de categorías con vías directas).
6. **Cambios clave de la edición 2026**: nombre y Lista separada, ajustes a 5.2/5.5/5.7/5.7.3/5.10, 6.3.6 y apartado 8, desincorporación del Anexo III de 2010, nueva Lista y datos del proceso.
7. **En campo y en trámites**: recomendaciones prácticas (observar y documentar, registrar en Rodal, no suponer la categoría, aprovechamiento y manejo conforme al numeral 4, requisitos para proponer cambios).
8. **Texto completo de la norma**: 12 acordeones (apartados 1–8, 10, transitorios y anexos I–II) con resumen amigable, definiciones (21 términos), tabla del Anexo II y texto íntegro desplegable de cada apartado.
9. **Bibliografía de la NOM**: 362 referencias con buscador (autor, tema, año) y paginación de 20 en 20.
10. **Considerandos** y **Prefacio** completos, y tarjeta de fuente y aviso.

### 3.3 Vista «Especies»

- **Buscador** (`#nom-search`) sin distinción de acentos ni mayúsculas, con ordenamiento por relevancia (coincidencia exacta, prefijo, nombre común, nombre científico).
- **Filtros**: grupo (8 grupos con conteos), categoría (E/P/A/Pr con conteos), zona (Todo México, Chihuahua, Durango, Sinaloa) y **Solo endémicas**.
- **Lista** paginada de 30 en 30 con tarjetas: insignia de categoría, nombre común, nombre científico, grupo · subgrupo · familia, etiqueta *Endémica* y chips de entidades de la región SMO con registros. Botón **Mostrar más**.
- La tarjeta abre la **ficha NOM**; el enlace *Ir a Zonas* lleva al match territorial.

### 3.4 Ficha NOM

- Cabecera con nombre común capitalizado, nombre científico, grupo y subgrupo.
- **Banner de categoría** con insignia E/P/A/Pr, nombre de la categoría, definición normativa y etiquetas (grupo, NOM-2026, *Endémica de México*, UICN global cuando GBIF la reporta).
- Aviso **Aplica a** cuando la norma lista solo una población o subespecie (p. ej. *Pinus flexilis* var. *reflexa*, *Ursus americanus* subsp. *eremicus*).
- **Ficha regional ampliada** (21 especies): resumen, rasgos de identificación, hábitat, piso altitudinal y ambientes, posible coincidencia regional, regiones y ANP de referencia, situación y categoría, qué hacer en campo.
- **Ficha técnica**: nombre común (lista completa), nombre científico, autoridad, familia, género, especie/infraespecie, grupo, categoría, endemismo y sinónimos desplegables.
- **Zonas con registros en México**: chips por entidad con número de registros públicos GBIF, destacando Chihuahua, Durango y Sinaloa; nota de que es apoyo de consulta y no distribución potencial oficial. En taxa infraespecíficos se advierte que los registros de GBIF corresponden al nombre base de la especie.
- **Referencias de la NOM**: hasta 5 visibles y el resto desplegable; combina las referencias de la ficha regional, las del grupo/subgrupo/familia y las que mencionan el género o el epíteto en el apartado 9.
- **Acciones**: *Registrar avistamiento* (solo aves, mamíferos y reptiles; abre el formulario compartido de fauna con grupo y especie precargados), *Ficha de campo* (si la especie está en la guía de 26) y *Cerrar*.

### 3.5 Vista «Zonas» (match territorial)

- Selector de entidad: **Chihuahua**, **Durango** y **Sinaloa** con el número de especies listadas (nivel especie) con registros públicos.
- Tarjetas de resumen: especies con registros en la entidad, endémicas de México y registros públicos totales; chips de categoría (E/P/A/Pr) con conteos por entidad.
- **Alcance del match:** solo taxa a nivel de especie. Las subespecies y variedades no se cuentan por separado en Zonas ni muestran chips de entidad en la lista general; su ficha NOM muestra los registros del nombre base con la advertencia correspondiente.
- **Fichas regionales destacadas** de la entidad (carrusel horizontal).
- **Regiones y ANP de referencia** de la entidad (acordeones del acervo local) con municipios, ambientes, fichas regionales NOM de la región y especies de la guía de campo.
- **Listado** de todas las especies listadas con registros en la entidad, con búsqueda y filtro de categoría, paginado de 30 en 30.
- **Guía de campo (26 especies) frente a la NOM 2026**: cruce que resume 7 especies listadas a nivel de especie, 9 solo en alguna subespecie o población y 10 no listadas; cada nombre abre su ficha NOM.
- Acceso directo a **Territorio** para coordenadas DMS/UTM, especies probables y pisos altitudinales.

---

## 4. Integración con la Guía de campo (26 especies)

- `nomGuiaInfo(sp)` cruza el nombre científico de la guía con la Lista 2026 y distingue tres alcances:
  - **Especie**: 7 casos — Oso negro (P), Tejón (A), Ardilla de Arizona (A), Víbora de cascabel (Pr), Coralillo (A), Lagartija de collar (A), Culebra de agua (A).
  - **Solo infraespecie o población**: 9 casos — Carpintero bellotero (subsp. *angustifrons*, Pr), Búho cornudo (subsp. *mayensis*, A), Halcón cola roja (subsp. *fumosus* y *socorroensis*, Pr), Paloma de collar (subsp. *vioscae*, Pr), Lobo mexicano (subsp. *baileyi*, P), Venado bura (subsp. *cerrosensis*, P y *sheldoni*, A), Coatí (subsp. *nelsoni*, A), Liebre de California (subsp. *insularis*, *magdalenae* y *xanti*, Pr), Culebra chirrionera (subsp. *variolosus*, A).
  - **No listada**: 10 casos — Guajolote silvestre, Trogón elegante, Correcaminos norteño, Chara verde, Puma, Coyote, Zorra gris, Venado cola blanca, Jabalí y Lagartija espinosa de Clark.
- La tarjeta de la guía muestra una etiqueta NOM-2026 compacta (o ninguna si no está listada); la ficha de la guía conserva su arte y datos de campo, añade una caja **NOM-059-SEMARNAT-2026** con el alcance y un botón que abre la ficha NOM o, si hay varias subespecies listadas, una hoja con las coincidencias.
- La búsqueda de la guía incluye el texto de la categoría NOM-2026.
- Se actualizó la nota de la ficha: el estado NOM corresponde a la Lista 2026 y el estado UICN es global (puede no coincidir con el nacional).

---

## 5. Datos y procedencia

### 5.1 Archivos offline nuevos

| Archivo | Contenido | Tamaño aprox. |
|---|---|---:|
| `forestal-pwa/nom059-2026-norma.js` | `NOM_NORMA`: metadatos, resumen amigable, categorías, 12 apartados con texto íntegro, 21 definiciones, tabla del Anexo II, 362 referencias, considerandos y prefacio | 186 KB |
| `forestal-pwa/nom059-2026-especies.js` | `NOM_ESTADOS` (32 entidades), `NOM_ESPECIES` (2,759 taxa con estados GBIF e IUCN), `NOM_META` (conteos), `NOM_FICHAS` (21 fichas regionales) | 1.52 MB |

Ambos se cargan como scripts clásicos antes de `app.js` y se precachean en el service worker (`controlforestal-v78`; introducidos en `rodal-v65`). No requieren red.

### 5.2 Extracción de la norma

- El `.doc` oficial se convirtió con LibreOffice a DOCX y se parseó con `python-docx`.
- Se extrajeron las **9 tablas** (1 de categorías del Anexo II y 8 de la Lista: Hongos, Plantas, Invertebrados, Peces, Anfibios, Reptiles, Aves y Mamíferos).
- Se normalizaron casos especiales de columnas (p. ej. *Lepus altamirae*, *Halodule wrightii*, notas de poblaciones incrustadas) y se limpiaron espacios y saltos de línea.
- Se conservaron **todos** los campos de la Lista: familia, género, especie, categoría infraespecífica, nombre infraespecífico, autoridad, sinonimia, nombres comunes, distribución (endémica) y categoría de riesgo.
- La bibliografía se separó en 362 entradas numeradas (9.1 a 9.362), corrigiendo erratas de numeración del documento (9,254; 9. 347; 9.53,).

### 5.3 Match territorial con GBIF

- Para los **2,673 nombres base** únicos de la Lista se consultó `species/match` de GBIF. Cuando no hubo coincidencia exacta se reintentaron sinónimos de la propia NOM (41 taxa recuperados).
- Para cada taxón aceptado se consultaron los registros de México (`country=MX`) y se agregaron por `stateProvince`, normalizando variantes de nombre a las 32 entidades. También se consultó la categoría UICN global.
- **Cobertura:** 2,664 nombres base con coincidencia (99.7 %); 9 sin coincidencia en GBIF: *Hymenocallis durangensis*, *Gonolobus leotzinii*, *Matelea lilliputiana*, *Salvia guadajarensis*, *Ankylocythere barbouri*, *Pyrgulopsis minkleyi*, *Amerana draytonii*, *Kinosternon vogti* y *Abronia cunemica*.
- **Resultado por entidad (especies con al menos un registro):** Chihuahua 368, Durango 366, Sinaloa 364. Registros públicos agregados: 46,404; 25,910 y 56,350, respectivamente. El conteo es a nivel de especie; las subespecies y variedades no se suman por separado (su ficha muestra los registros del nombre base).
- **Advertencia:** los registros de GBIF son observaciones públicas y pueden contener errores de identificación, sesgos de muestreo o proceder de nombres base para taxa infraespecíficos. Se muestran como **coincidencias de consulta**, no como distribución potencial oficial ni como un mapa de presencia verificada. Para decisiones de manejo o trámites, verificar con SNIB-Enciclovida, CONABIO, CONANP y la autoridad ambiental.

### 5.4 Fichas regionales ampliadas (21)

Oso negro (*Ursus americanus*), Lobo gris mexicano (*Canis lupus* subsp. *baileyi*), Berrendo (*Antilocapra americana*), Bisonte americano (*Bison bison*), Borrego cimarrón (*Ovis canadensis*), Jaguar (*Panthera onca*), Ocelote (*Leopardus pardalis*), Tigrillo (*Leopardus wiedii*), Quetzal orejón (*Euptilotis neoxenus*), Loro corona lila (*Amazona finschi*), Águila real (*Aquila chrysaetos*), Cascabel de cola negra (*Crotalus molossus*), Coralillo (*Micruroides euryxanthus*), Ajolote tarahumara (*Ambystoma rosaceum*), Rana de la Sierra Madre Occidental (*Lithobates sierramadrensis*), Lagartija nocturna de la Sierra Madre Occidental (*Xantusia sanchezi*), Pinabete de Chihuahua (*Picea chihuahuana*), Biznaga lanuda de Durango (*Coryphantha durangensis*), Peyote (*Lophophora williamsii*), Lirio araña de Durango (*Hymenocallis durangensis*) y Pino torcido (*Pinus flexilis* var. *reflexa*).

Cada ficha regional se elaboró a partir de la categoría y datos de la NOM, la bibliografía de la norma y el acervo local de ambientes, pisos altitudinales y regiones/ANP. Las especies *Lithobates sierramadrensis*, *Xantusia sanchezi* e *Hymenocallis durangensis* usan coincidencia regional curada (Durango/Sinaloa o Durango), porque GBIF no tiene registros confiables en la región.

---

## 6. Permisos y uso

- La consulta de NOM-059 está disponible para **todos los roles**, sin conexión y sin predios.
- *Registrar avistamiento* usa el formulario compartido de fauna, abierto a todos los roles (incluido Auxiliar de campo). No crea ni modifica predios, rodales, configuración ni parámetros.
- No hay acciones de captura para plantas, hongos, peces, anfibios o invertebrados desde la ficha NOM; solo consulta y, si aplica, enlace a la ficha de campo.

---

## 7. Límites y uso responsable

- **Resumen y fichas de apoyo:** el texto del DOF es la referencia legal. La app no sustituye trámites, dictámenes, autorizaciones ni verificaciones de la autoridad.
- **Estatus por especie vs. infraespecie:** una especie puede no estar listada y sí una subespecie o población (p. ej. Carpintero bellotero, Venado bura, Liebre de California). La app distingue el alcance.
- **Zonas:** los registros GBIF no equivalen a distribución potencial oficial y pueden estar incompletos o contener errores; se declara en cada lista y ficha.
- **Fichas regionales:** son resúmenes curados de apoyo; no sustituyen guías especializadas, inventarios ni monitoreos.
- **Actualizaciones:** la Lista de Especies en Riesgo se publica por acuerdo independiente de la Semarnat y se actualiza cada tres años (o antes). La app debe regenerarse si cambia la Lista o la norma.
- **No es software oficial** de la SEMARNAT, CONAFOR ni SiMarFor.

---

## 8. Verificación

- Pruebas automatizadas en navegador (Edge/Playwright, 412 × 915, `serviceWorkers: 'block'`):
  - 4 sub-pestañas de Biodiversidad; NOM-059 abre sin predios; hero con 2,759 taxa, 4 categorías y 362 referencias.
  - Conteos de la Lista: E 47, P 599, A 943, Pr 1,170; 1,620 endémicas; 12 apartados; 362 referencias en 20 en 20 con buscador.
  - Filtros de grupo/categoría/zona/endémicas; búsqueda con orden por relevancia ("oso negro" → Oso negro primero); paginación de 30 en 30.
  - Ficha NOM de Oso negro: banner P, ficha regional ampliada, estados con Chihuahua/Durango/Sinaloa, referencias de la NOM, *Registrar avistamiento* precarga fauna (mamífero, avistamiento, "oso negro") y *Ficha de campo*.
  - Zonas: Chihuahua 368, Durango 366, Sinaloa 364 especies (nivel especie); fichas destacadas y regiones/ANP cambian por entidad; búsqueda "jaguar" → Jaguar; ficha con registros en Sinaloa; filtros de categoría y limpieza.
  - Guía: Oso negro se muestra como especie (P) con enlace a ficha NOM; Carpintero bellotero como solo subespecie (Pr) y abre la ficha de *Melanerpes formicivorus* subsp. *angustifrons*; Puma no listada.
  - Sin desbordes horizontales ni errores JS/consola.
- Regresión: `biodiversidad-test.mjs`, `biodiversidad-guia-test.mjs` (actualizado a 4 sub-pestañas y texto NOM 2026), `net-test.mjs`, `sibifor-test.mjs`, `no-programado-test.mjs` y `resumen-libreta-test.mjs` en verde.

---

## 9. Referencias de código

| Punto | Ubicación |
|---|---|
| Datos de la norma | `forestal-pwa/nom059-2026-norma.js` (`NOM_NORMA`) |
| Lista, zonas GBIF y fichas regionales | `forestal-pwa/nom059-2026-especies.js` (`NOM_ESPECIES`, `NOM_ESTADOS`, `NOM_META`, `NOM_FICHAS`) |
| Sub-pestaña NOM | `app.js`: `BIO_TABS`, `bioNomHTML()`, `nomSegHTML()`, `nomNormaHTML()`, `nomEspeciesHTML()`, `nomZonasHTML()` |
| Ficha NOM | `app.js`: `nomFichaHTML()`, `nomFichaZonasHTML()`, `nomFichaRegionalHTML()`, `nomFichaRefsHTML()`, `openNomFicha()` |
| Match y referencias | `app.js`: `nomFiltered()`, `nomZoneFiltered()`, `nomRefsFor()`, `nomGuiaInfo()`, `nomGuiaBoxHTML()` |
| Acciones | `app.js` `onAction`: `nom-open`, `nom-view`, `nom-grupo`, `nom-cat`, `nom-zona`, `nom-endemic`, `nom-clear`, `nom-more`, `nom-ficha`, `nom-guia-open`, `nom-registrar`, `nom-zona-estado`, `nom-zona-cat`, `nom-zona-clear`, `nom-zona-more`, `nom-bib-more`, `nom-bib-clear` |
| Entradas | `#nom-search`, `#nom-zone-search`, `#nom-biblio-search` |
| Estilos | `styles.css` · bloque `NOM-059-SEMARNAT-2026` |
| Caché | `sw.js` · `CACHE = 'controlforestal-v78'` |
| Pruebas | `test_nom_ui.mjs` (navegador, 412 × 915) |
