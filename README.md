# Rodal · Marqueo forestal

PWA instalable y **offline** para marqueo de árboles, importación de rodales y generación de
informes con enfoque MRV. Adaptación independiente del flujo de SiMarFor para Durango,
México.

> **No es software oficial de la SEMARNAT ni de SiMarFor.** Es una herramienta de apoyo.
> La información debe cotejarse con el programa de manejo y la autorización vigente.

---

## Inicio rápido

```powershell
cd "C:\TVH1\2026\Proyectos\17OpenCodeIA\1AppMarqueo\forestal-pwa"
python -m http.server 8123 --bind 127.0.0.1
```

Abre <http://127.0.0.1:8123>. Primer acceso: usuario **`admin`** y contraseña **`marqueo1`**.

Para publicar con HTTPS y configurar Supabase sigue
[`DESPLIEGUE-GITHUB-SUPABASE.md`](DESPLIEGUE-GITHUB-SUPABASE.md).

---

## Estructura

```text
1AppMarqueo/
├─ forestal-pwa/                 # aplicación PWA
├─ supabase/                     # esquema SQL, carga del oficio de ejemplo y Edge Function descargar-resolutivo
├─ informes/                     # plantillas y reportes de ejemplo
├─ Entrega-Documentacion/        # paquete documental fechado
├─ .github/workflows/pages.yml   # publicación en GitHub Pages
├─ MEMORIA-GESTION.md
├─ INFORME-MRV-SEMARNAT.md
├─ DESPLIEGUE-GITHUB-SUPABASE.md
├─ PASO-A-PASO-IMPLEMENTACION.md
├─ ANEXO-CAMPOS-IMPORTACION.md
└─ GUIA-DE-USO-Rodal.pptx
```

---

## Flujo principal

1. Ingresar con el usuario local (primer acceso `admin` / `marqueo1`).
2. Dar de alta el predio con **Desde oficio SEMARNAT** (QR, PDF o texto) o **Captura manual**. Ambos abren la misma ficha unificada: datos generales, límite del predio y oficio/autorización.
3. Importar el **límite del predio** en KML, KMZ, SHP o GeoJSON (o pegar sus vértices). El límite se guarda en el predio y se dibuja en el mapa.
4. Importar rodales desde KML, KMZ, SHP o GeoJSON (hay una plantilla shapefile descargable en la app) con:
   - número de rodal;
   - superficie;
   - volumen autorizado por especie;
   - existencias reales por especie;
   - **clave de anualidad** (año de inicio del periodo del oficio, por ejemplo 2026 para 01/07/2026–30/06/2027), que agrupa los rodales de ese año y controla que su suma no exceda el volumen autorizado del periodo.
5. Validar cada rodal contra la poligonal del oficio.
6. Descargar mapas sin conexión.
7. Marcar árboles por grupo, diámetro y altura.
8. Generar informes por rodal, marqueo parcial o anualidad.
9. Respaldar en JSON o Supabase.

---

## Documentación

| Documento | Contenido |
|---|---|
| [`PASO-A-PASO-IMPLEMENTACION.md`](PASO-A-PASO-IMPLEMENTACION.md) | Implementación de cero a campo |
| [`MEMORIA-GESTION.md`](MEMORIA-GESTION.md) | Memoria técnica y de gestión |
| [`GUIA-DE-USO-Rodal.pptx`](GUIA-DE-USO-Rodal.pptx) | Guía de uso en PowerPoint |
| [`INFORME-MRV-SEMARNAT.md`](INFORME-MRV-SEMARNAT.md) | Informe MRV |
| [`DESPLIEGUE-GITHUB-SUPABASE.md`](DESPLIEGUE-GITHUB-SUPABASE.md) | GitHub Pages y Supabase |
| [`ANEXO-CAMPOS-IMPORTACION.md`](ANEXO-CAMPOS-IMPORTACION.md) | Campos y alias KML/SHP |
| [`Entrega-Documentacion/`](Entrega-Documentacion/) | Paquete fechado para entregar |

---

## Funciones implementadas

- App móvil-first instalable y offline con indicador real **En línea / Sin conexión** en el encabezado.
- Acceso local por usuario antes de iniciar la app (primer acceso `admin` / `marqueo1`), con cierre de sesión en Ajustes.
- Portada con listado de predios y alta mediante **Desde oficio SEMARNAT** o **Captura manual**.
- **Ficha unificada de predio**: los datos leídos del QR, PDF o texto se prellenan en la misma ficha de la captura manual (datos generales, límite y oficio/autorización). Si se captura sin oficio, solo se guarda el predio.
- **Límite del predio** propio (KML, KMZ, SHP, GeoJSON o vértices pegados), independiente del polígono del oficio; se edita después y se dibuja en el mapa con el botón **Ver límite en mapa**.
- Carga de autorización por QR (con descarga directa del PDF oficial vía Edge Function), imagen, PDF o texto.
- Poligonal autorizada: superficie, vértices, mapa y KML.
- Importación KML/KMZ/SHP/GeoJSON con campos por especie y **plantilla shapefile** descargable desde la hoja de importación (`forestal-pwa/plantillas/plantilla_rodales_shp.zip`).
- Validación `dentro` / `parcial` / `fuera` contra la poligonal.
- Rodales fuera desactivados por defecto y confirmación explícita.
- Hasta cientos de rodales por anualidad y marqueos parciales.
- **Clave de anualidad por año**: se deriva del campo PERIODO (año de inicio, editable) y hereda a cada rodal; el control compara la suma del volumen asignado a los rodales y del volumen marcado contra el autorizado del periodo, **total y por grupo de especie**, con aviso de faltante por asignar y bloqueo al exceder.
- GPS con **coordenadas geográficas (latitud/longitud) y UTM (zona, este, norte)** visibles al activarlo, mapas satelitales offline y descarga recortada al polígono.
- Informe MRV por rodal, por marqueo y por anualidad, con el control de la clave de anualidad.
- Respaldo local y espacio de trabajo opcional en Supabase.
- Roles por espacio **Admin**, **Responsable Técnico** y **Auxiliar de campo**, con panel de control de usuarios y permisos por rol.
- Sincronización colaborativa con control de revisión: dos técnicos pueden marcar rodales
  distintos del mismo predio sin reemplazarse; los choques del mismo dato se resuelven
  eligiendo versión.

---

## Verificación

La versión documentada fue probada con KML y SHP, rodales dentro y fuera de la poligonal,
importación forzada, edición de existencias, reportes por rodal y anualidad, ficha
unificada de predio, importación de límite KML/SHP, límite visible en el mapa, lectura de
la plantilla shapefile, coordenadas GPS geográficas/UTM, clave de anualidad derivada del
periodo con control de volumen por grupo (total, faltante y bloqueo de exceso) y apertura
sin conexión. El esquema SQL se ejecutó en PostgreSQL (PGlite) y se probaron roles, conflictos
de revisión y mezcla de cambios concurrentes. El detalle está en
[`MEMORIA-GESTION.md`](MEMORIA-GESTION.md), sección 13.

---

## Aviso

La validación espacial es una comprobación geométrica de apoyo; no sustituye una
intersección catastral ni la revisión de la autoridad. Los casos limítrofes deben revisarse
en el mapa.
