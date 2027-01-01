# Módulo de criterios de conservación y protección (AVC y franjas)

**Fecha de incorporación:** 1 de enero de 2027  
**Estado:** implementado y validado en la versión **3.54** (caché `controlforestal-v102`)  
**Ámbito:** `forestal-pwa/app.js` (lectura KML/KMZ, distancia y buffer, aviso de marqueo), `forestal-pwa/styles.css`, `forestal-pwa/index.html`, `forestal-pwa/sw.js`.

---

## 1. Qué hace

Permite cargar **dos archivos KML/KMZ independientes por predio**, **después de validar el shape de rodales**:

1. **Atributos de Alto Valor de Conservación (AVC)**.
2. **Franjas de protección**.

Al abrir el **marqueo** de un rodal, la app revisa si algún criterio está **dentro del rodal** o a una distancia de **≤ 50 m** (buffer) y muestra un aviso visible para **aplicar los criterios de Conservación y Protección** antes de marcar. El aviso indica cuántos AVC y franjas se detectaron, el nombre de cada criterio y si está dentro del rodal o a qué distancia (en metros).

---

## 2. Flujo de uso

1. Importar los rodales (shape) y vincular el oficio/poligonal del predio.
2. En la ficha del predio pulsar **Validar rodales**.
3. En la hoja **Validar rodales**, sección **Criterios de conservación y protección**, cargar por separado:
   - **Cargar KML/KMZ de AVC** (Atributos de Alto Valor de Conservación).
   - **Cargar KML/KMZ de franjas de protección**.
4. Cada carga muestra en pantalla el número de elementos leídos y el nombre del archivo; se puede **Quitar** un KML sin afectar al otro.
5. La ficha del predio conserva la tarjeta **Criterios de conservación y protección** con el estado de ambos archivos para reemplazarlos o quitarlos.
6. Al abrir un rodal (**Predio → Rodal → Marqueo**) o en la vista **Marqueo** con el rodal seleccionado, aparece el recuadro:

   > **Aplicar criterios de Conservación y Protección**
   > Se detectaron *N* Atributos de Alto Valor de Conservación y *M* Franjas de protección en el rodal *X* o a ≤ 50 m (buffer). Recuerda aplicar los criterios de Conservación y Protección antes de marcar.

   Se listan hasta 5 criterios con su tipo, nombre y ubicación (`dentro del rodal` o `a X m`). Si no hay criterios dentro del rodal ni en el buffer, no se muestra aviso.

---

## 3. Formatos KML/KMZ admitidos

- `.kml` y `.kmz` (el KMZ debe contener un `.kml`).
- Geometrías: `Polygon`, `MultiPolygon`, `LineString`, `MultiLineString`, `Point`, `MultiPoint` y `MultiGeometry` (se recorre cada geometría).
- Un `Placemark` puede contener varias geometrías; cada una se conserva como un elemento.
- Nombre del criterio: etiqueta `<name>` del `Placemark`; si falta, `AVC n` o `Franja n`. Se guarda además `<description>` y los campos `ExtendedData` (`Data/value`, `SimpleData`) como propiedades.
- Si el KML no tiene `Placemark`, se leen directamente las geometrías del documento.
- Coordenadas en longitud, latitud (grados decimales, WGS84); se ignora la altitud.
- Un KML sin geometrías válidas o con error de formato muestra un aviso y no modifica lo ya cargado.

---

## 4. Detección espacial y buffer de 50 m

- El rodal se toma de `r.geometria` (polígono o multipolígono del shape).
- **Dentro del rodal:** si algún vértice o punto del criterio cae dentro del polígono del rodal (`pointInGeometry`), o si el polígono del criterio contiene un vértice del rodal, o si sus segmentos se cruzan.
- **Fuera del rodal:** se calcula la distancia mínima entre los segmentos del criterio y los del rodal. Para el cálculo local se proyectan las coordenadas a metros con una aproximación equirectangular usando la latitud media del rodal (`111 320 m/grado` en longitud por `cos(lat)` y `110 540 m/grado` en latitud). La distancia es suficientemente exacta para el buffer de 50 m de un rodal.
- Se avisa cuando la distancia es **≤ 50 m** (con una tolerancia de 0.01 m). El buffer es configurable en `p.criterios.bufferM` y por defecto es **50**.
- Antes de calcular se descartan criterios cuyo rectángulo envolvente no toca el área expandida del rodal (buffer + margen), para mantener el rendimiento con KML grandes.
- Los resultados se memorizan por predio/rodal/versión de criterios/geometría y se invalidan al cargar o quitar un KML.

---

## 5. Modelo de datos y persistencia

Los criterios se guardan dentro del predio, en la propiedad `p.criterios`:

```json
{
  "bufferM": 50,
  "avc": {
    "archivo": "avc.kml",
    "actualizado": "2027-01-01T12:00:00.000Z",
    "features": [
      {
        "type": "Feature",
        "properties": { "nombre": "Bosque relictual AVC", "descripcion": "..." },
        "geometry": { "type": "Polygon", "coordinates": [[[...]]] }
      }
    ]
  },
  "franjas": {
    "archivo": "franjas.kml",
    "actualizado": "2027-01-01T12:00:00.000Z",
    "features": [ { "type": "Feature", "properties": { "nombre": "Franja quebrada" }, "geometry": { "type": "LineString", "coordinates": [[...]] } } ]
  }
}
```

- `normalize()` conserva `p.criterios` al cargar el respaldo local.
- Al guardar un KML se actualiza solo el tipo correspondiente (`avc` o `franjas`) y se conserva el otro; **Quitar** elimina únicamente ese tipo. Si ambos quedan vacíos, `p.criterios = null`.
- El respaldo local (localStorage o IndexedDB), el snapshot de `rodal_sync` y la mezcla de la nube conservan el objeto completo porque viaja dentro del predio. `buildManifest()` incluye `criterios` en el hash del predio para que un cambio de KML se detecte y sincronice.
- **No requiere cambios en `supabase/schema.sql`** (los predios se guardan como JSON dentro del snapshot).
- Al no tener geometría propia de sincronización por feature, el predio se mezcla como una unidad de "datos generales" (igual que su polígono y demás atributos).
- Permisos: solo administrador, responsable técnico, root o el creador del predio pueden cargar o quitar criterios (`canEditPredio`). Los demás roles ven el estado y el aviso de marqueo, pero no los controles de carga.

---

## 6. Interfaz

- **Hoja Validar rodales:** bloque **Criterios de conservación y protección** con los dos cargadores separados, visible después de calcular la validación de rodales.
- **Ficha del predio:** tarjeta `Criterios de conservación y protección` con estado de validación de rodales, archivo cargado, número de elementos, fecha y botones de carga/quitado.
- **Rodal → Marqueo** y **vista Marqueo:** recuadro de alerta (`role="alert"`, `#rodal-criterios-alerta`) con el recordatorio de Conservación y Protección y el detalle de criterios encontrados.
- Los estilos están en `styles.css` (`.criteria-card`, `.criteria-grid`, `.criteria-item`, `.criteria-alert`).

---

## 7. Validación

- `criterios-conservacion-v354-test.mjs` (nueva, Edge/Playwright 412×915): carga de los 2 KML desde la hoja Validar rodales, 2 elementos AVC (polígonos) y 2 franjas (líneas), buffer 50 m, persistencia tras recargar, aviso al abrir el marqueo con 1 AVC dentro del rodal y 1 franja a 39.4 m, exclusión de criterios lejanos, rodal lejano sin aviso, aviso en la vista Marqueo, quitado de AVC conservando franjas, sin errores de consola.
- Regresiones en verde: `landuse-predio-v353-test.mjs`, `geoportal-capas-test.mjs`, `control-usuarios-local-test.mjs`, `control-usuarios-cloud-test.mjs`, `roles-panel-test.mjs`, `predio-multipoligono-test.mjs`, `marqueo-captura-campo-test.mjs`, `cloud-sync-test.mjs`, `no-programado-test.mjs`, `permiso-modificacion-test.mjs`, `ajustes-panel-test.mjs`, `net-test.mjs`, `sibifor-test.mjs`.
- Versión 3.54: `app.js?v=3.54`, `styles.css?v=3.54` y demás assets `?v=3.54`; caché `controlforestal-v102`.

---

## 8. Límites conocidos

- La distancia usa una aproximación planar local; es adecuada para buffers de 50 m en predios de extensión normal. No sustituye un análisis geodésico de precisión catastral.
- Se evalúan geometrías vectoriales (polígonos, líneas y puntos). Las capas raster, imágenes satelitales o WMS no se cargan como KML de criterios.
- El KML se guarda íntegro dentro del predio; archivos muy grandes pueden acercarse al límite de `localStorage` (la app usa entonces el respaldo IndexedDB).
- El aviso es informativo y no bloquea la captura de marcas; el brigadista debe aplicar los criterios de Conservación y Protección.
