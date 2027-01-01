# Migración a Vercel de la herramienta HTML

Guía paso a paso para pasar **Control Forestal MX · Sistema de Trazabilidad para el marqueo de arbolado** de GitHub Pages a Vercel.

**Actualizado:** 22 de diciembre de 2026 · ruta `1AppMarqueo`.

---

## 0. Qué es y qué se migra

No es una aplicación con servidor propio ni requiere compilación: es una
**herramienta web estática** hecha de HTML, CSS y JavaScript que GitHub Pages publica
desde la carpeta `forestal-pwa/`.

| Pieza | Antes | Después |
|---|---|---|
| Archivos HTML/CSS/JS (`forestal-pwa/`) | GitHub Pages | **Vercel** (sin build, se publican tal cual) |
| Descarga directa del PDF oficial | Edge Function de Supabase | **Función de Vercel** `/api/descargar-resolutivo` |
| Datos, login y sincronización (opcional) | Supabase | **Supabase** (se recomienda endurecer, sin migrar datos) |
| Código fuente | GitHub público | **GitHub privado** conectado a Vercel |

> Aunque la herramienta incluye `manifest.webmanifest` y `sw.js` (por eso puede
> instalarse y funcionar sin conexión), para publicarla **Vercel solo necesita servir
> archivos estáticos**: no hay que instalar dependencias ni ejecutar build.

### Cambios ya hechos en el repositorio

- `vercel.json`: indica que se publica la carpeta `forestal-pwa` tal cual, declara la
  función `/api/descargar-resolutivo` y agrega cabeceras de seguridad.
- `api/descargar-resolutivo.js`: descarga el PDF oficial de SEMARNAT validando primero
  la sesión de Supabase. Solo se usa si descargas el oficio desde el QR/liga.
- `forestal-pwa/app.js`: la descarga del PDF intenta primero `/api/descargar-resolutivo`
  en Vercel; en GitHub Pages u otro sitio estático usa la Edge Function de Supabase y,
  si ninguna función está disponible, guía a **Abrir PDF oficial** y la pestaña **PDF**.
- `forestal-pwa/sw.js`: caché actualizada a `controlforestal-v103` (v3.55, **Control Forestal MX**, panel de usuarios con botón directo Predios y aviso para administradores; v3.54, criterios de conservación y protección por predio con dos KML/KMZ, buffer de 50 m y aviso en marqueo; v3.53, uso del suelo y vegetación por predio desde Ellipsis Drive con recorte y resumen; incluye `vendor/polygon-clipping.min.js`); v3.52 control de usuarios rediseñado: admin/root todos los predios y asignación; nuevos usuarios sin predios de la nube y con predios propios auto-sincronizados; SQL v3.52 y Edge `admin-usuario`); v3.51 varios polígonos separados por predio en un `MultiPolygon`, KML por polígono y SQL v3.51; v3.50 importación de permisos de modificación al programa de manejo y campos nuevos; v3.49 18 esquemas SVG en Guía y Biodiversidad con hoja Ampliar; v3.48 geoportal con predios persistentes y WMS visibles por defecto; Guía ambiental Restauración/Agua/Pastoreo; v3.47 GPS de campo con Go To en decimal/DMS/UTM y brújula; v3.46 importación de predios cargados y catálogo WMS de INEGI/SEMARNAT/CONAFOR en el geoportal; geoportal de capas de polígonos en Mapa → Geoportal (v3.45) con PostGIS/QGIS, Ellipsis Drive y Predios importados, zoom a rodales en Marqueo y filtros del mapa, zoom y consulta del rodal e información del polígono en el mapa de marqueo (v3.44), captura de marqueo con resumen dividido y matriz automática (v3.43), cuenta root con nivel superior y gobierno global de cuentas en Supabase, captura de marqueo en campo con vista dividida (modo arriba, teclado izquierdo, avance vertical y mapa derecho), mapa GPS con puntero crosshair y zoom automático al activar GPS, controles de sincronización por predios y auditoría del último editor en `rodal_snapshots`/`rodal_predios`, GPS de campo y captura de marqueo integrados al mapa con capas base, dibujo manual y tabla `rodal_gps_registros` en Supabase, control de usuarios en Supabase, ruta sin conexión con caminos OSM en `rutas-offline.js`, Ajustes con pestañas, ruta OSRM/OpenStreetMap con caché local y exportación del informe a Excel en `informe-xlsx.js`, además de control de usuarios/predios en `usuarios.js`, manejo forestal y esquemas; `guia-arte.js`, `umafor-geo.js`, `manejo-forestal.js`, `manejo-arte.js`, `usuarios.js`, `rutas-offline.js` e `informe-xlsx.js` precacheados).
- `supabase/schema.sql` (v3.46): agrega el geoportal de capas de polígonos (`rodal_geo_capas`, `rodal_geo_poligonos`, RLS, RPC `rodal_geo_*`, proveedor `wms` y publicación Realtime) y el archivo opcional `supabase/geoportal-postgis.sql` para PostGIS/QGIS; además incluye lo de la v3.42: `rodal_perfiles.es_root`/`activo`, el rol `root` en `rodal_miembros` y la lógica de acceso/RLS/sync para root; además incluye la auditoría de alta/última actualización en `rodal_predios` y del último sincronizador en `rodal_snapshots` (`updated_by_usuario`, `updated_by_nombre`, `updated_by_rol`, `updated_meta`), permite sincronizar solo al admin y a usuarios con predios asignados o creados por ellos (el técnico que da de alta un predio queda asignado) y devuelve los datos del último editor en `rodal_estado`/`rodal_estado_meta`/`rodal_sync`. Además incluye lo de la v3.37: `rodal_gps_registros` (GPS de campo), `rodal_puede_gps`, `rodal_gps_registros` (GPS de campo) y `rodal_puede_gps`; `rodal_perfiles`, `rodal_perfiles` (usuario, nombre, correo, `owner_id`, `creada_por_admin`), `rodal_miembros.predios_todos`, la tabla `rodal_miembro_predios` con RLS y las RPC de acceso `rodal_perfil_actual`, `rodal_acceso_actual`, `rodal_usuario_email` y `rodal_hay_perfiles`; helpers `rodal_predios_permitidos`, `rodal_puede_predio`, `rodal_puede_autorizacion` y `rodal_filtrar_estado`; RPC de equipo con `p_predios`/`p_todos`; `rodal_estado` y `rodal_sync` filtran por predios asignados. Vuelve a ejecutar el esquema completo en instalaciones existentes y **redespliega la Edge Function `admin-usuario` v3.42** (acciones globales de root y bootstrap de la primera cuenta Root). Desplegar también la Edge Function `admin-usuario` (`supabase functions deploy admin-usuario`).\n- `supabase/schema.sql` (v3.29): además de `rodal_fauna.foto`, `rodal_sanidad` (v3.25), `rodal_predios.umafor/umafor_nombre/vol_modo` y `rodal_marcas.especie` (v3.28), agrega `rodal_rodales.metodo_manejo` y `rodal_rodales.tratamiento_silvicola` (aditivo, con RPC `rodal_sync` actualizado); vuelve a ejecutarlo en instalaciones existentes.
- `MIGRACION-VERCEL.md`: esta guía.
- `README.md`: enlace a esta guía.

---

## 1. Respaldo rápido (solo si aplica)

- **Si usas Supabase:** entra a Supabase → **Database → Backups** (según tu plan) o
  guarda un respaldo.
- **Si guardaste datos solo en el navegador:** abre la herramienta actual →
  **Ajustes → Respaldo JSON** y guarda el archivo. Al cambiar de dominio
  (`github.io` → `vercel.app`) el navegador no comparte los datos guardados localmente.
- **Si no hay datos que conservar**, salta este paso.

---

## 2. Subir los cambios a GitHub

En PowerShell, desde la carpeta `1AppMarqueo`:

```powershell
git status
git diff --stat

git add api/descargar-resolutivo.js vercel.json forestal-pwa/app.js forestal-pwa/sw.js MIGRACION-VERCEL.md README.md
git commit -m "Migracion a Vercel: publicacion estatica y funcion de PDF"
git push origin main
```

No agregues `Actualizacion.docx`, `AppMarqueo1/`, `Samples/` ni archivos `.env`.

---

## 3. Pasar el repositorio de GitHub a privado

Recomendado para que el código y la configuración no sigan siendo públicos.

1. GitHub → tu repositorio → **Settings → General → Danger Zone → Change repository
   visibility → Make private**.
2. Activa **2FA** en tu cuenta y revisa colaboradores, llaves SSH y tokens.
3. Si el repositorio era público, revisa que no se haya subido ninguna clave secreta
   (`service_role`). La clave de `forestal-pwa/cloud-config.json` es pública por
   diseño; aun así, si alguna vez expusiste una clave secreta, rótala en Supabase.

> En planes gratuitos, GitHub Pages puede dejar de publicarse al pasar el repositorio
> a privado. Por eso conviene haber hecho el paso 1.

---

## 4. Publicar la carpeta HTML en Vercel

1. Entra a <https://vercel.com> e inicia sesión con GitHub.
2. **Add New… → Project → Import Git Repository** y elige el repositorio.
   - Si es privado, autoriza a Vercel solo para ese repositorio.
3. Configuración del proyecto:
   - **Project Name:** por ejemplo `rodal-marqueo`.
   - **Framework Preset:** `Other`.
   - **Root Directory:** `./` (la raíz del repositorio; **no** `forestal-pwa`).
   - **Build Command / Output Directory / Install Command:** déjalos vacíos o
     automáticos. `vercel.json` ya indica que la salida es `forestal-pwa` y que no hay
     build.
4. Si vas a usar la descarga automática del PDF desde el QR, agrega en
   **Environment Variables** (Production y Preview):
   - `SUPABASE_URL`: el campo `url` de `forestal-pwa/cloud-config.json`.
   - `SUPABASE_ANON_KEY`: el campo `key` de `forestal-pwa/cloud-config.json`
     (publishable/anon).
   - **No agregues** `service_role` ni claves secretas.
   - Si no usas esa descarga, puedes omitir este punto: la herramienta sigue
     funcionando y permite abrir/cargar el PDF manualmente.
5. Pulsa **Deploy**.
6. Abre la URL que te da Vercel, por ejemplo:
   `https://rodal-marqueo.vercel.app`
   Debe cargar la misma herramienta HTML. Los documentos y carpetas que no están en
   `forestal-pwa/` no se publican.

### Seguridad básica en Vercel

- **Settings → Deployment Protection:** protege los **Preview deployments** con
  *Vercel Authentication* (o *Standard Protection*, según tu plan). Deja Production
  público: la herramienta se abre sin login de Vercel y, si usas Supabase, el acceso a
  los datos lo controla Supabase.
- **Firewall → Rate Limiting** (si tu plan lo permite): limita
  `/api/descargar-resolutivo`, por ejemplo 30 solicitudes por minuto por IP.

### Comprobar cabeceras

```powershell
curl.exe -sI https://<proyecto>.vercel.app/
```

Debe mostrar `strict-transport-security`, `x-content-type-options: nosniff`,
`x-frame-options: DENY`, `referrer-policy`, `permissions-policy` y
`content-security-policy`.

### Probar la función sin sesión

```powershell
curl.exe -i "https://<proyecto>.vercel.app/api/descargar-resolutivo?url=https://www.semarnat.gob.mx/"
```

Debe responder `401` con `{"error":"SIN_SESION",...}`.

---

## 5. Endurecer Supabase (solo si usas la nube)

1. En **SQL Editor**, vuelve a ejecutar `supabase/schema.sql` completo (es idempotente
   y no borra datos).
2. **Authentication → URL Configuration:** pon la URL de Vercel (o tu dominio propio)
   como **Site URL** y en **Redirect URLs**.
3. **Authentication → Sign In / Providers (o User Signups):** desactiva **Allow new
   users to sign up**; los usuarios se siguen creando a mano en **Authentication →
   Users → Add user** con *Auto Confirm User*.
4. Activa MFA para administradores si tu plan lo permite.
5. La clave publishable/anon de `cloud-config.json` es pública por diseño; la
   seguridad real está en el **RLS** y las funciones RPC. Nunca pongas `service_role`
   en el repositorio, en `cloud-config.json`, en Vercel ni en el navegador.
6. Comprueba RLS y permisos en SQL Editor:

```sql
-- Todas deben salir con relrowsecurity = true
select c.relname, c.relrowsecurity
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname like 'rodal_%' and c.relkind = 'r'
order by 1;

-- No debe haber DML directo para anon/authenticated (0 filas)
select table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name like 'rodal_%'
  and grantee in ('anon', 'authenticated')
  and privilege_type <> 'SELECT';
```

7. Cuando la descarga del PDF ya funcione desde Vercel, entra a **Edge Functions** en
   Supabase y elimina `descargar-resolutivo` e `index` si las tenías desplegadas.

---

## 6. Compartir la URL nueva y retirar GitHub Pages

1. Prueba la URL de Vercel:
   - Abre la herramienta y verifica que se ve igual.
   - Si usas Supabase: inicia sesión, elige el espacio y **Sincroniza ahora**.
   - Si guardaste un **Respaldo JSON**: cárgalo desde **Ajustes** en la URL nueva.
   - Prueba el mapa, GPS y, si usas el QR, **Descargar e importar PDF**.
2. Comparte la nueva URL con los usuarios. Si alguien había instalado la herramienta
   como acceso directo/PWA o descargado mapas sin conexión:
   - esos datos locales y mapas pertenecen al dominio anterior;
   - deben abrir la URL nueva, iniciar sesión/importar su respaldo y, si usan mapas
     sin conexión, descargarlos otra vez;
   - opcional: desinstalar el acceso viejo e instalar el nuevo.
3. Desactiva GitHub Pages:
   - GitHub → **Settings → Pages → Source: None**.
   - GitHub → **Actions**: desactiva o elimina el flujo *Publicar PWA en GitHub Pages*.
   - Cuando ya no lo necesites, borra el archivo de flujo:
     ```powershell
     git rm .github/workflows/pages.yml
     git commit -m "Retirar publicacion en GitHub Pages"
     git push
     ```

---

## 7. Verificación final

- [ ] La URL de Vercel abre la herramienta por HTTPS.
- [ ] Se ve igual que en GitHub Pages.
- [ ] Sincronización con Supabase funciona (si la usas).
- [ ] Respaldo JSON importado o datos verificados (si aplica).
- [ ] Mapas sin conexión descargados de nuevo (si se usan).
- [ ] Descarga del PDF desde QR funciona con sesión iniciada y se rechaza sin sesión.
- [ ] GitHub Pages quedó desactivado y el repositorio es privado.
- [ ] `SUPABASE_URL` y `SUPABASE_ANON_KEY` están en Vercel; ninguna `service_role`
      está expuesta.
- [ ] Edge Functions viejas eliminadas en Supabase (si existían).
- [ ] Cabeceras de seguridad presentes (`curl.exe -sI`).

---

## 8. Si algo falla

- **Vercel:** en **Deployments → ⋯ → Instant Rollback** puedes volver a un despliegue
  anterior. Los datos de Supabase no se tocan.
- **La función de PDF falla:** la herramienta permite abrir el PDF oficial o cargarlo
  manualmente en la pestaña **PDF**; la sincronización con Supabase no depende de ella.
- **La herramienta se ve vacía en la URL nueva:** los datos locales eran del dominio
  anterior; inicia sesión y sincroniza o importa el respaldo JSON.
- **Sigue apareciendo la versión anterior:** recarga dos veces o borra la caché del
  sitio; la versión actual del service worker es `controlforestal-v98`.

| Síntoma | Causa probable | Solución |
|---|---|---|
| `La descarga automática del PDF no está disponible en este sitio` | Root Directory incorrecto en Vercel, falta desplegar la Edge Function en GitHub Pages o el sitio es estático sin funciones | En Vercel deja **Root Directory** en `./` y vuelve a desplegar; en GitHub Pages despliega `descargar-resolutivo` en Supabase (sección B.6.1 de `DESPLIEGUE-GITHUB-SUPABASE.md`). Mientras tanto, pulsa **Abrir PDF oficial** y carga el PDF en la pestaña **PDF**. |
| `El servidor de descarga no tiene configurada la conexión con Supabase` | Faltan `SUPABASE_URL` y `SUPABASE_ANON_KEY` en Vercel | Agrégalas en **Settings → Environment Variables** y haz **Redeploy**; en GitHub Pages configura Supabase en **Ajustes → Nube**. |
| `No se pudo validar la sesión con Supabase` | URL o clave incorrectas, o Auth no responde | Compara con `cloud-config.json` / **Project Settings → API** y revisa los logs de la función. |
| La app nueva se ve vacía | Datos locales del dominio anterior | Inicia sesión y sincroniza o importa el respaldo JSON. |
| No aparecen los mapas sin conexión | Caché de teselas del dominio anterior | Descarga los mapas otra vez desde la URL de Vercel. |
| `La descarga automática del PDF no está disponible` desde `python -m http.server` | Sin función `/api/...` (solo existe en Vercel o con `vercel dev`) y sin Edge Function desplegada | La app muestra **Abrir PDF oficial** e **Ir a la pestaña PDF**; para descarga directa en local usa `vercel dev` o despliega la Edge Function en Supabase. |

---

## 9. Notas

- **Sin build:** Vercel solo copia los archivos de `forestal-pwa/` a su CDN. No hay
  `package.json`, dependencias ni paso de compilación.
- **Plan de Vercel:** revisa que el plan corresponda al uso previsto (Hobby tiene
  condiciones de uso no comerciales). La función usa 1024 MB y hasta 60 s.
- **Acceso de la app:** desde la v3.36 el ingreso se valida en **Supabase Auth** (usuario
  o correo y contraseña) y el rol/predios se resuelven en el servidor con
  `rodal_acceso_actual()`; después del primer acceso cada dispositivo guarda un espejo
  local PBKDF2 para uso sin conexión. La cuenta local `admin` / `marqueo1` solo sirve como
  arranque sin Supabase o sin perfiles. La seguridad real de los datos sigue siendo el
  login de Supabase + RLS + la Edge Function `admin-usuario` (despliega el esquema y la
  función actualizados).
- **Dominio propio (opcional):** en Vercel → **Settings → Domains** agregas tu dominio
  y luego actualizas la **Site URL** de Supabase. Si cambias de dominio después, los
  datos guardados en el navegador quedan otra vez en el origen anterior.
