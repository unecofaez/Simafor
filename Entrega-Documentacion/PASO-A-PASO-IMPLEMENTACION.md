# Paso a paso para implementar Rodal · Marqueo forestal

**Proyecto:** PWA offline para marqueo forestal, importación de rodales y validación contra la poligonal autorizada  
**Carpeta raíz:** `1AppMarqueo/`  
**Actualizado:** 14 de diciembre de 2026  
**Alcance:** instalación local, publicación en GitHub Pages, Supabase, carga del oficio, importación KML/SHP, validación, mapas offline, marqueo e informes.

> Herramienta independiente de apoyo. **No es un formato oficial de la SEMARNAT ni SiMarFor.**

---

## 0. Resultado esperado

Al terminar tendrás:

1. La PWA instalable y funcionando sin conexión.
2. La autorización SEMARNAT cargada y vinculada a un predio.
3. Los rodales importados con **número**, **superficie**, **volumen autorizado por especie** y **existencias reales por especie**.
4. Cada rodal validado como `dentro`, `parcial` o `fuera` de la poligonal del oficio.
5. Mapas satelitales descargados para la zona de trabajo.
6. Marqueo capturado por árbol y reportes MRV por rodal, marqueo parcial o anualidad.
7. Respaldo local y, opcionalmente, sincronización con Supabase.

### Estructura de la carpeta

```text
1AppMarqueo/
├─ forestal-pwa/                 # aplicación
├─ supabase/
│  ├─ schema.sql
│  └─ carga_autorizacion_quebrada_cebollas.sql
├─ informes/                     # plantillas y ejemplos
├─ Entrega-Documentacion/        # documentos para entregar
├─ .github/workflows/pages.yml   # publicación automática
├─ MEMORIA-GESTION.md
├─ INFORME-MRV-SEMARNAT.md
├─ DESPLIEGUE-GITHUB-SUPABASE.md
├─ PASO-A-PASO-IMPLEMENTACION.md # este documento
└─ GUIA-DE-USO-Rodal.pptx
```

---

## 1. Requisitos

| Requisito | Detalle |
|---|---|
| Navegador | Chrome, Edge o Safari actualizado |
| Python | 3.10 o superior, solo para servir la app en local |
| Cuenta GitHub | Para publicar con HTTPS |
| Cuenta Supabase | Opcional, para respaldo en la nube |
| Teléfono | GPS y espacio libre para mapas offline |
| Conexión | Necesaria para instalar, actualizar y descargar teselas |

> El GPS solo funciona en `localhost` o en HTTPS. Abrir el archivo con doble clic no habilita GPS ni service worker.

---

## 2. Revisar la carpeta y ejecutar en local

Abre PowerShell en la carpeta raíz del proyecto:

```powershell
cd "C:\TVH1\2026\Proyectos\17OpenCodeIA\1AppMarqueo"
```

> Si mueves la carpeta a otro disco o equipo, cambia solo esa ruta. La app usa rutas
> relativas y no depende de la ubicación.

Verifica que existan los archivos principales:

```powershell
Get-ChildItem forestal-pwa
Test-Path forestal-pwa\app.js
Test-Path supabase\schema.sql
```

Inicia el servidor local:

```powershell
cd forestal-pwa
python -m http.server 8123 --bind 127.0.0.1
```

Abre:

```text
http://127.0.0.1:8123
```

### Lista de comprobación local

- [ ] La app abre y muestra “Rodal · Marqueo forestal”.
- [ ] El menú **Predios** muestra los predios de ejemplo.
- [ ] En **Ajustes** se ven los grupos de especie (Pino, Otras coníf., Hojosas).
- [ ] La consola del navegador no muestra errores.
- [ ] El service worker queda registrado y la caché `rodal-v38` aparece en DevTools → Application → Cache Storage.

---

## 3. Publicar en GitHub Pages

### 3.1 Crear el repositorio

1. Entra a <https://github.com> → **New repository**.
2. Nombre sugerido: `Simafor`.
3. Visibilidad: **Public**.
4. No agregues README ni licencia: ya están en el proyecto.
5. Crea el repositorio.

### 3.2 Subir el proyecto

Desde `1AppMarqueo`:

```powershell
git init
git add forestal-pwa supabase informes .github .gitignore `
        README.md MEMORIA-GESTION.md INFORME-MRV-SEMARNAT.md `
        DESPLIEGUE-GITHUB-SUPABASE.md PASO-A-PASO-IMPLEMENTACION.md `
        ANEXO-CAMPOS-IMPORTACION.md GUIA-DE-USO-Rodal.pptx `
        Entrega-Documentacion
git commit -m "Rodal: PWA de marqueo con importacion y validacion"
git branch -M main
git remote add origin https://github.com/unecofaez/Simafor.git
git push -u origin main
```

> No subas `AppMarqueo1` ni respaldos personales. El archivo `.gitignore` ya los excluye.

### 3.3 Activar Pages

1. GitHub → **Settings** → **Pages**.
2. En **Build and deployment**, selecciona **GitHub Actions**.
3. En **Actions**, espera a que termine el flujo **Publicar PWA en GitHub Pages**.
4. Abre la URL publicada: `https://unecofaez.github.io/Simafor/`.

El flujo `.github/workflows/pages.yml` publica únicamente `forestal-pwa`.

### 3.4 Instalar en el teléfono

1. Abre la URL de Pages en Chrome o Safari.
2. Menú → **Instalar app** o **Agregar a pantalla de inicio**.
3. Ábrela una vez con conexión para llenar la caché.
4. Activa modo avión y confirma que abre sin señal.

---

## 4. Configurar Supabase (opcional)

Sin Supabase la app funciona completa en local. Supabase agrega respaldo y sincronización.

### 4.1 Crear el proyecto

1. Entra a <https://supabase.com> y crea un proyecto.
2. Espera a que termine la provisión.
3. Ve a **Project Settings → API** y copia:
   - **Project URL**
   - **anon public key**

### 4.2 Ejecutar el esquema

1. En Supabase abre **SQL Editor → New query**.
2. Copia completo `supabase/schema.sql`.
3. Ejecuta **Run**. Debe terminar sin errores.

> Si ya existía una versión anterior, vuelve a ejecutar el script completo. Es idempotente y agrega:
> `nombre`, `existencias`, `exist_total` y `validacion` a `rodal_rodales`, además de las tablas de autorizaciones, sin borrar datos.

### 4.3 Conectar la app

Antes de conectar, crea el usuario de campo en **Authentication → Users → Add user** y marca
**Auto Confirm User**. La app no tiene pantalla de registro: usa correo y contraseña de ese
usuario.

Edita `forestal-pwa/cloud-config.json`:

```json
{
  "url": "https://TU-PROYECTO.supabase.co",
  "key": "TU_CLAVE_ANON_PUBLICA",
  "workspace": "principal"
}
```

También puedes configurarlo desde **Ajustes → Nube** dentro de la app. La clave `anon` es pública; la seguridad real la da RLS por usuario.

> **La URL no lleva `/rest/v1/`.** Debe ser `https://TU-PROYECTO.supabase.co`. Si pegas
> `https://TU-PROYECTO.supabase.co/rest/v1/`, la app falla con
> `Invalid path specified in request URL`. La versión actual corrige ese sufijo sola,
> pero es mejor escribirla bien desde el inicio.

> Para leer o escribir datos también debes **Iniciar sesión** con un usuario creado en
> **Authentication → Users**. Sin sesión, Supabase responde `permission denied` por el RLS.

### 4.4 Verificar

- [ ] La app muestra la nube conectada.
- [ ] La URL del proyecto no incluye `/rest/v1/` y la sesión está iniciada.
- [ ] **Subir** genera un snapshot.
- [ ] **Bajar de la nube** recupera los datos.
- [ ] En Supabase, `rodal_rodales` tiene las columnas nuevas.
- [ ] La vista `rodal_rodales_v` muestra `existencias`, `exist_total` y `validacion`.

### 4.5 Cargar el oficio de ejemplo (opcional)

Ejecuta `supabase/carga_autorizacion_quebrada_cebollas.sql` en el SQL Editor.
Corresponde al ejido **Quebrada de Cebollas**, Santiago Papasquiaro, Durango.

---

## 5. Cargar la autorización SEMARNAT

La autorización define la poligonal y los cupos. Es el primer paso real del flujo.

1. Abre la app → **Autorización SEMARNAT**.
2. Elige una vía:
   - **Cámara:** escanea el QR del oficio (jsQR, local).
   - **Imagen:** carga una foto del QR.
   - **PDF:** descarga el oficio y cárgalo (pdf.js extrae el texto).
   - **Texto:** pega el contenido si el PDF es un escaneo.
3. Revisa los campos extraídos:
   - predio, municipio, estado y titular;
   - oficio, bitácora, fecha y vigencia;
   - turno, ciclo, sistema silvícola y método;
   - superficies y volumen total;
   - anualidades y volumen por especie;
   - vértices de la poligonal.
4. Corrige lo necesario y guarda.

> Los vértices del oficio se interpretan como **UTM en metros**, zona **13N** por defecto, y se convierten a WGS84. La zona es editable en la ficha.

### Verificar la poligonal

- [ ] La ficha muestra la superficie calculada (ej. 14,046.79 ha).
- [ ] **Ver en el mapa** dibuja la poligonal con vértices numerados.
- [ ] **Descargar KML** genera el archivo.
- [ ] La vigencia y el volumen coinciden con el oficio.

---

## 6. Crear o vincular el predio

1. **Predios → +** para crear uno nuevo, o abre uno existente.
2. Si creaste el predio antes de la autorización, usa **Vincular autorización**.
3. La relación se guarda en ambos sentidos:
   - `predio.autorizacionId`
   - `autorizacion.predioId`

Antes de importar, confirma en la tarjeta del predio:

- [ ] Autorización vinculada.
- [ ] Poligonal visible en el mapa.
- [ ] Volumen de la anualidad correcto.
- [ ] Botón **Validar rodales** disponible.

---

## 7. Importar rodales KML o SHP

### 7.1 Formatos admitidos

| Formato | Entrada |
|---|---|
| KML | `.kml` |
| KMZ | `.kmz` |
| Shapefile | `.zip` con `.shp`, `.shx`, `.dbf`, `.prj`; o archivos sueltos |
| GeoJSON | `.geojson`, `.json` |

### 7.2 Campos que reconoce

| Dato | Alias habituales |
|---|---|
| Número de rodal | `NUMERO`, `NUM_RODAL`, `No. Rodal`, `RODAL`, `CLAVE`, `ID` |
| Nombre | `NOMBRE`, `NAME`, `DESCRIPCION` |
| Superficie | `SUPERFICIE`, `SUP_HA`, `AREA_HA`, `HECTAREAS` |
| Autorizado pino | `VOL_AUT_PINO`, `AUT_PINO`, `PINO_AUT`, `VOLUMEN AUTORIZADO PINO` |
| Autorizado otras | `VOL_AUT_OCONIF`, `AUT_OCON`, `OTRAS`, `CONIFERAS` |
| Autorizado hojosas | `VOL_AUT_HOJOSA`, `AUT_HOJ`, `HOJOSAS`, `LATIFOLIADAS` |
| Existencias pino | `EXIST_PINO`, `PINO_EXIST`, `VOL_REAL_PINO`, `EXISTENCIAS REALES PINO` |
| Existencias otras | `EXIST_OCONIF`, `EXIST_OCON`, `VOL_REAL_OCONIF` |
| Existencias hojosas | `EXIST_HOJOSA`, `EXIST_HOJ`, `VOL_REAL_HOJOSA` |
| Intensidad | `INTENSIDAD`, `INT_PCT` |
| Totales | `VOL_AUT`, `AUTORIZADO`, `EXISTENCIAS`, `VOL_REAL` |

Los nombres se comparan sin distinguir mayúsculas, acentos ni separadores. Los campos DBF
truncados a 10 caracteres se reconocen con alias cortos.

### 7.3 Procedimiento

1. Abre el predio → **Importar KML/SHP**.
2. Elige los archivos.
3. Selecciona el predio destino (o crea uno nuevo).
4. Pulsa **Analizar archivo**.
5. Revisa la vista previa:
   - N.º de rodal.
   - Superficie.
   - Volumen autorizado por grupo.
   - Existencias reales por grupo.
   - Intensidad.
   - Etiqueta de validación.
6. Corrige cualquier valor.
7. Desmarca los rodales que no quieras importar.
8. Pulsa **Importar seleccionados**.

### Reglas de decisión

1. Si hay valores por especie, se usan directamente.
2. Si solo hay un total autorizado, se asigna a **Pino** y se redistribuye en la vista previa.
3. Si solo hay un total de existencias, se asigna a **Pino** y se redistribuye.
4. Si no hay superficie, se calcula del polígono.
5. Si la superficie declarada es más de 8 veces la del polígono, se usa la del polígono.
6. Si hay duplicados de número, la app agrega un sufijo para no sobrescribir.

---

## 8. Validar los rodales contra la poligonal

La validación corre automáticamente al analizar el archivo si el predio tiene autorización.

| Estado | Significado | Comportamiento |
|---|---|---|
| `dentro` | Todos los vértices y el centroide caen dentro | Se importa activado |
| `parcial` | Solo una parte de los vértices cae dentro | Se importa con advertencia |
| `fuera` | Ningún vértice ni el centroide cae dentro | Se desactiva; requiere confirmación |
| `sin_autorizacion` | El predio no tiene poligonal | Se importa sin validar |

### Revalidar

1. Abre el predio.
2. Pulsa **Validar rodales**.
3. Revisa el resumen: dentro, parciales, fuera.
4. Corrige geometría o excluye los rodales fuera.

> Es una prueba geométrica de punto en polígono sobre vértices y centroide. No sustituye una
> intersección catastral ni un levantamiento topográfico. Los casos limítrofes deben revisarse
> en el mapa.

### Si un rodal queda fuera

1. Vuelve a la revisión y desmárcalo.
2. O corrige el archivo de origen y reproyecta a WGS84.
3. O confirma **Importar de todos modos** bajo tu responsabilidad.

---

## 9. Descargar mapas sin conexión

1. Abre **Mapa** o **Predio → Ver mapa**.
2. Pulsa **Descargar zona**.
3. Elige el nivel:
   - rápido;
   - detalle;
   - máximo.
4. Define el margen de navegación.
5. Descarga con Wi-Fi.

Si hay poligonal autorizada, las teselas se recortan al contorno del oficio; no solo al
rectángulo envolvente. La descarga se reanuda si se interrumpe.

Antes de salir:

- [ ] Los rodales y la poligonal se ven en el mapa.
- [ ] La zona se descargó completa.
- [ ] La app abrió una vez sin señal.
- [ ] Hay respaldo JSON y batería suficiente.

---

## 10. Marcar en campo

1. Entra al predio y abre el rodal.
2. Crea un **marqueo parcial** o usa **Todo el rodal**.
3. Elige el grupo de especie.
4. Toca la categoría diamétrica.
5. Toca la categoría de altura.
6. El volumen se calcula automáticamente.
7. La marca guarda GPS si estás dentro del rodal.
8. Usa **Revertir último** si hay un error.

Controles disponibles:

- volumen marcado vs. autorizado;
- porcentaje del cupo;
- existencias reales;
- número de árboles;
- intensidad aplicada;
- avance por grupo.

---

## 11. Generar informes

### Por rodal

**Rodal → Resumen → Informe SEMARNAT / MRV**.

### Por marqueo parcial

**Rodal → Marqueos → Gestionar → Ver informe**.

### Por anualidad

**Predio → Reporte de anualidad 2026**.

El informe incluye:

1. Portada e identificación.
2. Datos generales.
3. Volumen autorizado, existencias reales y marcado por grupo.
4. Matriz Ø × altura.
5. Gráficas.
6. MRV, cadena de custodia y firmas.
7. Croquis.
8. Respaldo de la autorización SEMARNAT.
9. Anexos.

Se guarda como PDF A4 con **Imprimir / Guardar PDF**. Funciona sin conexión porque
`informe.html` está en la caché.

---

## 12. Respaldo, actualización y recuperación

### Respaldo

1. **Ajustes → Respaldo**.
2. Descarga el JSON.
3. Guárdalo con fecha: `respaldo-rodal-2026-12-14.json`.

### Actualizar la app

1. Abre la app con conexión.
2. Deja que el service worker renueve la caché.
3. No borres los datos del sitio.
4. Si hay cambios de versión, recarga una vez.

### Recuperar en otro equipo

1. Instala o abre la app.
2. **Ajustes → Restaurar respaldo**.
3. Selecciona el JSON.
4. Verifica predios, rodales, marcas y autorizaciones.

> Nunca borres los datos del sitio sin haber exportado el respaldo.

---

## 13. Lista de verificación final

### Oficina

- [ ] Autorización cargada y revisada.
- [ ] Predio creado o vinculado.
- [ ] Poligonal visible y con superficie correcta.
- [ ] Rodales importados con número, superficie, autorizado y existencias.
- [ ] Rodales fuera revisados o excluidos.
- [ ] Reporte de anualidad generado y revisado.
- [ ] Respaldo JSON descargado.

### Campo

- [ ] App instalada.
- [ ] Mapas offline descargados.
- [ ] GPS probado.
- [ ] Marqueo capturado por grupo, diámetro y altura.
- [ ] Volumen marcado dentro del cupo.
- [ ] Informe del marqueo generado.
- [ ] Respaldo del día guardado.

### Nube (si se usa)

- [ ] `cloud-config.json` con URL y clave.
- [ ] `schema.sql` ejecutado.
- [ ] Sincronización probada.
- [ ] Columnas de existencias y validación presentes.
- [ ] RLS activo.

---

## 14. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| No abre el GPS | HTTP o archivo local | Usa `localhost` o HTTPS |
| No se lee el QR | Foto borrosa o QR pequeño | Usa Imagen o carga el PDF |
| El PDF no llena la ficha | Escaneo sin texto | Pega el texto en la pestaña Texto |
| Rodales fuera de lugar | SHP sin `.prj` o otra proyección | Incluye `.prj` o reproyecta a WGS84 |
| Campos vacíos | Nombres de columna distintos | Corrige en la vista previa o usa un alias |
| Rodal marcado “fuera” | Polígono fuera del oficio | Revisa el mapa, corrige o excluye |
| No hay mapas offline | Teselas no descargadas | Descarga la zona con Wi-Fi |
| No aparece el informe | Bloqueador de ventanas | Permite ventanas emergentes |
| La nube no sincroniza | URL/clave o RLS | Revisa configuración y sesión |
| Faltan columnas nuevas | Esquema anterior | Vuelve a ejecutar `schema.sql` |

---

## 15. Orden recomendado de implementación

```text
1. Ejecutar en local y probar
2. Publicar en GitHub Pages
3. Configurar Supabase (opcional)
4. Cargar la autorización
5. Crear o vincular el predio
6. Importar rodales y validar
7. Descargar mapas offline
8. Marcar en campo
9. Generar informes
10. Respaldar y archivar
```

Cada paso debe quedar verificado antes de avanzar. Si algo falla, respalda primero y corrige
después.
