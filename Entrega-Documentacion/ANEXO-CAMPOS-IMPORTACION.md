# Anexo · Campos para importar rodales (KML / KMZ / SHP / GeoJSON)

**Actualizado:** 18 de diciembre de 2026  
**Uso:** referencia rápida para preparar los archivos de rodales antes de importarlos en
`Rodal · Marqueo forestal`.

---

## 1. Campos mínimos recomendados

| Campo | Obligatorio | Tipo | Ejemplo |
|---|---|---|---|
| Número de rodal | Sí | texto o número | `101` |
| Superficie | Recomendado | número (ha) | `17.98` |
| Volumen autorizado por especie | Sí | número (m³) | `5000` |
| Existencias reales por especie | Sí | número (m³) | `12000` |
| Intensidad | Opcional | número (%) | `30` |

Si no hay superficie, la app la calcula del polígono.

> **Clave de anualidad:** el archivo no necesita traer el año; en la hoja de importación se
> elige la **Clave de anualidad para los rodales** entre las autorizadas del predio (año de
> inicio del PERIODO del oficio; para un predio nuevo se usa el año actual). La clave se
> hereda a cada rodal importado. Con un predio vinculado, la vista previa compara la suma
> del volumen autorizado de los rodales y del marcado contra el autorizado del periodo,
> total y por grupo, muestra cuánto falta por asignar y bloquea la importación si excede.

---

## 2. Nombres de campo aceptados

La comparación ignora mayúsculas, acentos, espacios, puntos y guiones.

### Número y nombre

| Dato | Alias |
|---|---|
| Número de rodal | `NUMERO`, `NUM_RODAL`, `No. Rodal`, `N.º Rodal`, `RODAL`, `CLAVE`, `ID` |
| Nombre | `NOMBRE`, `NAME`, `DESCRIPCION`, `DESCRIPCIÓN` |

### Superficie e intensidad

| Dato | Alias |
|---|---|
| Superficie | `SUPERFICIE`, `SUPERFICIE_HA`, `SUP_HA`, `AREA_HA`, `HECTAREAS`, `SUP` |
| Intensidad | `INTENSIDAD`, `INTENSIDAD_CORTA`, `INT_PCT`, `INTENS` |

### Volumen autorizado

| Especie | Alias |
|---|---|
| Pino | `VOL_AUT_PINO`, `VOL_AUTORIZADO_PINO`, `AUT_PINO`, `PINO_AUT`, `VOLUMEN_AUTORIZADO_PINO`, `PINO` |
| Otras coníferas | `VOL_AUT_OCONIF`, `VOL_AUT_OCON`, `AUT_OCON`, `AUT_OTRAS`, `OTRAS_CONIFERAS`, `CONIFERAS` |
| Hojosas | `VOL_AUT_HOJOSA`, `VOL_AUT_HOJ`, `AUT_HOJ`, `AUT_HOJOSAS`, `HOJOSAS`, `LATIFOLIADAS` |
| Total | `VOL_AUT`, `AUTORIZADO`, `VOLUMEN_AUTORIZADO`, `VOLUMEN` |

### Existencias reales

| Especie | Alias |
|---|---|
| Pino | `EXIST_PINO`, `EXISTENCIA_PINO`, `EXISTENCIAS_PINO`, `PINO_EXIST`, `VOL_REAL_PINO`, `EXISTENCIAS_REALES_PINO` |
| Otras coníferas | `EXIST_OCONIF`, `EXIST_OCON`, `EXIST_OTRAS`, `VOL_REAL_OCONIF`, `EXISTENCIAS_REALES_OTRAS_CONIFERAS` |
| Hojosas | `EXIST_HOJOSA`, `EXIST_HOJ`, `VOL_REAL_HOJOSA`, `EXISTENCIAS_REALES_HOJOSAS` |
| Total | `EXISTENCIAS`, `EXISTENCIA`, `VOL_REAL`, `VOLUMEN_REAL`, `EXISTENCIAS_REALES` |

> Los campos de DBF se truncan a 10 caracteres. Por eso también se aceptan formas cortas
> como `EXIST_OCON`, `AUT_HOJ`, `EXIST_HOJ` o `VOL_AUT_PINO`.

---

## 3. Ejemplo de tabla para SHP / DBF

| NUMERO | SUP_HA | AUT_PINO | AUT_OCON | AUT_HOJ | EXIST_PINO | EXIST_OCON | EXIST_HOJ |
|---|---:|---:|---:|---:|---:|---:|---:|
| 101 | 17.98 | 5000 | 300 | 100 | 12000 | 800 | 400 |
| 102 | 18.00 | 4000 | 0 | 250 | 9000 | 0 | 600 |

En shapefile, el campo `NUMERO` puede ser texto o número; la app lo convierte a texto y
elimina el prefijo “Rodal” si existe.

---

## 4. Ejemplo de KML con ExtendedData

```xml
<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <Placemark>
      <name>Rodal 101</name>
      <ExtendedData>
        <Data name="Numero"><value>101</value></Data>
        <Data name="Superficie_ha"><value>17.98</value></Data>
        <Data name="Volumen_autorizado_pino"><value>5000</value></Data>
        <Data name="Volumen_autorizado_oconif"><value>300</value></Data>
        <Data name="Volumen_autorizado_hojosa"><value>100</value></Data>
        <Data name="Existencias_reales_pino"><value>12000</value></Data>
        <Data name="Existencias_reales_oconif"><value>800</value></Data>
        <Data name="Existencias_reales_hojosa"><value>400</value></Data>
      </ExtendedData>
      <Polygon>
        <outerBoundaryIs>
          <LinearRing>
            <coordinates>
              -105.8020,24.9180,0
              -105.7980,24.9180,0
              -105.7980,24.9220,0
              -105.8020,24.9220,0
              -105.8020,24.9180,0
            </coordinates>
          </LinearRing>
        </outerBoundaryIs>
      </Polygon>
    </Placemark>
  </Document>
</kml>
```

> El KML usa longitud, latitud y altitud (WGS84). No uses coordenadas UTM directamente en
> el KML; reproyecta primero a WGS84.

---

## 5. Ejemplo de GeoJSON

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "NUMERO": "101",
        "SUP_HA": 17.98,
        "AUT_PINO": 5000,
        "AUT_OCON": 300,
        "AUT_HOJ": 100,
        "EXIST_PINO": 12000,
        "EXIST_OCON": 800,
        "EXIST_HOJ": 400
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[
          [-105.8020, 24.9180],
          [-105.7980, 24.9180],
          [-105.7980, 24.9220],
          [-105.8020, 24.9220],
          [-105.8020, 24.9180]
        ]]
      }
    }
  ]
}
```

---

## 6. Reglas de validación contra la poligonal

| Estado | Criterio | Acción |
|---|---|---|
| `dentro` | Todos los vértices y el centroide caen dentro | Se importa activado |
| `parcial` | Algunos vértices caen dentro | Se importa con advertencia |
| `fuera` | Ningún vértice ni el centroide cae dentro | Se desactiva; requiere confirmación |
| `sin_autorizacion` | El predio no tiene poligonal vinculada | Se importa sin validar |

La validación usa los vértices del rodal y su centroide. Es una comprobación geométrica de
apoyo; no sustituye una intersección catastral.

---

## 7. Errores comunes al preparar el archivo

| Problema | Causa | Corrección |
|---|---|---|
| Los rodales aparecen en otro lugar | Coordenadas UTM dentro de un KML | Reproyectar a WGS84 |
| Superficie incorrecta | Campo en m² | Usar hectáreas o corregir en la vista previa |
| Volumen en el grupo equivocado | Solo hay un total | Asignar en la vista previa al grupo correcto |
| Campos no detectados | Nombres distintos o truncados | Usar un alias de este anexo |
| Rodal “fuera” | Polígono fuera del oficio | Revisar el mapa; corregir o excluir |
| Número duplicado | Dos polígonos con la misma clave | La app agrega sufijo; revisar en la vista previa |
| La importación se bloquea por volumen | La suma de los rodales supera el autorizado de la clave elegida (total o grupo) | Revisar la clave de anualidad y reducir o redistribuir los volúmenes; el aviso indica disponible y exceso |
| SHP sin atributos | Falta el `.dbf` | Incluir `.shp`, `.shx` y `.dbf` |
| SHP mal ubicado | Falta el `.prj` | Incluir el `.prj` o reproyectar |

---

## 8. Plantilla rápida

Archivo: `plantilla_rodales.csv`

```csv
NUMERO,SUP_HA,AUT_PINO,AUT_OCON,AUT_HOJ,EXIST_PINO,EXIST_OCON,EXIST_HOJ,INTENSIDAD
101,17.98,5000,300,100,12000,800,400,30
102,18.00,4000,0,250,9000,0,600,30
```

### Plantilla shapefile descargable

La app incluye `forestal-pwa/plantillas/plantilla_rodales_shp.zip` (enlace de descarga en
la hoja de importación de rodales y en la sección de límite del predio), junto con
`plantillas/LEEME.txt`. El ZIP contiene un shapefile real (`.shp`, `.shx`, `.dbf`, `.prj`,
`.cpg`) con 3 rodales de ejemplo en WGS84 (Madera, Chihuahua) y estos campos DBF:

| Campo DBF | Contenido | Ejemplo |
|---|---|---:|
| `NUMERO` | Número o clave del rodal | `1` |
| `NOMBRE` | Nombre o descripción | `Rodal 1` |
| `SUP_HA` | Superficie en hectáreas | `18.00` |
| `INTENSIDAD` | Intensidad de corta (%) | `28` |
| `PINO_AUT` | Volumen autorizado de pino (m³) | `420.5` |
| `OCON_AUT` | Volumen autorizado de otras coníferas (m³) | `150.25` |
| `HOJ_AUT` | Volumen autorizado de hojosas (m³) | `35.1` |
| `PINO_REAL` | Existencias reales de pino (m³) | `455.4` |
| `OCON_REAL` | Existencias reales de otras coníferas (m³) | `162` |
| `HOJ_REAL` | Existencias reales de hojosas (m³) | `38.75` |

Los nombres de campo se abrevian (`OCON_AUT`, `HOJ_AUT`, `PINO_REAL`, etc.) porque el
formato DBF limita el nombre a 10 caracteres; la app reconoce esos alias. La plantilla
sirve para estandarizar la importación de rodales y también como ejemplo de polígono
para el límite del predio.

La plantilla CSV sirve como referencia de columnas. Para importar geometrías usa KML, KMZ,
SHP o GeoJSON; el CSV solo documenta la estructura de atributos.
