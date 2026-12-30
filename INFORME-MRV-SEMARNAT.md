# Informe de marqueo con enfoque MRV (SEMARNAT Durango)

Este documento describe el **formato institucional de informe de marqueo** que acompaña a la
app `Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado`, pensado para integrar documentación forestal ante la
delegación de la SEMARNAT en Durango.

**Actualización:** 20 de diciembre de 2026 · incluye importación KML/SHP (también el
shapefile real `pmf_rodal_utm`) con número de rodal, volumen autorizado y existencias reales
por especie, clasificación silvícola, control por clave de anualidad, tabla y reporte
comparativo por anualidad contra el oficio y validación contra la poligonal.

> **Aviso importante.** Es una herramienta **independiente de apoyo al trámite**. No es un
> formato oficial de la SEMARNAT, no sustituye los formatos que la autoridad solicite y no
> acredita por sí mismo la verificación. No debe presentarse como software oficial
> (SiMarFor, SEMARNAT u otro). La información debe cotejarse con el programa de manejo y
> con la autorización vigente.

## Entregables

| Archivo | Qué es | Uso |
|---|---|---|
| `informes/Informe_MRV_SEMARNAT_Durango.xlsx` | Formato institucional en Excel, llenado con datos reales de **Comunidad La Soledad (Tepehuanes, Durango)**, anualidad 2025 | Plantilla base para el expediente |
| `informes/Informe_MRV_SEMARNAT_Durango.pdf` | Vista previa imprimible del mismo libro (8 páginas) | Revisión rápida / impresión |
| `informes/croquis_plantilla.png` | Croquis cartográfico en blanco para insertar el polígono del rodal | Anexo de la plantilla |
| `informes/croquis_rodal.png` | Croquis de ejemplo generado con datos de la app | Demostración |
| `forestal-pwa/informe.html` | **Informe vivo** generado desde los datos reales de la app (polígono, GPS, marcas y MRV) | Imprimir o guardar como PDF por rodal |

El Excel es la **plantilla institucional** (datos reales de La Soledad como ejemplo de
llenado); el HTML es el **informe operativo** que se produce automáticamente para cualquier
rodal capturado en la aplicación.

## Cómo se genera el informe vivo

1. Abre la app y entra a un predio → rodal.
2. Elige el **marqueo parcial** en la barra superior (o “Todo el rodal”).
3. Ve a la pestaña **Resumen**.
4. Pulsa **“Informe SEMARNAT / MRV”**. Se abre `informe.html` en una pestaña nueva con el
   predio, rodal y marqueo seleccionados.
5. En la barra superior puedes cambiar entre anualidad, rodal y marqueos parciales.
6. Pulsa **“Imprimir / Guardar PDF”** y elige *Guardar como PDF* (A4).

Para el consolidado de una anualidad, entra al predio y pulsa **“Reporte de anualidad”**:
se abre `informe.html?predio=…&anualidad=…` con todos los rodales de ese año.

Para el **reporte comparativo por anualidad** (todas las claves del predio), entra al
predio y pulsa **“Reporte comparativo por anualidad”** en la sección **Resumen por
anualidad** o el botón de resumen de la barra del mapa: se abre
`informe.html?predio=…&anualidades=1` con la tabla resumen del oficio vs. rodales
importados, una sección por anualidad (comparativo por grupo y resumen de cada rodal) y el
respaldo de la autorización.

El informe funciona **sin conexión**: `informe.html` se guarda en la caché del service
worker y toma los datos de `localStorage` (`rodal.marqueo.v1`).

## Importación de rodales y existencias reales

Una vez creado o vinculado el predio, los rodales se pueden importar desde **KML, KMZ,
shapefile o GeoJSON**. La vista previa reconoce:

- **Número de rodal** (`NUMERO`, `NUM_RODAL`, `RODAL`, `CLAVE`…).
- **Superficie** (`SUPERFICIE`, `SUP_HA`, `AREA_HA`…), o se calcula del polígono.
- **Volumen autorizado por especie** (`VOL_AUT_PINO`, `AUT_PINO`, `PINO_AUT`…).
- **Existencias reales por especie** (`EXIST_PINO`, `EXIST_OCONIF`, `EXIST_HOJOSA`,
  `VOL_REAL_PINO`…).
- **Intensidad** (`INTENSIDAD`, `INT_PCT`).

Si el archivo sólo trae totales, se asignan a Pino y se pueden redistribuir antes de
importar. Los campos se guardan en `rodal.autorizado` y `rodal.existencias`; el informe
muestra ambas columnas y la diferencia contra el volumen marcado.

El **shapefile real del programa de manejo** (`pmf_rodal_utm`) se reconoce sin renombrar
columnas: `VOL_PINO` se asigna a Pino, `VOL_ENC` a Hojosas y el remanente
`VOL_TOTAL − VOL_PINO − VOL_ENC` a Otras coníferas. Cada polígono se agrupa por
`ANUALIDAD` (un archivo con 2017–2026 se importa en una sola operación), las filas sin
volumen o con `ANUALIDAD = 0` se excluyen por defecto y, si se incluyen manualmente, quedan
como **No programado para aprovechamiento** (anualidad 0, solo visualización sin captura de
marqueo; el informe del rodal muestra la leyenda). La vista previa es paginada. La
clasificación `CLAS_SUP`, `TRAT_SILV`, `SUBCLAS` y `NSUP` se conserva en el rodal
(`clasSup`, `tratamiento`, `subclas`, `nsup`); `TRAT_SILV` también se infiere al catálogo
`tratamientoSilvicola` y el rodal guarda su `metodoManejo` (MMOBI, MDS, SICODESI, SICOSUP,
etc.), que el informe muestra en portada y sección 1. Antes de confirmar, el control compara los
volúmenes importados con el cupo autorizado de **cada clave**, total y por grupo: muestra
el faltante por asignar y, si alguna excede, genera una **observación** y al importar toma
el límite autorizado ajustando proporcionalmente los volúmenes de los rodales para
continuar; la observación queda en el rodal y en la autorización.

Si el predio tiene una **poligonal autorizada**, cada rodal se valida contra ella antes de
importar. Los rodales **fuera** de la poligonal se desactivan por defecto; importarlos
requiere una confirmación explícita. El resultado queda en `rodal.validacion` y puede
recalcularse desde **Predio → Validar rodales**.

## Autorización SEMARNAT y datos del oficio

La app puede leer el QR del oficio resolutivo y llenar automáticamente la ficha de
autorización (**Inicio → + → Desde oficio SEMARNAT**). El QR solo contiene el enlace al
PDF oficial; como el servidor de SEMARNAT no permite leerlo desde la app, el flujo es:
leer el QR → descargar el oficio → cargarlo en la pestaña **PDF** (o pegar el texto).

La ficha guarda oficio, bitácora, fecha, vigencia, turno, ciclo, sistema silvícola, método,
superficies, volumen total, responsable técnico, registro forestal, martillo, monograma,
código de identificación, especies, normas, áreas segregadas, vértices y las 20 filas de
volumen por anualidad con su **clave de anualidad** (año de inicio del periodo). El **texto
completo del oficio** también queda almacenado.

Cuando el predio está vinculado a una autorización:

- La portada y la sección 1 muestran oficio, vigencia y volumen autorizado para la
  clave de anualidad del informe.
- Se agrega la hoja **“Respaldo de la autorización SEMARNAT”** con la tabla completa de
  volúmenes por clave/anualidad (la clave del informe aparece resaltada).
- El consolidado de anualidad incluye la misma hoja, la tabla **Control de la clave de
  anualidad** (autorizado, asignado en rodales, marcado y faltante por grupo) y compara el
  volumen marcado con el volumen autorizado del oficio.

El oficio de ejemplo (Ejido Quebrada de Cebollas, Santiago Papasquiaro) está precargado en
`supabase/carga_autorizacion_quebrada_cebollas.sql`; el detalle operativo está en
`DESPLIEGUE-GITHUB-SUPABASE.md` (sección B.2.1).

## Estructura del formato

Ambos entregables comparten el mismo orden institucional:

1. **Portada** — identificación del aprovechamiento, indicadores clave, contenido y aviso.
2. **Datos generales** — predio, municipio, estado, anualidad, rodal, superficies,
   intensidad, centroide, volumen autorizado y datos del conjunto marcado.
3. **Volumen autorizado y productos** — control por grupo de especie (autorizado,
   existencias reales, marcado), distribución por producto y resumen del marqueo.
4. **Matriz Ø × altura** — número de árboles y volumen por celda, totales por diámetro y por
   altura.
5. **Gráficas** — distribución diamétrica, de altura, volumen por diámetro y pastel de
   productos.
6. **MRV** — indicadores de calidad, cadena de custodia, lista de verificación y firmas.
7. **Croquis** — polígono, marcas GPS, centroide, norte y escala gráfica. Si el rodal aún
   no tiene geometría, se dibuja la **poligonal autorizada** que viene en el oficio
   (vértices UTM convertidos a WGS84).
8. **Respaldo de la autorización SEMARNAT** — ficha del oficio vinculado, superficies,
   vigencia, especies, normas, áreas segregadas y tabla de volúmenes por
   clave/anualidad, con la clave del informe resaltada. Aparece cuando el predio tiene una
   autorización cargada.
9. **Anexos** — metodología, marco legal referencial, glosario y control documental.

### Alcances del informe vivo

- **Rodal completo**: todas las marcas del rodal.
- **Marqueo parcial**: solo las marcas de una campaña, brigada o fecha, con su nombre y folio.
- **Anualidad**: consolidado de todos los rodales del predio en una clave de anualidad; incluye
  tabla por rodal, control de la clave por grupo (autorizado, asignado, marcado y faltante),
  distribución por grupo/producto, gráficas, MRV y croquis con todos los polígonos.
  Está pensado para predios con cientos de rodales (hasta ~300 por anualidad) y se genera
  desde el botón **“Reporte de anualidad”** del predio.
- **Comparativo por anualidad**: todas las claves del predio con la tabla resumen del
  oficio vs. rodales importados (oficio, rodales, superficie, asignado, diferencia, marcado
  y estado), sección por anualidad con comparativo por grupo y resumen de cada rodal, y
  respaldo de la autorización SEMARNAT. Se genera desde **“Reporte comparativo por
  anualidad”**.

## Correspondencia con las plantillas de origen

Las cinco plantillas de marqueo de **Comunidad La Soledad, Tepehuanes, Durango** se
resumieron en estos bloques:

| Plantilla original | Dónde queda en el nuevo formato |
|---|---|
| Datos generales (predio, municipio, UMM, anualidad, oficio, propietario, técnico) | Portada y sección 1 |
| Volumen autorizado por especie / UMM y superficies | Sección 2-A |
| Distribución de productos (primario, secundario, celulósicos, desperdicios) | Sección 2-B (en la app: productos configurables por rango de Ø) |
| Matriz de categorías diamétricas × altura con árboles y volumen | Sección 3 |
| Totales y remoción promedio | Sección 2-C y 3 |
| Firmas (elaboró / revisó / autorizó) | Sección 5-C |

### Datos de referencia usados en el Excel

- Predio: **Comunidad La Soledad**, Tepehuanes, Durango · anualidad **2025**.
- Autorización: oficio **SG/130.2.2.2/001907/18**, 11/07/2018; superficie **477.72 ha**.
- UMM: **100119, 100118, 100116, 100115, 100607, 100114**.
- Volumen autorizado **Pinus spp.: 7 485.300 m³**.
- Marqueo: **1 555 árboles**, **2 024.505 m³**, **128.54 ha** marcadas, remoción **15.67 m³/ha**.
- Productos: primario 59.3 %, secundario 26.1 %, celulósicos 8.4 %, desperdicios 6.2 %.
- Periodo de marqueo: **12 y 13 de abril de 2025**.

La matriz del Excel reproduce las filas de diámetro 15–100 cm y las columnas de altura
10–45 m; solo las alturas 15, 20 y 25 m tienen datos en las plantillas originales.

## Lógica MRV

El bloque MRV no inventa datos: calcula indicadores a partir del conjunto de marcas y marca
explícitamente lo que falta por integrar.

| Indicador | Cálculo | Criterio |
|---|---|---|
| Registros de marqueo | nº de marcas | > 0 |
| Volumen marcado | Σ volumen por árbol | ≤ volumen autorizado |
| Avance del volumen | volumen marcado / autorizado | ≤ 100 % |
| Superficie del rodal | del polígono o captura | polígono válido |
| Remoción promedio | volumen / superficie | referencia del programa |
| Cobertura GPS | marcas con lat/lng / total | ≥ 95 % |
| Precisión GPS media | promedio de `acc` | ≤ 10 m |
| Integridad del conjunto | SHA-256 de las marcas (o FNV-1a si no hay `crypto.subtle`) | huella verificable |
| Duplicados | marcas idénticas repetidas | 0 |
| Consistencia volumétrica | marcado ≤ autorizado | sí |
| Periodo | fecha mínima–máxima de las marcas | dentro de vigencia |
| Densidad | árboles / superficie | referencia |

La **cadena de custodia** se arma con la primera y la última marca, el cálculo automático
del volumen, la generación del informe y los pendientes (firma y entrega). La **lista de
verificación** cubre polígono, base individual, GPS, ecuación de volumen, control
volumétrico, productos, especies/tratamiento, fauna, firmas e integridad digital.

### Qué queda “por integrar”

Las plantillas originales solo traen tablas resumen: **no** contienen coordenadas GPS por
árbol, sello de tiempo ni huella digital. Por eso el Excel marca esos campos como *por
integrar*. Al capturar el marqueo con la app (que sí registra lat/lng, precisión, fecha y
huella), el informe vivo los completa y el MRV pasa de *parcial* a *cumple*.

## Metodología de volumen

```
V = (π / 4) · (D / 100)² · H · f
```

- `D`: diámetro normal (cm), medido a 1.30 m.
- `H`: altura total (m).
- `f`: coeficiente mórfico del grupo (en la app: pino 0.50, otras coníferas 0.46, hojosas 0.42).

Desde la versión 3.28 el predio puede usar además **modelos SiBiFor** vinculados por su
**UMAFOR** y la especie capturada (Schumacher-Hall `V = β0·Dn^β1·H^β2`; Vf de fuste y, si
no hay, Vta total árbol). Para la **UMAFOR 1005** se incluyen los 16 modelos Vf/Vta de 8
especies publicados por Quiñonez-Barraza (INIFAP, 2015). El informe muestra la UMAFOR y el
método de cálculo usados (fórmula + coeficiente o modelos SiBiFor); si la especie no tiene
modelo aplicable se usa la fórmula con el coeficiente del grupo. En el trámite definitivo
se sustituye por la **tabla de volumen oficial** del género si el programa de manejo la
establece útil.

El informe muestra el **método de manejo** y el **tratamiento silvícola** del rodal
(`metodoManejo`, `tratamientoSilvicola`), base técnica del marqueo según SiPlaFor y la
NOM-152-SEMARNAT-2006. La guía de campo resume métodos y tratamientos en **Guía → Manejo
forestal**.

## Limitaciones y buenas prácticas

- El formato **no es oficial**; consérvalo como apoyo y usa los formatos que la autoridad
  pida para la entrega.
- Revisa que la anualidad, el volumen autorizado y las UMM coincidan con la autorización
  vigente antes de firmar.
- Calcula y anota la huella SHA-256 del archivo final; el informe vivo ya muestra la del
  conjunto de marcas.
- Anexa fotografías de campo (inicio, árbol marcado, martillo, cierre) con fecha y
  coordenadas cuando estén disponibles.
- El croquis del HTML es ilustrativo; para el expediente anexa el plano cartográfico oficial
  con escala y acotaciones.

## Reproducir el Excel

El libro se genera con `openpyxl` (gráficas nativas, sin dependencias de matplotlib) a partir
de los datos de La Soledad. El script de construcción vive en el entorno de trabajo
(`build_informe_xlsx.py`) y requiere:

```powershell
pip install openpyxl pillow
python build_informe_xlsx.py
```

Para revisar la paginación en PDF se puede usar LibreOffice en modo headless:

```powershell
soffice --headless --convert-to pdf:calc_pdf_Export --outdir informes informes\Informe_MRV_SEMARNAT_Durango.xlsx
```
