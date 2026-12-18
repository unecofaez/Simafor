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

1. Cargar la autorización SEMARNAT por QR, PDF o texto.
2. Crear o vincular el predio.
3. Importar rodales desde KML, KMZ, SHP o GeoJSON con:
   - número de rodal;
   - superficie;
   - volumen autorizado por especie;
   - existencias reales por especie.
4. Validar cada rodal contra la poligonal del oficio.
5. Descargar mapas sin conexión.
6. Marcar árboles por grupo, diámetro y altura.
7. Generar informes por rodal, marqueo parcial o anualidad.
8. Respaldar en JSON o Supabase.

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
- Portada con listado de predios y alta mediante **Desde oficio SEMARNAT** o **Captura manual**.
- Carga de autorización por QR (con descarga directa del PDF oficial vía Edge Function), imagen, PDF o texto.
- Poligonal autorizada: superficie, vértices, mapa y KML.
- Importación KML/KMZ/SHP/GeoJSON con campos por especie.
- Validación `dentro` / `parcial` / `fuera` contra la poligonal.
- Rodales fuera desactivados por defecto y confirmación explícita.
- Hasta cientos de rodales por anualidad y marqueos parciales.
- GPS, mapas satelitales offline y descarga recortada al polígono.
- Informe MRV por rodal, por marqueo y por anualidad.
- Respaldo local y espacio de trabajo opcional en Supabase.
- Roles **Administrador** y **Campo** por espacio, con equipo administrado por correo.
- Sincronización colaborativa con control de revisión: dos técnicos pueden marcar rodales
  distintos del mismo predio sin reemplazarse; los choques del mismo dato se resuelven
  eligiendo versión.

---

## Verificación

La versión documentada fue probada con KML y SHP, rodales dentro y fuera de la poligonal,
importación forzada, edición de existencias, reportes por rodal y anualidad, y apertura sin
conexión. El esquema SQL se ejecutó en PostgreSQL (PGlite) y se probaron roles, conflictos
de revisión y mezcla de cambios concurrentes. El detalle está en
[`MEMORIA-GESTION.md`](MEMORIA-GESTION.md), sección 13.

---

## Aviso

La validación espacial es una comprobación geométrica de apoyo; no sustituye una
intersección catastral ni la revisión de la autoridad. Los casos limítrofes deben revisarse
en el mapa.
