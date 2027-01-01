-- ============================================================================
-- Rodal · Marqueo forestal — esquema y sincronización para Supabase
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run
-- Es idempotente: puedes volver a ejecutarlo sin romper lo existente.
--
-- Qué hace:
--   • Guarda una copia exacta del estado (rodal_snapshots) para "Bajar de la nube".
--   • Desglosa todo en tablas normales (predios, rodales, marqueos parciales,
--     marcas, fauna con fotografía de evidencia, sanidad forestal CONAFOR, config)
--     para consultas y reportes SQL.
--   • Expone la función RPC public.rodal_sync(...) que la app llama al recuperar
--     internet: inserta/actualiza lo nuevo y elimina lo que ya no existe.
--   • Privilegios por espacio de trabajo (rodal_miembros) con tres niveles:
--     admin (control total, incluido el panel de usuarios), tecnico
--     (Responsable Técnico: predios, autorizaciones, rodales y configuración)
--     y campo (Auxiliar de campo: rodales, marqueo, fauna con foto, sanidad
--     forestal, mapas y reportes).
--   • Sincronización colaborativa con bloqueo optimista por revisión: cada
--     escritura exige la revisión base y falla con CONFLICTO_REVISION si otro
--     usuario ya publicó; la app hace mezcla de tres vías y reintenta.
--   • RLS: los miembros activos solo leen su espacio; toda escritura pasa por
--     funciones RPC security definer (no hay INSERT/UPDATE/DELETE directo).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Copia exacta del estado (sirve para restaurar en otro dispositivo)
-- ----------------------------------------------------------------------------
create table if not exists public.rodal_snapshots (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace  text        not null default 'principal',
  data       jsonb       not null,
  device_id  text,
  updated_at timestamptz not null default now(),
  primary key (user_id, workspace)
);
alter table public.rodal_snapshots add column if not exists revision bigint not null default 0;
alter table public.rodal_snapshots add column if not exists updated_by uuid;
alter table public.rodal_snapshots add column if not exists updated_by_email text;
-- Datos del último usuario que sincronizó (v3.39): visibles para el administrador.
alter table public.rodal_snapshots add column if not exists updated_by_usuario text;
alter table public.rodal_snapshots add column if not exists updated_by_nombre text;
alter table public.rodal_snapshots add column if not exists updated_by_rol text;
alter table public.rodal_snapshots add column if not exists updated_meta jsonb not null default '{}'::jsonb;

comment on table public.rodal_snapshots is
  'Copia JSON completa del estado de Rodal por espacio de trabajo. user_id es el propietario del espacio (namespace); revision cuenta las escrituras confirmadas.';

-- 1b. Miembros del espacio de trabajo (equipo)
--     El propietario (user_id del espacio) siempre es administrador y no se
--     guarda aquí; esta tabla lista a los demás usuarios invitados por correo.
create table if not exists public.rodal_miembros (
  owner_id   uuid        not null references auth.users (id) on delete cascade,
  workspace  text        not null default 'principal',
  user_id    uuid        not null references auth.users (id) on delete cascade,
  email      text        not null default '',
  rol        text        not null default 'campo' check (rol in ('root', 'admin', 'tecnico', 'campo')),
  activo     boolean     not null default true,
  predios_todos boolean  not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, workspace, user_id)
);
alter table public.rodal_miembros add column if not exists predios_todos boolean not null default false;
alter table public.rodal_miembros alter column predios_todos set default false;

-- 1c. Predios asignados por miembro (v3.31, rediseñado v3.52).
--     v3.52: solo admin/root ven todos los predios. Para los demás, la lista
--     de rodal_miembro_predios contiene los predios que el administrador le
--     asignó; los predios creados por el propio usuario también son visibles
--     (creado_por) y se le asignan automáticamente al crearlos. La bandera
--     heredada predios_todos queda siempre en false para no administradores.
create table if not exists public.rodal_miembro_predios (
  owner_id   uuid        not null,
  workspace  text        not null default 'principal',
  user_id    uuid        not null,
  predio_id  text        not null,
  created_at timestamptz not null default now(),
  primary key (owner_id, workspace, user_id, predio_id),
  foreign key (owner_id, workspace, user_id)
    references public.rodal_miembros (owner_id, workspace, user_id) on delete cascade
);
create index if not exists rodal_miembro_predios_user_idx
  on public.rodal_miembro_predios (owner_id, workspace, user_id);

-- Migración para proyectos ya creados: amplía la restricción de rol a tres niveles.
alter table public.rodal_miembros drop constraint if exists rodal_miembros_rol_check;
alter table public.rodal_miembros add constraint rodal_miembros_rol_check
  check (rol in ('root', 'admin', 'tecnico', 'campo'));

comment on table public.rodal_miembros is
  'Equipo autorizado por espacio de trabajo. rol: root (superadmin global), admin (control total), tecnico (Responsable Técnico) o campo (Auxiliar de campo). predios_todos restringe o habilita predios asignados.';
comment on table public.rodal_miembro_predios is
  'Predios asignados a un miembro cuando predios_todos = false. Controla lectura RPC y RLS por predio.';

-- 1d. Perfiles de acceso a la aplicación (v3.36).
--     usuario es el nombre de acceso visible; email es la cuenta de Supabase Auth.
--     owner_id identifica al administrador que creó la cuenta como miembro; si la
--     membresía se desactiva o elimina, el acceso a la app queda bloqueado.
create table if not exists public.rodal_perfiles (
  user_id    uuid        primary key references auth.users (id) on delete cascade,
  usuario    text        not null,
  nombre     text        not null default '',
  email      text        not null default '',
  owner_id   uuid        references auth.users (id) on delete set null,
  creada_por_admin boolean not null default false,
  creado     timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.rodal_perfiles add column if not exists es_root boolean not null default false;
alter table public.rodal_perfiles add column if not exists activo boolean not null default true;
create unique index if not exists rodal_perfiles_usuario_idx
  on public.rodal_perfiles (lower(usuario));
comment on table public.rodal_perfiles is
  'Perfil de acceso a la app: usuario, nombre, correo y administrador creador (owner_id).';

-- 1e. Registros GPS de campo (v3.37): tracks, polígonos, puntos y formularios.
create table if not exists public.rodal_gps_registros (
  user_id      uuid        not null references auth.users (id) on delete cascade,
  workspace    text        not null default 'principal',
  id           text        not null,
  tipo         text        not null default 'punto',
  nombre       text        not null default '',
  actividad    text        not null default '',
  predio_id    text,
  rodal_id     text,
  responsable  text        not null default '',
  notas        text        not null default '',
  fecha        timestamptz,
  creado       timestamptz,
  actualizado  timestamptz,
  geom         jsonb,
  puntos       jsonb       not null default '[]'::jsonb,
  distancia_m  numeric,
  duracion_s   numeric,
  area_ha      numeric,
  perimetro_m  numeric,
  metadata     jsonb       not null default '{}'::jsonb,
  creado_por   uuid,
  color        text,
  updated_at   timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
create index if not exists rodal_gps_registros_predio_idx
  on public.rodal_gps_registros (user_id, workspace, predio_id);
comment on table public.rodal_gps_registros is
  'Registros GPS de campo: track, poligono, punto o formulario, con geometria y atributos dasometricos.';

create index if not exists rodal_miembros_user_idx
  on public.rodal_miembros (user_id, activo);

-- ----------------------------------------------------------------------------
-- 2. Tablas normalizadas
-- ----------------------------------------------------------------------------
create table if not exists public.rodal_predios (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  nombre        text        not null,
  municipio     text,
  estado        text,
  anualidad     integer,
  superficie_ha numeric,
  autorizacion_id text,
  umafor        text,
  umafor_nombre text,
  vol_modo      text,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
alter table public.rodal_predios add column if not exists autorizacion_id text;
-- UMAFOR detectada del limite del predio y modo de calculo de volumen (v3.28).
alter table public.rodal_predios add column if not exists umafor text;
alter table public.rodal_predios add column if not exists umafor_nombre text;
alter table public.rodal_predios add column if not exists vol_modo text;
-- Auditoría de alta y última actualización (v3.39): el creador conserva acceso
-- a los predios que dio de alta y el administrador ve quién actualizó.
alter table public.rodal_predios add column if not exists creado_por uuid;
alter table public.rodal_predios add column if not exists creado_por_email text;
alter table public.rodal_predios add column if not exists creado_en timestamptz not null default now();
alter table public.rodal_predios add column if not exists actualizado_por uuid;
alter table public.rodal_predios add column if not exists actualizado_por_email text;

create table if not exists public.rodal_rodales (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  predio_id     text        not null,
  numero        text        not null,
  nombre        text        not null default '',
  anualidad     integer,
  superficie_ha numeric,
  intensidad    numeric,
  metodo_manejo text,
  tratamiento_silvicola text,
  autorizado    jsonb       not null default '{}'::jsonb,
  existencias   jsonb       not null default '{}'::jsonb,
  exist_total   numeric,
  validacion    jsonb,
  clas_sup      text,
  tratamiento   text,
  subclas       text,
  geometria     jsonb,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
alter table public.rodal_rodales add column if not exists anualidad integer;
alter table public.rodal_rodales add column if not exists nombre text not null default '';
alter table public.rodal_rodales add column if not exists existencias jsonb not null default '{}'::jsonb;
alter table public.rodal_rodales add column if not exists exist_total numeric;
alter table public.rodal_rodales add column if not exists validacion jsonb;
alter table public.rodal_rodales add column if not exists clas_sup text;
alter table public.rodal_rodales add column if not exists tratamiento text;
alter table public.rodal_rodales add column if not exists subclas text;
-- Manejo forestal del rodal (v3.29): método y tratamiento silvícola.
alter table public.rodal_rodales add column if not exists metodo_manejo text;
alter table public.rodal_rodales add column if not exists tratamiento_silvicola text;

create table if not exists public.rodal_marqueos (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  rodal_id      text        not null,
  predio_id     text,
  nombre        text        not null default 'Marqueo',
  folio         text,
  fecha         timestamptz,
  estado        text        not null default 'abierto',
  nota          text,
  creado        timestamptz default now(),
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);

create table if not exists public.rodal_marcas (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  rodal_id      text        not null,
  predio_id     text,
  marqueo_id    text,
  grupo         text,
  especie       text,
  diametro_cm   numeric,
  altura_m      numeric,
  volumen_m3    numeric,
  lat           double precision,
  lng           double precision,
  precision_m   numeric,
  marcador      text,
  fecha         timestamptz,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
alter table public.rodal_marcas add column if not exists marqueo_id text;
alter table public.rodal_marcas add column if not exists especie text;

create table if not exists public.rodal_fauna (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  rodal_id      text        not null,
  predio_id     text,
  grupo         text,
  tipo          text,
  subtipo       text,
  especie       text,
  cantidad      integer     not null default 1,
  sexo          text,
  edad          text,
  nota          text,
  fecha         timestamptz,
  hora          text,
  lat           double precision,
  lng           double precision,
  precision_m   numeric,
  foto          text,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
-- Campos ampliados del módulo Biodiversidad (v3.15). Seguro en instalaciones existentes.
alter table public.rodal_fauna add column if not exists subtipo text;
alter table public.rodal_fauna add column if not exists cantidad integer not null default 1;
alter table public.rodal_fauna add column if not exists sexo text;
alter table public.rodal_fauna add column if not exists edad text;
alter table public.rodal_fauna add column if not exists hora text;
alter table public.rodal_fauna add column if not exists lat double precision;
alter table public.rodal_fauna add column if not exists lng double precision;
alter table public.rodal_fauna add column if not exists precision_m numeric;
-- Fotografía de evidencia (v3.25).
alter table public.rodal_fauna add column if not exists foto text;

create table if not exists public.rodal_sanidad (
  user_id               uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace             text        not null default 'principal',
  id                    text        not null,
  rodal_id              text        not null,
  predio_id             text,
  fecha                 timestamptz,
  hora                  text,
  tecnico               text,
  categoria             text,
  agente                text,
  nombre_agente         text,
  especie_afectada      text,
  estrato               text,
  metodologia           text,
  sitios                integer,
  sitio_tipo            text,
  sitio_radio_m         numeric,
  arboles_evaluados     integer,
  arboles_afectados     integer,
  incidencia_pct        numeric,
  superficie_afectada_ha numeric,
  severidad             text,
  defoliacion_pct       numeric,
  distribucion          text,
  sintomas              jsonb       not null default '[]'::jsonb,
  evidencia             text,
  especimen             text,
  accion                text,
  recomendaciones       text,
  observaciones         text,
  lat                   double precision,
  lng                   double precision,
  precision_m           numeric,
  altitud               numeric,
  foto                  text,
  updated_at            timestamptz not null default now(),
  primary key (user_id, workspace, id)
);

create table if not exists public.rodal_config (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  config        jsonb       not null default '{}'::jsonb,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace)
);

create table if not exists public.rodal_autorizaciones (
  user_id                    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace                  text        not null default 'principal',
  id                         text        not null,
  predio_id                  text,
  resolutivo_id              text,
  url                        text,
  folio                      text,
  oficio                     text,
  bitacora                   text,
  fecha                      date,
  fecha_carga                date,
  predio                     text        not null default 'Predio SEMARNAT',
  municipio                  text,
  estado                     text,
  titular                    text,
  datum                      text,
  turno                      integer,
  ciclo_corta                integer,
  sistema_silvicola          text,
  metodo                     text,
  vigencia                   date,
  superficie_total_ha        numeric,
  superficie_forestal_ha     numeric,
  superficie_aprovechar_ha   numeric,
  superficie_intervenir_ha   numeric,
  volumen_total_m3           numeric,
  responsable                text,
  registro_forestal          text,
  martillo                   text,
  monograma                  text,
  codigo_identificacion      text,
  especies                   jsonb       not null default '[]'::jsonb,
  normas                     jsonb       not null default '[]'::jsonb,
  areas_proteccion           jsonb       not null default '{}'::jsonb,
  poligonos                  jsonb       not null default '[]'::jsonb,
  tipo_aprovechamiento       text,
  tipo_modificacion          text,
  tipo_documento             text,
  autorizacion_original      text,
  fecha_solicitud            date,
  fecha_dictamen             date,
  fecha_autorizacion_original date,
  causas_modificacion        text,
  motivo_modificacion        text,
  metodo_sistema_manejo      text,
  superficie_proteccion_ha   numeric,
  proteccion_descripcion     text,
  superficie_acordonamientos_ha numeric,
  superficie_reforestacion_ha numeric,
  densidad_reforestacion_plantas_ha numeric,
  reforestacion_detalle      text,
  reforestacion_programa     jsonb       not null default '[]'::jsonb,
  condicionantes             text,
  observaciones              text,
  origen                     text        not null default 'manual',
  texto                      text,
  creado                     timestamptz default now(),
  updated_at                 timestamptz not null default now(),
  primary key (user_id, workspace, id)
);

-- Migración idempotente para permisos de modificación al programa de manejo (v3.50)
alter table public.rodal_autorizaciones add column if not exists tipo_aprovechamiento text;
alter table public.rodal_autorizaciones add column if not exists tipo_modificacion text;
alter table public.rodal_autorizaciones add column if not exists tipo_documento text;
alter table public.rodal_autorizaciones add column if not exists autorizacion_original text;
alter table public.rodal_autorizaciones add column if not exists fecha_solicitud date;
alter table public.rodal_autorizaciones add column if not exists fecha_dictamen date;
alter table public.rodal_autorizaciones add column if not exists fecha_autorizacion_original date;
alter table public.rodal_autorizaciones add column if not exists causas_modificacion text;
alter table public.rodal_autorizaciones add column if not exists motivo_modificacion text;
alter table public.rodal_autorizaciones add column if not exists metodo_sistema_manejo text;
alter table public.rodal_autorizaciones add column if not exists superficie_proteccion_ha numeric;
alter table public.rodal_autorizaciones add column if not exists proteccion_descripcion text;
alter table public.rodal_autorizaciones add column if not exists superficie_acordonamientos_ha numeric;
alter table public.rodal_autorizaciones add column if not exists superficie_reforestacion_ha numeric;
alter table public.rodal_autorizaciones add column if not exists densidad_reforestacion_plantas_ha numeric;
alter table public.rodal_autorizaciones add column if not exists reforestacion_detalle text;
alter table public.rodal_autorizaciones add column if not exists reforestacion_programa jsonb not null default '[]'::jsonb;
alter table public.rodal_autorizaciones add column if not exists condicionantes text;
alter table public.rodal_autorizaciones add column if not exists poligonos jsonb not null default '[]'::jsonb;

create table if not exists public.rodal_autorizacion_anualidades (
  user_id          uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  workspace        text    not null default 'principal',
  autorizacion_id  text    not null,
  anualidad        integer not null,
  clave            integer,
  inicio           date,
  fin              date,
  especie          text    not null default 'General',
  superficie_ha    numeric,
  volumen_m3       numeric,
  unidad           text,
  updated_at       timestamptz not null default now(),
  primary key (user_id, workspace, autorizacion_id, anualidad, especie)
);

-- La clave es el año de inicio del periodo del oficio (editable). Agrupa los
-- rodales y marqueos de esa anualidad y sirve de tope de volumen por periodo.
alter table public.rodal_autorizacion_anualidades
  add column if not exists clave integer;
update public.rodal_autorizacion_anualidades
  set clave = extract(year from inicio)::integer
  where clave is null and inicio is not null;

create table if not exists public.rodal_autorizacion_vertices (
  user_id          uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  workspace        text    not null default 'principal',
  autorizacion_id  text    not null,
  n                integer not null,
  x                numeric,
  y                numeric,
  poligono         integer not null default 1,
  updated_at       timestamptz not null default now(),
  primary key (user_id, workspace, autorizacion_id, n)
);
alter table public.rodal_autorizacion_vertices add column if not exists poligono integer not null default 1;

create index if not exists rodal_rodales_predio_idx
  on public.rodal_rodales (user_id, workspace, predio_id);
create index if not exists rodal_marqueos_rodal_idx
  on public.rodal_marqueos (user_id, workspace, rodal_id);
create index if not exists rodal_marcas_rodal_idx
  on public.rodal_marcas (user_id, workspace, rodal_id);
create index if not exists rodal_marcas_marqueo_idx
  on public.rodal_marcas (user_id, workspace, marqueo_id);
create index if not exists rodal_fauna_rodal_idx
  on public.rodal_fauna (user_id, workspace, rodal_id);
create index if not exists rodal_sanidad_rodal_idx
  on public.rodal_sanidad (user_id, workspace, rodal_id);
create index if not exists rodal_predios_autorizacion_idx
  on public.rodal_predios (user_id, workspace, autorizacion_id);
create index if not exists rodal_autorizaciones_predio_idx
  on public.rodal_autorizaciones (user_id, workspace, predio_id);
create index if not exists rodal_auto_anualidades_idx
  on public.rodal_autorizacion_anualidades (user_id, workspace, autorizacion_id, anualidad);
create index if not exists rodal_auto_anualidades_clave_idx
  on public.rodal_autorizacion_anualidades (user_id, workspace, autorizacion_id, clave);
create index if not exists rodal_auto_vertices_idx
  on public.rodal_autorizacion_vertices (user_id, workspace, autorizacion_id);

-- ----------------------------------------------------------------------------
-- 3. Seguridad a nivel de fila (RLS)
-- ----------------------------------------------------------------------------
-- 3.1 Roles del espacio de trabajo -------------------------------------------
--     El propietario del espacio (user_id en las tablas de datos) es admin.
--     Los demás usuarios tienen el rol guardado en rodal_miembros ('admin',
--     'tecnico' o 'campo'). Las funciones son security definer para consultar
--     la membresía sin recursión de RLS.
create or replace function public.rodal_rol(p_owner uuid, p_workspace text)
returns text
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ws  text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_uid uuid := auth.uid();
  v_rol text;
begin
  if v_uid is null or p_owner is null then
    return null;
  end if;
  if exists (
    select 1 from public.rodal_perfiles p
    where p.user_id = v_uid and p.es_root = true and p.activo = true
  ) then
    return 'root';
  end if;
  if v_uid = p_owner then
    return 'admin';
  end if;
  select m.rol into v_rol
  from public.rodal_miembros m
  where m.owner_id = p_owner
    and m.workspace = v_ws
    and m.user_id = v_uid
    and m.activo = true
  limit 1;
  return v_rol;
end;
$$;

create or replace function public.rodal_es_miembro(p_owner uuid, p_workspace text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.rodal_rol(p_owner, p_workspace) is not null;
$$;

create or replace function public.rodal_es_admin(p_owner uuid, p_workspace text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.rodal_rol(p_owner, p_workspace) in ('admin', 'root');
$$;

revoke all on function public.rodal_rol(uuid, text) from public;
revoke all on function public.rodal_es_miembro(uuid, text) from public;
revoke all on function public.rodal_es_admin(uuid, text) from public;
-- Las políticas RLS se evalúan como el usuario autenticado; necesita ejecutar
-- el helper. Es de solo lectura y no expone datos.
grant execute on function public.rodal_rol(uuid, text) to authenticated;
grant execute on function public.rodal_es_miembro(uuid, text) to authenticated;
grant execute on function public.rodal_es_admin(uuid, text) to authenticated;

-- 3.1.1 Predios permitidos por rol y asignación -------------------------------
-- Devuelve NULL cuando el usuario ve todos los predios (propietario/admin o
-- miembro con predios_todos=true) o un arreglo con los predios asignados.
-- Un arreglo vacío significa que el miembro no tiene predios asignados.
create or replace function public.rodal_predios_permitidos(p_owner uuid, p_workspace text)
returns text[]
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_uid   uuid := auth.uid();
  v_rol   text;
  v_todos boolean;
begin
  if v_uid is null or p_owner is null then
    return '{}'::text[];
  end if;
  if v_uid = p_owner then
    return null;
  end if;
  if public.rodal_rol(p_owner, v_ws) = 'root' then
    return null;
  end if;
  select m.rol, m.predios_todos into v_rol, v_todos
  from public.rodal_miembros m
  where m.owner_id = p_owner
    and m.workspace = v_ws
    and m.user_id = v_uid
    and m.activo = true
  limit 1;
  if v_rol is null then
    return '{}'::text[];
  end if;
  -- v3.52: fuera de admin/root no existe "todos los predios"; la bandera
  -- heredada predios_todos se ignora y solo cuentan asignaciones + creados.
  if v_rol in ('root', 'admin') then
    return null;
  end if;
  -- Predios asignados por el administrador + predios creados/dados de alta por
  -- el propio usuario (v3.39). El creador conserva acceso a su predio aunque
  -- todavía no tenga una asignación explícita.
  return coalesce((
    select array_agg(distinct q.predio_id order by q.predio_id)
    from (
      select mp.predio_id
      from public.rodal_miembro_predios mp
      where mp.owner_id = p_owner and mp.workspace = v_ws and mp.user_id = v_uid
      union
      select rp.id as predio_id
      from public.rodal_predios rp
      where rp.user_id = p_owner and rp.workspace = v_ws and rp.creado_por = v_uid
    ) q
  ), '{}'::text[]);
end;
$$;

create or replace function public.rodal_puede_predio(p_owner uuid, p_workspace text, p_predio_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.rodal_es_miembro(p_owner, p_workspace)
    and (
      public.rodal_predios_permitidos(p_owner, p_workspace) is null
      or (
        p_predio_id is not null
        and p_predio_id = any(public.rodal_predios_permitidos(p_owner, p_workspace))
      )
    );
$$;

create or replace function public.rodal_puede_gps(p_owner uuid, p_workspace text, p_predio_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.rodal_es_miembro(p_owner, p_workspace)
    and (
      public.rodal_predios_permitidos(p_owner, p_workspace) is null
      or coalesce(p_predio_id, '') = ''
      or p_predio_id = any(public.rodal_predios_permitidos(p_owner, p_workspace))
    );
$$;

create or replace function public.rodal_puede_autorizacion(p_owner uuid, p_workspace text, p_auth_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.rodal_es_miembro(p_owner, p_workspace)
    and (
      public.rodal_predios_permitidos(p_owner, p_workspace) is null
      or exists (
        select 1 from public.rodal_autorizaciones a
        where a.user_id = p_owner
          and a.workspace = coalesce(nullif(btrim(p_workspace), ''), 'principal')
          and a.id = p_auth_id
          and a.predio_id = any(public.rodal_predios_permitidos(p_owner, p_workspace))
      )
    );
$$;

create or replace function public.rodal_filtrar_estado(p_data jsonb, p_owner uuid, p_workspace text)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_all text[] := public.rodal_predios_permitidos(p_owner, p_workspace);
  v_predios jsonb;
  v_aut jsonb;
  v_gps jsonb;
begin
  if v_all is null or p_data is null then
    return p_data;
  end if;
  select coalesce(jsonb_agg(p order by ord), '[]'::jsonb) into v_predios
  from jsonb_array_elements(coalesce(p_data -> 'predios', '[]'::jsonb)) with ordinality as t(p, ord)
  where coalesce(p ->> 'id', '') = any(v_all);
  select coalesce(jsonb_agg(a order by ord), '[]'::jsonb) into v_aut
  from jsonb_array_elements(coalesce(p_data -> 'autorizaciones', '[]'::jsonb)) with ordinality as t(a, ord)
  where coalesce(a ->> 'predioId', '') = any(v_all);
  select coalesce(jsonb_agg(g order by ord), '[]'::jsonb) into v_gps
  from jsonb_array_elements(coalesce(p_data -> 'gps', '[]'::jsonb)) with ordinality as t(g, ord)
  where coalesce(g ->> 'predioId', '') = ''
     or coalesce(g ->> 'predioId', '') = any(v_all);
  return jsonb_set(jsonb_set(jsonb_set(p_data, '{predios}', v_predios, true), '{autorizaciones}', v_aut, true), '{gps}', v_gps, true);
end;
$$;

revoke all on function public.rodal_predios_permitidos(uuid, text) from public;
revoke all on function public.rodal_puede_predio(uuid, text, text) from public;
revoke all on function public.rodal_puede_gps(uuid, text, text) from public;
revoke all on function public.rodal_puede_autorizacion(uuid, text, text) from public;
revoke all on function public.rodal_filtrar_estado(jsonb, uuid, text) from public;
grant execute on function public.rodal_predios_permitidos(uuid, text) to authenticated;
grant execute on function public.rodal_puede_predio(uuid, text, text) to authenticated;
grant execute on function public.rodal_puede_gps(uuid, text, text) to authenticated;
grant execute on function public.rodal_puede_autorizacion(uuid, text, text) to authenticated;
grant execute on function public.rodal_filtrar_estado(jsonb, uuid, text) to authenticated;

-- 3.2 RLS: solo lectura para miembros activos; escritura vía RPC -------------
alter table public.rodal_snapshots enable row level security;
alter table public.rodal_predios    enable row level security;
alter table public.rodal_rodales    enable row level security;
alter table public.rodal_marqueos   enable row level security;
alter table public.rodal_marcas     enable row level security;
alter table public.rodal_fauna      enable row level security;
alter table public.rodal_sanidad    enable row level security;
alter table public.rodal_config     enable row level security;
alter table public.rodal_autorizaciones            enable row level security;
alter table public.rodal_autorizacion_anualidades  enable row level security;
alter table public.rodal_autorizacion_vertices     enable row level security;
alter table public.rodal_miembros                  enable row level security;
alter table public.rodal_miembro_predios           enable row level security;
alter table public.rodal_perfiles                  enable row level security;
alter table public.rodal_gps_registros             enable row level security;

drop policy if exists "rodal_snapshots_own" on public.rodal_snapshots;
drop policy if exists "rodal_predios_own" on public.rodal_predios;
drop policy if exists "rodal_rodales_own" on public.rodal_rodales;
drop policy if exists "rodal_marqueos_own" on public.rodal_marqueos;
drop policy if exists "rodal_marcas_own" on public.rodal_marcas;
drop policy if exists "rodal_fauna_own" on public.rodal_fauna;
drop policy if exists "rodal_sanidad_own" on public.rodal_sanidad;
drop policy if exists "rodal_config_own" on public.rodal_config;
drop policy if exists "rodal_autorizaciones_own" on public.rodal_autorizaciones;
drop policy if exists "rodal_auto_anualidades_own" on public.rodal_autorizacion_anualidades;
drop policy if exists "rodal_auto_vertices_own" on public.rodal_autorizacion_vertices;

-- La copia JSON completa solo se lee directamente por administradores; los
-- miembros usan la RPC rodal_estado, que filtra por predios asignados.
drop policy if exists "rodal_snapshots_miembro" on public.rodal_snapshots;
create policy "rodal_snapshots_miembro" on public.rodal_snapshots
  for select to authenticated using (public.rodal_es_admin(user_id, workspace));

drop policy if exists "rodal_predios_miembro" on public.rodal_predios;
create policy "rodal_predios_miembro" on public.rodal_predios
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, id));

drop policy if exists "rodal_rodales_miembro" on public.rodal_rodales;
create policy "rodal_rodales_miembro" on public.rodal_rodales
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_marqueos_miembro" on public.rodal_marqueos;
create policy "rodal_marqueos_miembro" on public.rodal_marqueos
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_marcas_miembro" on public.rodal_marcas;
create policy "rodal_marcas_miembro" on public.rodal_marcas
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_fauna_miembro" on public.rodal_fauna;
create policy "rodal_fauna_miembro" on public.rodal_fauna
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_sanidad_miembro" on public.rodal_sanidad;
create policy "rodal_sanidad_miembro" on public.rodal_sanidad
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_config_miembro" on public.rodal_config;
create policy "rodal_config_miembro" on public.rodal_config
  for select to authenticated using (public.rodal_es_miembro(user_id, workspace));

drop policy if exists "rodal_autorizaciones_miembro" on public.rodal_autorizaciones;
create policy "rodal_autorizaciones_miembro" on public.rodal_autorizaciones
  for select to authenticated using (public.rodal_puede_predio(user_id, workspace, predio_id));

drop policy if exists "rodal_auto_anualidades_miembro" on public.rodal_autorizacion_anualidades;
create policy "rodal_auto_anualidades_miembro" on public.rodal_autorizacion_anualidades
  for select to authenticated using (public.rodal_puede_autorizacion(user_id, workspace, autorizacion_id));

drop policy if exists "rodal_auto_vertices_miembro" on public.rodal_autorizacion_vertices;
create policy "rodal_auto_vertices_miembro" on public.rodal_autorizacion_vertices
  for select to authenticated using (public.rodal_puede_autorizacion(user_id, workspace, autorizacion_id));

drop policy if exists "rodal_miembros_select" on public.rodal_miembros;
create policy "rodal_miembros_select" on public.rodal_miembros
  for select to authenticated using (
    auth.uid() = owner_id or auth.uid() = user_id or public.rodal_es_admin(owner_id, workspace)
  );

drop policy if exists "rodal_miembro_predios_select" on public.rodal_miembro_predios;
create policy "rodal_miembro_predios_select" on public.rodal_miembro_predios
  for select to authenticated using (
    auth.uid() = user_id or public.rodal_es_admin(owner_id, workspace)
  );

drop policy if exists "rodal_perfiles_select" on public.rodal_perfiles;
create policy "rodal_perfiles_select" on public.rodal_perfiles
  for select to authenticated using (
    auth.uid() = user_id or owner_id = auth.uid()
  );

drop policy if exists "rodal_gps_registros_miembro" on public.rodal_gps_registros;
create policy "rodal_gps_registros_miembro" on public.rodal_gps_registros
  for select to authenticated using (
    public.rodal_puede_gps(user_id, workspace, predio_id)
  );

-- Sin DML directo: aunque alguien llame a PostgREST con su JWT, solo podrá
-- escribir a través de las RPC (que validan rol y revisión).
revoke all on table public.rodal_snapshots                    from public, anon, authenticated;
revoke all on table public.rodal_predios                      from public, anon, authenticated;
revoke all on table public.rodal_rodales                      from public, anon, authenticated;
revoke all on table public.rodal_marqueos                     from public, anon, authenticated;
revoke all on table public.rodal_marcas                       from public, anon, authenticated;
revoke all on table public.rodal_fauna                        from public, anon, authenticated;
revoke all on table public.rodal_sanidad                      from public, anon, authenticated;
revoke all on table public.rodal_config                       from public, anon, authenticated;
revoke all on table public.rodal_autorizaciones               from public, anon, authenticated;
revoke all on table public.rodal_autorizacion_anualidades     from public, anon, authenticated;
revoke all on table public.rodal_autorizacion_vertices        from public, anon, authenticated;
revoke all on table public.rodal_miembros                     from public, anon, authenticated;
revoke all on table public.rodal_miembro_predios              from public, anon, authenticated;
revoke all on table public.rodal_perfiles                     from public, anon, authenticated;
revoke all on table public.rodal_gps_registros                from public, anon, authenticated;

grant select on public.rodal_snapshots                to authenticated;
grant select on public.rodal_predios                  to authenticated;
grant select on public.rodal_rodales                  to authenticated;
grant select on public.rodal_marqueos                 to authenticated;
grant select on public.rodal_marcas                   to authenticated;
grant select on public.rodal_fauna                    to authenticated;
grant select on public.rodal_sanidad                  to authenticated;
grant select on public.rodal_config                   to authenticated;
grant select on public.rodal_autorizaciones           to authenticated;
grant select on public.rodal_autorizacion_anualidades to authenticated;
grant select on public.rodal_autorizacion_vertices    to authenticated;
grant select on public.rodal_miembros                 to authenticated;
grant select on public.rodal_miembro_predios          to authenticated;
grant select on public.rodal_perfiles                 to authenticated;
grant select on public.rodal_gps_registros            to authenticated;

-- ----------------------------------------------------------------------------
-- 4. Utilidades
-- ----------------------------------------------------------------------------
create or replace function public.rodal_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists rodal_snapshots_touch on public.rodal_snapshots;
create trigger rodal_snapshots_touch
  before update on public.rodal_snapshots
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_miembros_touch on public.rodal_miembros;
create trigger rodal_miembros_touch
  before update on public.rodal_miembros
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_predios_touch on public.rodal_predios;
create trigger rodal_predios_touch
  before update on public.rodal_predios
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_rodales_touch on public.rodal_rodales;
create trigger rodal_rodales_touch
  before update on public.rodal_rodales
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_marqueos_touch on public.rodal_marqueos;
create trigger rodal_marqueos_touch
  before update on public.rodal_marqueos
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_marcas_touch on public.rodal_marcas;
create trigger rodal_marcas_touch
  before update on public.rodal_marcas
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_fauna_touch on public.rodal_fauna;
create trigger rodal_fauna_touch
  before update on public.rodal_fauna
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_sanidad_touch on public.rodal_sanidad;
create trigger rodal_sanidad_touch
  before update on public.rodal_sanidad
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_config_touch on public.rodal_config;
create trigger rodal_config_touch
  before update on public.rodal_config
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_autorizaciones_touch on public.rodal_autorizaciones;
create trigger rodal_autorizaciones_touch
  before update on public.rodal_autorizaciones
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_auto_anualidades_touch on public.rodal_autorizacion_anualidades;
create trigger rodal_auto_anualidades_touch
  before update on public.rodal_autorizacion_anualidades
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_auto_vertices_touch on public.rodal_autorizacion_vertices;
create trigger rodal_auto_vertices_touch
  before update on public.rodal_autorizacion_vertices
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_gps_registros_touch on public.rodal_gps_registros;
create trigger rodal_gps_registros_touch
  before update on public.rodal_gps_registros
  for each row execute function public.rodal_touch_updated_at();

-- Convierte texto ISO a timestamptz sin romper la sincronización si viene vacío.
create or replace function public.rodal_ts(txt text)
returns timestamptz
language plpgsql
immutable
as $$
begin
  if txt is null or btrim(txt) = '' then
    return null;
  end if;
  return txt::timestamptz;
exception when others then
  return null;
end;
$$;

create or replace function public.rodal_fecha(txt text)
returns date
language plpgsql
immutable
as $$
begin
  if txt is null or btrim(txt) = '' then
    return null;
  end if;
  return txt::date;
exception when others then
  return null;
end;
$$;

-- Quita los campos de auditoría de un predio para comparar si su contenido
-- cambió realmente durante la sincronización (v3.39).
create or replace function public.rodal_predio_sin_auditoria(p jsonb)
returns jsonb
language sql
immutable
as $$
  select coalesce(p, '{}'::jsonb)
    - 'creadoPor' - 'creadoPorEmail' - 'creadoEn'
    - 'actualizadoPor' - 'actualizadoPorEmail' - 'actualizadoEn';
$$;
revoke all on function public.rodal_predio_sin_auditoria(jsonb) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 5. Espacios, equipo y sincronización colaborativa
-- ----------------------------------------------------------------------------

-- 5.1 Espacios visibles para el usuario autenticado --------------------------
-- Devuelve los espacios propios (donde es propietario/admin) y aquellos donde
-- fue agregado como miembro activo. Siempre incluye "principal" propio aunque
-- todavía no tenga copia en la nube.
drop function if exists public.rodal_mis_espacios();
create function public.rodal_mis_espacios()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
with mis as (
  select s.user_id as owner_id, s.workspace, 'admin'::text as rol, true as propio,
         s.revision, s.updated_at, coalesce(s.updated_by_email, '') as updated_by_email,
         jsonb_array_length(coalesce(s.data -> 'predios', '[]'::jsonb)) as predios,
         coalesce((s.data ->> 'demo')::boolean, false) as demo
  from public.rodal_snapshots s
  where s.user_id = auth.uid()
  union all
  select m.owner_id, m.workspace, m.rol, false as propio,
         coalesce(s.revision, 0), s.updated_at, coalesce(s.updated_by_email, ''),
         jsonb_array_length(coalesce(s.data -> 'predios', '[]'::jsonb)),
         coalesce((s.data ->> 'demo')::boolean, false)
  from public.rodal_miembros m
  left join public.rodal_snapshots s
    on s.user_id = m.owner_id and s.workspace = m.workspace
  where m.user_id = auth.uid() and m.activo = true
),
todos as (
  select * from mis
  union all
  select auth.uid(), 'principal'::text, 'admin'::text, true,
         0::bigint, null::timestamptz, '', 0, false
  where auth.uid() is not null
    and not exists (select 1 from mis where mis.owner_id = auth.uid() and mis.workspace = 'principal')
    and not exists (
      select 1 from public.rodal_miembros m
      where m.user_id = auth.uid() and m.activo = true
    )
)
select coalesce(jsonb_agg(jsonb_build_object(
  'owner_id', owner_id,
  'workspace', workspace,
  'rol', rol,
  'propio', propio,
  'revision', revision,
  'updated_at', updated_at,
  'updated_by_email', updated_by_email,
  'predios', predios,
  'demo', demo
) order by propio desc, updated_at desc nulls last), '[]'::jsonb)
from todos;
$$;

-- 5.2 Equipo ------------------------------------------------------------------
drop function if exists public.rodal_miembros_listar(text, uuid);
create function public.rodal_miembros_listar(p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_out   jsonb;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(x order by (x ->> 'propietario') desc, (x ->> 'email')), '[]'::jsonb)
  into v_out
  from (
    select jsonb_build_object(
      'user_id', u.id,
      'email', coalesce(u.email, ''),
      'usuario', coalesce(p.usuario, split_part(coalesce(u.email, ''), '@', 1)),
      'nombre', coalesce(p.nombre, ''),
      'rol', case when p.es_root then 'root' else 'admin' end,
      'activo', true,
      'propietario', true,
      'creado', null,
      'predios', null,
      'prediosTodos', true
    ) as x
    from auth.users u
    left join public.rodal_perfiles p on p.user_id = u.id
    where u.id = v_owner
    union all
    select jsonb_build_object(
      'user_id', m.user_id,
      'email', coalesce(u.email, m.email, ''),
      'usuario', coalesce(p.usuario, split_part(coalesce(u.email, m.email, ''), '@', 1)),
      'nombre', coalesce(p.nombre, ''),
      'rol', case when p.es_root then 'root' else m.rol end,
      'activo', m.activo,
      'propietario', false,
      'creado', m.created_at,
      'predios', coalesce((
        select jsonb_agg(mp.predio_id order by mp.predio_id)
        from public.rodal_miembro_predios mp
        where mp.owner_id = m.owner_id and mp.workspace = m.workspace and mp.user_id = m.user_id
      ), '[]'::jsonb),
      'prediosCreados', coalesce((
        select jsonb_agg(rp.id order by rp.id)
        from public.rodal_predios rp
        where rp.user_id = m.owner_id and rp.workspace = m.workspace and rp.creado_por = m.user_id
      ), '[]'::jsonb),
      'prediosTodos', (m.rol in ('root', 'admin'))
    ) as x
    from public.rodal_miembros m
    left join auth.users u on u.id = m.user_id
    left join public.rodal_perfiles p on p.user_id = m.user_id
    where m.owner_id = v_owner and m.workspace = v_ws
  ) t;

  return jsonb_build_object('ok', true, 'owner_id', v_owner, 'workspace', v_ws, 'rol', v_rol, 'miembros', v_out);
end;
$$;

drop function if exists public.rodal_miembro_agregar(text, text, text, uuid);
drop function if exists public.rodal_miembro_agregar(text, text, text, uuid, text[], boolean);
create function public.rodal_miembro_agregar(
  p_workspace text,
  p_email     text,
  p_rol       text default 'campo',
  p_owner     uuid default null,
  p_predios   text[] default null,
  p_todos     boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_owner  uuid := coalesce(p_owner, auth.uid());
  v_ws     text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_email  text := lower(btrim(coalesce(p_email, '')));
  v_rol    text := lower(btrim(coalesce(p_rol, 'campo')));
  v_target uuid;
  v_temail text;
  v_todos  boolean;
  v_predios jsonb;
  v_usuario text;
  v_nombre text;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  if not public.rodal_es_admin(v_owner, v_ws) then
    raise exception 'SIN_PERMISO|Solo un administrador puede gestionar el equipo' using errcode = '42501';
  end if;
  if v_rol not in ('root', 'admin', 'tecnico', 'campo') then
    raise exception 'ROL_INVALIDO|El rol debe ser root, admin, tecnico o campo';
  end if;
  if v_rol = 'root' and public.rodal_rol(v_owner, v_ws) <> 'root' then
    raise exception 'SIN_PERMISO|Solo root puede asignar el rol root' using errcode = '42501';
  end if;
  if v_email = '' then
    raise exception 'CORREO_REQUERIDO|Escribe el correo del usuario';
  end if;
  select u.id, u.email into v_target, v_temail
  from auth.users u
  where lower(u.email) = v_email
  limit 1;
  if v_target is null then
    raise exception 'USUARIO_NO_ENCONTRADO|No existe una cuenta de Supabase con ese correo. Créala primero en Authentication → Users.';
  end if;
  if v_target = v_owner then
    raise exception 'ES_PROPIETARIO|El propietario del espacio ya es administrador';
  end if;

  -- Perfil de acceso a la app: si la cuenta se agrega por correo, queda ligada
  -- al administrador que la invitó para poder bloquear su ingreso si se quita.
  v_usuario := lower(regexp_replace(split_part(coalesce(v_temail, v_email), '@', 1), '[^a-zA-Z0-9._-]', '', 'g'));
  if length(v_usuario) < 3 then
    v_usuario := 'user_' || substr(replace(v_target::text, '-', ''), 1, 6);
  end if;
  v_usuario := left(v_usuario, 28);
  if exists (select 1 from public.rodal_perfiles p where lower(p.usuario) = lower(v_usuario) and p.user_id <> v_target) then
    v_usuario := left(v_usuario, 23) || '_' || substr(replace(v_target::text, '-', ''), 1, 4);
  end if;
  v_nombre := v_usuario;
  insert into public.rodal_perfiles (user_id, usuario, nombre, email, owner_id, creada_por_admin)
  values (v_target, v_usuario, v_nombre, coalesce(v_temail, v_email), v_owner, false)
  on conflict (user_id) do update set
    owner_id = v_owner,
    email = excluded.email,
    actualizado = now();

  -- v3.52: solo admin/root ven todos los predios. Todo miembro nuevo inicia
  -- sin acceso a los predios de la nube: solo ve los que cree y los que el
  -- administrador le asigne explícitamente en p_predios.
  v_todos := v_rol in ('root', 'admin');

  insert into public.rodal_miembros (owner_id, workspace, user_id, email, rol, activo, predios_todos, updated_at)
  values (v_owner, v_ws, v_target, coalesce(v_temail, v_email), v_rol, true, v_todos, now())
  on conflict (owner_id, workspace, user_id) do update set
    email        = excluded.email,
    rol          = excluded.rol,
    activo       = true,
    predios_todos = excluded.predios_todos,
    updated_at   = now();

  delete from public.rodal_miembro_predios
   where owner_id = v_owner and workspace = v_ws and user_id = v_target;
  if not v_todos and p_predios is not null then
    insert into public.rodal_miembro_predios (owner_id, workspace, user_id, predio_id)
    select distinct v_owner, v_ws, v_target, pid
    from unnest(p_predios) as pid
    where exists (
      select 1 from public.rodal_predios rp
      where rp.user_id = v_owner and rp.workspace = v_ws and rp.id = pid
    )
    on conflict do nothing;
  end if;
  select coalesce(jsonb_agg(mp.predio_id order by mp.predio_id), '[]'::jsonb)
    into v_predios
  from public.rodal_miembro_predios mp
  where mp.owner_id = v_owner and mp.workspace = v_ws and mp.user_id = v_target;

  return jsonb_build_object('ok', true, 'user_id', v_target, 'email', coalesce(v_temail, v_email), 'rol', v_rol, 'activo', true, 'predios', v_predios, 'prediosTodos', v_todos);
end;
$$;

drop function if exists public.rodal_miembro_actualizar(text, uuid, text, boolean, uuid);
drop function if exists public.rodal_miembro_actualizar(text, uuid, text, boolean, uuid, text[], boolean);
create function public.rodal_miembro_actualizar(
  p_workspace text,
  p_user_id   uuid,
  p_rol       text default null,
  p_activo    boolean default null,
  p_owner     uuid default null,
  p_predios   text[] default null,
  p_todos     boolean default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_owner   uuid := coalesce(p_owner, auth.uid());
  v_ws      text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol     text := nullif(lower(btrim(coalesce(p_rol, ''))), '');
  v_old_rol text;
  v_old_todos boolean;
  v_next_rol text;
  v_todos   boolean;
  v_predios jsonb;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  if not public.rodal_es_admin(v_owner, v_ws) then
    raise exception 'SIN_PERMISO|Solo un administrador puede gestionar el equipo' using errcode = '42501';
  end if;
  if p_user_id = v_owner then
    raise exception 'ES_PROPIETARIO|El propietario del espacio no se puede modificar';
  end if;
  if v_rol is not null and v_rol not in ('root', 'admin', 'tecnico', 'campo') then
    raise exception 'ROL_INVALIDO|El rol debe ser root, admin, tecnico o campo';
  end if;
  if v_rol = 'root' and public.rodal_rol(v_owner, v_ws) <> 'root' then
    raise exception 'SIN_PERMISO|Solo root puede asignar el rol root' using errcode = '42501';
  end if;
  if exists (select 1 from public.rodal_perfiles p where p.user_id = p_user_id and p.es_root = true)
     and public.rodal_rol(v_owner, v_ws) <> 'root' then
    raise exception 'SIN_PERMISO|Solo root puede modificar cuentas root' using errcode = '42501';
  end if;
  select m.rol, m.predios_todos into v_old_rol, v_old_todos
  from public.rodal_miembros m
  where m.owner_id = v_owner and m.workspace = v_ws and m.user_id = p_user_id
  for update;
  if not found then
    raise exception 'MIEMBRO_NO_ENCONTRADO|El usuario ya no pertenece al equipo';
  end if;

  v_next_rol := coalesce(v_rol, v_old_rol);
  -- v3.52: solo admin/root tienen acceso global; para los demás siempre se
  -- gestionan asignaciones explícitas (p_predios). Se ignora p_todos=true.
  v_todos := v_next_rol in ('admin', 'root');

  update public.rodal_miembros
     set rol = v_next_rol,
         activo = coalesce(p_activo, activo),
         predios_todos = v_todos,
         updated_at = now()
   where owner_id = v_owner and workspace = v_ws and user_id = p_user_id;

  if p_predios is not null or (v_rol is not null and v_next_rol not in ('admin', 'root') and v_old_rol in ('admin', 'root')) then
    delete from public.rodal_miembro_predios
     where owner_id = v_owner and workspace = v_ws and user_id = p_user_id;
    if not v_todos and p_predios is not null then
      insert into public.rodal_miembro_predios (owner_id, workspace, user_id, predio_id)
      select distinct v_owner, v_ws, p_user_id, pid
      from unnest(p_predios) as pid
      where exists (
        select 1 from public.rodal_predios rp
        where rp.user_id = v_owner and rp.workspace = v_ws and rp.id = pid
      )
      on conflict do nothing;
    end if;
  end if;
  select coalesce(jsonb_agg(mp.predio_id order by mp.predio_id), '[]'::jsonb)
    into v_predios
  from public.rodal_miembro_predios mp
  where mp.owner_id = v_owner and mp.workspace = v_ws and mp.user_id = p_user_id;

  return jsonb_build_object('ok', true, 'user_id', p_user_id, 'rol', v_next_rol, 'predios', v_predios, 'prediosTodos', v_todos);
end;
$$;

drop function if exists public.rodal_miembro_quitar(text, uuid, uuid);
create function public.rodal_miembro_quitar(
  p_workspace text,
  p_user_id   uuid,
  p_owner     uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  if not public.rodal_es_admin(v_owner, v_ws) then
    raise exception 'SIN_PERMISO|Solo un administrador puede gestionar el equipo' using errcode = '42501';
  end if;
  if p_user_id = v_owner then
    raise exception 'ES_PROPIETARIO|El propietario del espacio no se puede quitar';
  end if;
  if exists (select 1 from public.rodal_perfiles p where p.user_id = p_user_id and p.es_root = true)
     and public.rodal_rol(v_owner, v_ws) <> 'root' then
    raise exception 'SIN_PERMISO|Solo root puede quitar cuentas root' using errcode = '42501';
  end if;
  delete from public.rodal_miembros
   where owner_id = v_owner and workspace = v_ws and user_id = p_user_id;
  if not found then
    raise exception 'MIEMBRO_NO_ENCONTRADO|El usuario ya no pertenece al equipo';
  end if;
  return jsonb_build_object('ok', true, 'user_id', p_user_id);
end;
$$;

-- v3.52: los predios creados por un miembro se reflejan en su asignación
-- explícita para que el panel del administrador los muestre y pueda gestionarlos.
insert into public.rodal_miembro_predios (owner_id, workspace, user_id, predio_id)
select rp.user_id, rp.workspace, rp.creado_por, rp.id
from public.rodal_predios rp
join public.rodal_miembros m
  on m.owner_id = rp.user_id and m.workspace = rp.workspace and m.user_id = rp.creado_por
where rp.creado_por is not null
on conflict do nothing;

-- 5.2.1 Perfil y acceso a la aplicación desde Supabase (v3.36) ----------------
-- Devuelve el perfil del usuario autenticado; si no existe lo crea a partir de
-- su correo de Auth. El nombre de usuario es único (sin distinguir mayúsculas).
drop function if exists public.rodal_perfil_actual();
create function public.rodal_perfil_actual()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_email  text;
  v_nombre text;
  v_usuario text;
  v_owner  uuid;
  v_prof   record;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  select * into v_prof from public.rodal_perfiles where user_id = v_uid;
  if found then
    return jsonb_build_object(
      'user_id', v_prof.user_id, 'usuario', v_prof.usuario, 'nombre', v_prof.nombre,
      'email', v_prof.email, 'owner_id', v_prof.owner_id,
      'es_root', coalesce(v_prof.es_root, false), 'activo', coalesce(v_prof.activo, true)
    );
  end if;
  select lower(coalesce(
    auth.jwt() ->> 'email',
    (select u.email from auth.users u where u.id = v_uid),
    ''
  )) into v_email;
  v_nombre := coalesce(
    nullif(btrim(auth.jwt() -> 'user_metadata' ->> 'nombre'), ''),
    nullif(btrim(auth.jwt() -> 'user_metadata' ->> 'name'), ''),
    split_part(v_email, '@', 1)
  );
  v_usuario := lower(regexp_replace(
    coalesce(nullif(btrim(auth.jwt() -> 'user_metadata' ->> 'usuario'), ''), split_part(v_email, '@', 1)),
    '[^a-zA-Z0-9._-]', '', 'g'
  ));
  if length(v_usuario) < 3 then
    v_usuario := 'user_' || substr(replace(v_uid::text, '-', ''), 1, 6);
  end if;
  v_usuario := left(v_usuario, 28);
  if exists (select 1 from public.rodal_perfiles p where lower(p.usuario) = lower(v_usuario)) then
    v_usuario := left(v_usuario, 23) || '_' || substr(replace(v_uid::text, '-', ''), 1, 4);
  end if;
  begin
    v_owner := nullif(auth.jwt() -> 'user_metadata' ->> 'owner_id', '')::uuid;
  exception when others then
    v_owner := null;
  end;
  insert into public.rodal_perfiles (user_id, usuario, nombre, email, owner_id, creada_por_admin)
  values (v_uid, v_usuario, v_nombre, v_email, v_owner, false)
  on conflict (user_id) do nothing;
  select * into v_prof from public.rodal_perfiles where user_id = v_uid;
  return jsonb_build_object(
    'user_id', v_prof.user_id, 'usuario', v_prof.usuario, 'nombre', v_prof.nombre,
    'email', v_prof.email, 'owner_id', v_prof.owner_id,
    'es_root', coalesce(v_prof.es_root, false), 'activo', coalesce(v_prof.activo, true)
  );
end;
$$;

-- Resuelve el espacio, rol, predios y perfil del usuario autenticado para el
-- inicio de sesión desde cualquier equipo. Si la cuenta fue creada como
-- miembro por un administrador y su membresía está inactiva o eliminada,
-- devuelve ok=false con CUENTA_INACTIVA.
drop function if exists public.rodal_acceso_actual(uuid, text);
create function public.rodal_acceso_actual(p_owner uuid default null, p_workspace text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid    uuid := auth.uid();
  v_ws     text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_prof   jsonb;
  v_member record;
  v_owner  uuid;
  v_rol    text;
  v_todos  boolean;
  v_predios jsonb;
  v_prof_owner uuid;
  v_own_ws text;
  v_es_root boolean;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  v_prof := public.rodal_perfil_actual();
  if coalesce((v_prof ->> 'activo')::boolean, true) = false then
    return jsonb_build_object('ok', false, 'code', 'CUENTA_INACTIVA', 'message', 'Tu cuenta está desactivada. Contacta al administrador.');
  end if;
  v_prof_owner := nullif(v_prof ->> 'owner_id', '')::uuid;
  v_es_root := coalesce((v_prof ->> 'es_root')::boolean, false);

  select m.owner_id, m.workspace, m.rol, m.predios_todos
    into v_member
  from public.rodal_miembros m
  where m.user_id = v_uid
    and m.activo = true
    and (p_owner is null or m.owner_id = p_owner)
    and (nullif(btrim(p_workspace), '') is null or m.workspace = v_ws)
  order by (m.owner_id = p_owner) desc nulls last, m.created_at asc
  limit 1;

  if found then
    v_owner := v_member.owner_id;
    v_ws := v_member.workspace;
    if v_es_root then
      return jsonb_build_object(
        'ok', true, 'user_id', v_uid,
        'email', v_prof ->> 'email', 'usuario', v_prof ->> 'usuario', 'nombre', v_prof ->> 'nombre',
        'owner_id', v_owner, 'workspace', v_ws, 'rol', 'root', 'propio', false, 'activo', true,
        'predios', '[]'::jsonb, 'prediosTodos', true, 'es_root', true
      );
    end if;
    v_rol := v_member.rol;
    v_todos := v_member.rol in ('root', 'admin');
    select coalesce(jsonb_agg(mp.predio_id order by mp.predio_id), '[]'::jsonb)
      into v_predios
    from public.rodal_miembro_predios mp
    where mp.owner_id = v_owner and mp.workspace = v_ws and mp.user_id = v_uid;
    return jsonb_build_object(
      'ok', true, 'user_id', v_uid,
      'email', v_prof ->> 'email', 'usuario', v_prof ->> 'usuario', 'nombre', v_prof ->> 'nombre',
      'owner_id', v_owner, 'workspace', v_ws, 'rol', v_rol, 'propio', false, 'activo', true,
      'predios', v_predios, 'prediosTodos', v_todos, 'es_root', false
    );
  end if;

  /* Cuenta root global: puede usar su propio espacio aunque no tenga membresía. */
  if v_es_root then
    select coalesce(
      (select s.workspace from public.rodal_snapshots s where s.user_id = v_uid order by s.updated_at desc nulls last limit 1),
      (select pr.workspace from public.rodal_predios pr where pr.user_id = v_uid order by pr.updated_at limit 1),
      nullif(btrim(p_workspace), ''),
      'principal'
    ) into v_own_ws;
    return jsonb_build_object(
      'ok', true, 'user_id', v_uid,
      'email', v_prof ->> 'email', 'usuario', v_prof ->> 'usuario', 'nombre', v_prof ->> 'nombre',
      'owner_id', v_uid, 'workspace', v_own_ws, 'rol', 'root', 'propio', true, 'activo', true,
      'predios', '[]'::jsonb, 'prediosTodos', true, 'es_root', true
    );
  end if;

  if p_owner is not null and p_owner <> v_uid then
    return jsonb_build_object('ok', false, 'code', 'CUENTA_INACTIVA', 'message', 'Tu cuenta no tiene acceso activo a este espacio de trabajo.');
  end if;
  if v_prof_owner is not null and v_prof_owner <> v_uid then
    if exists (select 1 from public.rodal_snapshots s where s.user_id = v_uid)
       or exists (select 1 from public.rodal_predios pr where pr.user_id = v_uid) then
      select coalesce(
        (select s.workspace from public.rodal_snapshots s where s.user_id = v_uid order by s.updated_at desc nulls last limit 1),
        (select pr.workspace from public.rodal_predios pr where pr.user_id = v_uid order by pr.updated_at limit 1),
        'principal'
      ) into v_own_ws;
      return jsonb_build_object(
        'ok', true, 'user_id', v_uid,
        'email', v_prof ->> 'email', 'usuario', v_prof ->> 'usuario', 'nombre', v_prof ->> 'nombre',
        'owner_id', v_uid, 'workspace', coalesce(nullif(btrim(p_workspace), ''), v_own_ws),
        'rol', 'admin', 'propio', true, 'activo', true, 'predios', '[]'::jsonb, 'prediosTodos', true,
        'es_root', false
      );
    end if;
    return jsonb_build_object('ok', false, 'code', 'CUENTA_INACTIVA', 'message', 'Tu cuenta está desactivada o fue retirada del equipo. Contacta al administrador.');
  end if;
  return jsonb_build_object(
    'ok', true, 'user_id', v_uid,
    'email', v_prof ->> 'email', 'usuario', v_prof ->> 'usuario', 'nombre', v_prof ->> 'nombre',
    'owner_id', v_uid, 'workspace', v_ws, 'rol', 'admin', 'propio', true, 'activo', true,
    'predios', '[]'::jsonb, 'prediosTodos', true, 'es_root', false
  );
end;
$$;

revoke all on function public.rodal_perfil_actual() from public;
revoke all on function public.rodal_acceso_actual(uuid, text) from public;
grant execute on function public.rodal_perfil_actual() to authenticated;
grant execute on function public.rodal_acceso_actual(uuid, text) to authenticated;

-- 5.2.2 Resolución de cuenta para el ingreso desde cualquier equipo (v3.36) --
-- Devuelve el correo de Supabase Auth a partir del nombre de usuario del
-- perfil. Se usa antes de autenticar en la pantalla de ingreso.
drop function if exists public.rodal_usuario_email(text);
create function public.rodal_usuario_email(p_usuario text)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select p.email
  from public.rodal_perfiles p
  where lower(p.usuario) = lower(btrim(coalesce(p_usuario, '')))
  limit 1;
$$;

-- Indica si el proyecto ya tiene perfiles de acceso. Sirve para permitir el
-- primer acceso de instalación con la cuenta base local solo antes de que el
-- administrador cree/migre cuentas a Supabase.
drop function if exists public.rodal_hay_perfiles();
create function public.rodal_hay_perfiles()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.rodal_perfiles);
$$;

revoke all on function public.rodal_usuario_email(text) from public;
revoke all on function public.rodal_hay_perfiles() from public;
grant execute on function public.rodal_usuario_email(text) to anon, authenticated;
grant execute on function public.rodal_hay_perfiles() to anon, authenticated;

-- 5.3 Estado remoto con revisión ---------------------------------------------
drop function if exists public.rodal_estado(text);
drop function if exists public.rodal_estado(text, uuid);
create function public.rodal_estado(p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_permitidos text[];
  v_prof_usuario text;
  v_prof_nombre  text;
  v_row   record;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    return null;
  end if;
  v_permitidos := public.rodal_predios_permitidos(v_owner, v_ws);
  select s.user_id, s.workspace, s.data, s.revision, s.updated_at, s.device_id,
         s.updated_by, s.updated_by_email, s.updated_by_usuario, s.updated_by_nombre,
         s.updated_by_rol, s.updated_meta
    into v_row
  from public.rodal_snapshots s
  where s.user_id = v_owner and s.workspace = v_ws;
  if not found then
    return null;
  end if;
  select p.usuario, p.nombre into v_prof_usuario, v_prof_nombre
  from public.rodal_perfiles p where p.user_id = v_row.updated_by;
  return jsonb_build_object(
    'owner_id', v_row.user_id,
    'workspace', v_row.workspace,
    'data', public.rodal_filtrar_estado(v_row.data, v_owner, v_ws),
    'revision', v_row.revision,
    'updated_at', v_row.updated_at,
    'device_id', coalesce(v_row.device_id, ''),
    'updated_by', v_row.updated_by,
    'updated_by_email', coalesce(v_row.updated_by_email, ''),
    'updated_by_usuario', coalesce(nullif(v_row.updated_by_usuario, ''), v_prof_usuario, ''),
    'updated_by_nombre', coalesce(nullif(v_row.updated_by_nombre, ''), v_prof_nombre, ''),
    'updated_by_rol', coalesce(v_row.updated_by_rol, ''),
    'updated_meta', coalesce(v_row.updated_meta, '{}'::jsonb),
    'puede_sincronizar', (v_rol in ('admin', 'root') or v_permitidos is null or coalesce(cardinality(v_permitidos), 0) > 0),
    'rol', v_rol
  );
end;
$$;

-- 5.3.1 Metadatos de revisión ------------------------------------------------
-- Consulta ligera para saber si la nube cambió antes de descargar todo el
-- estado (que con shapefiles reales puede pesar varios MB).
drop function if exists public.rodal_estado_meta(text, uuid);
create function public.rodal_estado_meta(p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_permitidos text[];
  v_prof_usuario text;
  v_prof_nombre  text;
  v_row   record;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo' using errcode = '42501';
  end if;
  v_permitidos := public.rodal_predios_permitidos(v_owner, v_ws);
  select s.revision, s.updated_at, s.device_id, s.updated_by, s.updated_by_email,
         s.updated_by_usuario, s.updated_by_nombre, s.updated_by_rol, s.updated_meta
    into v_row
  from public.rodal_snapshots s
  where s.user_id = v_owner and s.workspace = v_ws;
  if not found then
    return jsonb_build_object(
      'exists', false,
      'owner_id', v_owner,
      'workspace', v_ws,
      'revision', 0,
      'puede_sincronizar', (v_rol in ('admin', 'root') or v_permitidos is null or coalesce(cardinality(v_permitidos), 0) > 0),
      'rol', v_rol
    );
  end if;
  select p.usuario, p.nombre into v_prof_usuario, v_prof_nombre
  from public.rodal_perfiles p where p.user_id = v_row.updated_by;
  return jsonb_build_object(
    'exists', true,
    'owner_id', v_owner,
    'workspace', v_ws,
    'revision', v_row.revision,
    'updated_at', v_row.updated_at,
    'device_id', coalesce(v_row.device_id, ''),
    'updated_by', v_row.updated_by,
    'updated_by_email', coalesce(v_row.updated_by_email, ''),
    'updated_by_usuario', coalesce(nullif(v_row.updated_by_usuario, ''), v_prof_usuario, ''),
    'updated_by_nombre', coalesce(nullif(v_row.updated_by_nombre, ''), v_prof_nombre, ''),
    'updated_by_rol', coalesce(v_row.updated_by_rol, ''),
    'updated_meta', coalesce(v_row.updated_meta, '{}'::jsonb),
    'puede_sincronizar', (v_rol in ('admin', 'root') or v_permitidos is null or coalesce(cardinality(v_permitidos), 0) > 0),
    'rol', v_rol
  );
end;
$$;

-- 5.4 Sincronización completa con control de revisión y rol ------------------
-- La app la invoca así:
--   POST /rest/v1/rpc/rodal_sync
--   { "payload": {...}, "p_workspace": "principal", "p_device": "dev-...",
--     "p_owner": "<uuid del propietario>", "p_base_revision": 7 }
-- Si la revisión base no coincide con la guardada lanza
-- 'CONFLICTO_REVISION|<revision_actual>' y no escribe nada.
-- Para los roles 'admin' y 'tecnico' (Responsable Técnico) el servidor acepta
-- el estado completo (predios, autorizaciones, configuración, rodales, etc.).
-- Para rol 'campo' (Auxiliar de campo) conserva predios (metadatos),
-- autorizaciones y configuración; solo acepta rodales, marqueos, marcas y
-- fauna del payload.
drop function if exists public.rodal_sync(jsonb, text, text);
drop function if exists public.rodal_sync(jsonb, text, text, uuid, bigint);
create function public.rodal_sync(
  payload         jsonb,
  p_workspace     text default 'principal',
  p_device        text default null,
  p_owner         uuid default null,
  p_base_revision bigint default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid      uuid := auth.uid();
  v_owner    uuid := coalesce(p_owner, auth.uid());
  v_ws       text;
  v_rol      text;
  v_email    text;
  v_usuario  text;
  v_nombre   text;
  v_prof_usuario text;
  v_prof_nombre  text;
  v_prof_email   text;
  v_now      timestamptz := now();
  v_base     bigint := coalesce(p_base_revision, 0);
  v_cur_rev  bigint := 0;
  v_rev      bigint;
  v_existing jsonb;
  v_final    jsonb;
  v_predios_final jsonb;
  v_predios  integer := 0;
  v_rodales  integer := 0;
  v_marqueos integer := 0;
  v_marcas   integer := 0;
  v_fauna    integer := 0;
  v_sanidad  integer := 0;
  v_autores  integer := 0;
  v_aut_anios integer := 0;
  v_aut_verts integer := 0;
  v_predio_ids text[] := '{}';
  v_rodal_ids  text[] := '{}';
  v_marqueo_ids text[] := '{}';
  v_marca_ids  text[] := '{}';
  v_fauna_ids  text[] := '{}';
  v_sanidad_ids text[] := '{}';
  v_auth_ids   text[] := '{}';
  v_permitidos text[];
  v_allowed    text[];
  v_existing_ids text[] := '{}';
  v_new_ids    text[] := '{}';
  v_new_creados text[] := '{}';
  v_predios_filtrados jsonb;
  v_aut_filtradas jsonb;
  v_gps_filtrados jsonb;
  v_predios_auditados jsonb;
  v_own_ids text[] := '{}';
  v_predios_cambiados jsonb := '[]'::jsonb;
  v_predios_nuevos jsonb := '[]'::jsonb;
  v_predios_eliminados jsonb := '[]'::jsonb;
  v_updated_meta jsonb := '{}'::jsonb;
  v_gps       integer := 0;
  v_gps_ids   text[] := '{}';
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'El payload debe ser un objeto JSON con el estado de la app';
  end if;

  v_ws := coalesce(nullif(btrim(p_workspace), ''), nullif(payload ->> 'workspace', ''), 'principal');

  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo' using errcode = '42501';
  end if;

  -- Identidad del usuario que publica: se devuelve y guarda para que el
  -- administrador sepa quién realizó la última actualización o sincronización.
  select p.usuario, p.nombre, p.email
    into v_prof_usuario, v_prof_nombre, v_prof_email
  from public.rodal_perfiles p
  where p.user_id = v_uid;
  v_email := lower(coalesce(
    nullif(v_prof_email, ''),
    auth.jwt() ->> 'email',
    (select u.email from auth.users u where u.id = v_uid),
    ''
  ));
  v_usuario := coalesce(nullif(v_prof_usuario, ''), split_part(v_email, '@', 1), '');
  v_nombre := coalesce(nullif(v_prof_nombre, ''), nullif(v_usuario, ''), '');

  -- Serializa las publicaciones del mismo espacio, incluso la primera (cuando
  -- todavía no existe fila que bloquear con "for update").
  perform pg_advisory_xact_lock(hashtext(v_owner::text || '|' || v_ws));

  -- Bloquea la fila del espacio para serializar escrituras concurrentes.
  select s.data, coalesce(s.revision, 0)
    into v_existing, v_cur_rev
  from public.rodal_snapshots s
  where s.user_id = v_owner and s.workspace = v_ws
  for update;
  v_cur_rev := coalesce(v_cur_rev, 0);

  -- IDs ya publicados y predios nuevos que el usuario da de alta en este envío.
  select coalesce(array_agg(distinct coalesce(nullif(p ->> 'id', ''), md5(p::text))), '{}')
    into v_existing_ids
  from jsonb_array_elements(coalesce(v_existing -> 'predios', '[]'::jsonb)) p;

  select coalesce(array_agg(distinct q.pid), '{}')
    into v_new_ids
  from (
    select coalesce(nullif(p ->> 'id', ''), md5(p::text)) as pid
    from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
  ) q
  where not (q.pid = any(v_existing_ids));

  -- Construye el estado final permitido según el rol y predios asignados.
  v_permitidos := public.rodal_predios_permitidos(v_owner, v_ws);
  -- Solo admin y Responsable Técnico pueden dar de alta predios nuevos; el
  -- creador queda autorizado para sincronizarlos (y se le asigna el predio).
  -- v3.52: tanto Responsable Técnico como Auxiliar pueden crear predios
  -- propios; el predio nuevo se autoasigna al creador y se sube a la nube.
  v_new_creados := case when v_rol in ('tecnico', 'campo') then v_new_ids else '{}'::text[] end;
  if v_permitidos is null then
    v_allowed := null;
  else
    select coalesce(array_agg(distinct x order by x), '{}'::text[])
      into v_allowed
    from unnest(v_permitidos || v_new_creados) x;
  end if;

  if v_rol not in ('admin', 'root') and v_permitidos is not null
     and coalesce(cardinality(v_allowed), 0) = 0 then
    raise exception 'SIN_PERMISO|No tienes predios asignados ni predios creados por ti para sincronizar' using errcode = '42501';
  end if;

  if v_base <> v_cur_rev then
    raise exception 'CONFLICTO_REVISION|%', v_cur_rev using errcode = '40001';
  end if;

  if v_rol in ('admin', 'root', 'tecnico') and v_permitidos is null then
    -- Propietario/admin o miembro con todos los predios: estado completo.
    v_final := jsonb_build_object(
      'version', coalesce(payload -> 'version', '5'::jsonb),
      'config', coalesce(payload -> 'config', '{}'::jsonb),
      'predios', coalesce(payload -> 'predios', '[]'::jsonb),
      'autorizaciones', coalesce(payload -> 'autorizaciones', '[]'::jsonb),
      'gps', coalesce(payload -> 'gps', '[]'::jsonb),
      'workspace', v_ws
    );
  elsif v_rol = 'tecnico' then
    -- Técnico con predios asignados: puede editar esos predios, su
    -- configuración y autorizaciones; el resto del espacio queda intacto.
    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_predios_filtrados
    from (
      select p as item, 0 as ord
      from jsonb_array_elements(coalesce(v_existing -> 'predios', '[]'::jsonb)) p
      where not (coalesce(nullif(p ->> 'id', ''), md5(p::text)) = any(v_allowed))
      union all
      select p as item, 1 as ord
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      where coalesce(nullif(p ->> 'id', ''), md5(p::text)) = any(v_allowed)
    ) q;
    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_aut_filtradas
    from (
      select a as item, 0 as ord
      from jsonb_array_elements(coalesce(v_existing -> 'autorizaciones', '[]'::jsonb)) a
      where not (coalesce(a ->> 'predioId', '') = any(v_allowed))
      union all
      select a as item, 1 as ord
      from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
      where coalesce(a ->> 'predioId', '') = any(v_allowed)
    ) q;
    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_gps_filtrados
    from (
      select g as item, 0 as ord
      from jsonb_array_elements(coalesce(v_existing -> 'gps', '[]'::jsonb)) g
      where coalesce(g ->> 'predioId', '') <> ''
        and not (coalesce(g ->> 'predioId', '') = any(v_allowed))
      union all
      select g as item, 1 as ord
      from jsonb_array_elements(coalesce(payload -> 'gps', '[]'::jsonb)) g
      where coalesce(g ->> 'predioId', '') = ''
         or coalesce(g ->> 'predioId', '') = any(v_allowed)
    ) q;
    v_final := jsonb_build_object(
      'version', coalesce(payload -> 'version', v_existing -> 'version', '5'::jsonb),
      'config', coalesce(payload -> 'config', v_existing -> 'config', '{}'::jsonb),
      'predios', v_predios_filtrados,
      'autorizaciones', v_aut_filtradas,
      'gps', v_gps_filtrados,
      'workspace', v_ws
    );
  else
    -- v3.52: Auxiliar de campo. Conserva los predios existentes y solo
    -- actualiza rodales de predios asignados; los predios nuevos que crea se
    -- incorporan completos y se le asignan automáticamente. En los predios
    -- creados por él puede editar también metadatos y autorización.
    if v_existing is null then
      raise exception 'SIN_ESPACIO|El espacio aún no tiene datos publicados por un administrador' using errcode = 'P0002';
    end if;
    select coalesce(array_agg(distinct rp.id), '{}'::text[])
      into v_own_ids
    from public.rodal_predios rp
    where rp.user_id = v_owner and rp.workspace = v_ws
      and rp.creado_por = v_uid
      and rp.id = any(coalesce(v_permitidos, '{}'::text[]));
    v_own_ids := coalesce(v_own_ids, '{}'::text[]) || coalesce(v_new_creados, '{}'::text[]);

    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_predios_final
    from (
      select
        case when coalesce(nullif(rp ->> 'id', ''), md5(rp::text)) = any(v_own_ids) then
          coalesce((
            select lp
            from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) lp
            where coalesce(nullif(lp ->> 'id', ''), md5(lp::text)) = coalesce(nullif(rp ->> 'id', ''), md5(rp::text))
            limit 1
          ), rp)
        else
          jsonb_set(
            rp,
            '{rodales}',
            coalesce((
              select lp -> 'rodales'
              from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) lp
              where coalesce(nullif(lp ->> 'id', ''), md5(lp::text)) = coalesce(nullif(rp ->> 'id', ''), md5(rp::text))
                and coalesce(rp ->> 'id', '') = any(coalesce(v_allowed, '{}'::text[]))
              limit 1
            ), rp -> 'rodales', '[]'::jsonb),
            true
          )
        end as item,
        ord
      from jsonb_array_elements(coalesce(v_existing -> 'predios', '[]'::jsonb)) with ordinality as t(rp, ord)
      union all
      select p as item, 1000000 + ord
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) with ordinality as t(p, ord)
      where coalesce(nullif(p ->> 'id', ''), md5(p::text)) = any(coalesce(v_new_creados, '{}'::text[]))
    ) q;

    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_aut_filtradas
    from (
      select a as item, 0 as ord
      from jsonb_array_elements(coalesce(v_existing -> 'autorizaciones', '[]'::jsonb)) a
      where not (coalesce(a ->> 'predioId', '') = any(v_own_ids))
      union all
      select a as item, 1 as ord
      from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
      where coalesce(a ->> 'predioId', '') = any(v_own_ids)
    ) q;

    select coalesce(jsonb_agg(q.item order by q.ord), '[]'::jsonb) into v_gps_filtrados
    from (
      select g as item, 0 as ord
      from jsonb_array_elements(coalesce(v_existing -> 'gps', '[]'::jsonb)) g
      where coalesce(g ->> 'predioId', '') <> ''
        and not (coalesce(g ->> 'predioId', '') = any(coalesce(v_allowed, '{}'::text[])))
      union all
      select g as item, 1 as ord
      from jsonb_array_elements(coalesce(payload -> 'gps', '[]'::jsonb)) g
      where coalesce(g ->> 'predioId', '') = ''
         or coalesce(g ->> 'predioId', '') = any(coalesce(v_allowed, '{}'::text[]))
    ) q;

    v_final := jsonb_build_object(
      'version', coalesce(v_existing -> 'version', '5'::jsonb),
      'config', coalesce(v_existing -> 'config', '{}'::jsonb),
      'predios', v_predios_final,
      'autorizaciones', v_aut_filtradas,
      'gps', v_gps_filtrados,
      'workspace', v_ws
    );
  end if;

  -- Sella creador y última actualización de cada predio. El creador conserva
  -- acceso a los predios que dio de alta y el admin ve quién actualizó.
  select
    coalesce(jsonb_agg(
      t.p || jsonb_strip_nulls(jsonb_build_object(
        'creadoPor', case when oldp.old is null then v_uid::text
                          else nullif(oldp.old ->> 'creadoPor', '') end,
        'creadoPorEmail', case when oldp.old is null then v_email
                               else nullif(oldp.old ->> 'creadoPorEmail', '') end,
        'creadoEn', case when oldp.old is null
                         then to_char(v_now at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
                         else nullif(oldp.old ->> 'creadoEn', '') end,
        'actualizadoPor', case when oldp.old is null or oldp.changed then v_uid::text
                               else nullif(oldp.old ->> 'actualizadoPor', '') end,
        'actualizadoPorEmail', case when oldp.old is null or oldp.changed then v_email
                                    else nullif(oldp.old ->> 'actualizadoPorEmail', '') end,
        'actualizadoEn', case when oldp.old is null or oldp.changed
                              then to_char(v_now at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')
                              else nullif(oldp.old ->> 'actualizadoEn', '') end
      )) order by t.ord
    ), '[]'::jsonb),
    coalesce(jsonb_agg(coalesce(nullif(t.p ->> 'id', ''), md5(t.p::text)) order by t.ord)
      filter (where oldp.old is null or oldp.changed), '[]'::jsonb),
    coalesce(jsonb_agg(coalesce(nullif(t.p ->> 'id', ''), md5(t.p::text)) order by t.ord)
      filter (where oldp.old is null), '[]'::jsonb)
    into v_predios_auditados, v_predios_cambiados, v_predios_nuevos
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) with ordinality as t(p, ord)
  left join lateral (
    select e as old,
           public.rodal_predio_sin_auditoria(e) is distinct from
             public.rodal_predio_sin_auditoria(t.p) as changed
    from jsonb_array_elements(coalesce(v_existing -> 'predios', '[]'::jsonb)) e
    where coalesce(nullif(e ->> 'id', ''), md5(e::text)) =
          coalesce(nullif(t.p ->> 'id', ''), md5(t.p::text))
    limit 1
  ) oldp on true;

  v_final := jsonb_set(v_final, '{predios}', v_predios_auditados, true);

  select coalesce(jsonb_agg(pid order by pid), '[]'::jsonb)
    into v_predios_eliminados
  from unnest(v_existing_ids) pid
  where not exists (
    select 1 from jsonb_array_elements(v_predios_auditados) f
    where coalesce(nullif(f ->> 'id', ''), md5(f::text)) = pid
  );

  -- 5.4.1 Predios ------------------------------------------------------------
  insert into public.rodal_predios
    (user_id, workspace, id, nombre, municipio, estado, anualidad, superficie_ha, autorizacion_id,
     umafor, umafor_nombre, vol_modo, creado_por, creado_por_email, creado_en,
     actualizado_por, actualizado_por_email, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    coalesce(nullif(p ->> 'nombre', ''), 'Predio'),
    nullif(p ->> 'municipio', ''),
    nullif(p ->> 'estado', ''),
    nullif(p ->> 'anualidad', '')::integer,
    nullif(p ->> 'superficieHa', '')::numeric,
    nullif(p ->> 'autorizacionId', ''),
    nullif(p ->> 'umafor', ''),
    nullif(p ->> 'umaforNombre', ''),
    nullif(p ->> 'volModo', ''),
    case when coalesce(p ->> 'creadoPor', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         then (p ->> 'creadoPor')::uuid else null end,
    nullif(p ->> 'creadoPorEmail', ''),
    coalesce(public.rodal_ts(p ->> 'creadoEn'), v_now),
    case when coalesce(p ->> 'actualizadoPor', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         then (p ->> 'actualizadoPor')::uuid else null end,
    nullif(p ->> 'actualizadoPorEmail', ''),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  on conflict (user_id, workspace, id) do update set
    nombre          = excluded.nombre,
    municipio       = excluded.municipio,
    estado          = excluded.estado,
    anualidad       = excluded.anualidad,
    superficie_ha   = excluded.superficie_ha,
    autorizacion_id = excluded.autorizacion_id,
    umafor          = excluded.umafor,
    umafor_nombre   = excluded.umafor_nombre,
    vol_modo        = excluded.vol_modo,
    creado_por      = coalesce(excluded.creado_por, rodal_predios.creado_por),
    creado_por_email = coalesce(excluded.creado_por_email, rodal_predios.creado_por_email),
    creado_en       = coalesce(excluded.creado_en, rodal_predios.creado_en),
    actualizado_por = coalesce(excluded.actualizado_por, rodal_predios.actualizado_por),
    actualizado_por_email = coalesce(excluded.actualizado_por_email, rodal_predios.actualizado_por_email),
    updated_at      = excluded.updated_at;
  get diagnostics v_predios = row_count;

  -- 5.4.2 Rodales ------------------------------------------------------------
  insert into public.rodal_rodales
    (user_id, workspace, id, predio_id, numero, nombre, anualidad, superficie_ha, intensidad,
     metodo_manejo, tratamiento_silvicola,
     autorizado, existencias, exist_total, validacion, clas_sup, tratamiento, subclas, geometria, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    coalesce(nullif(r ->> 'numero', ''), '1'),
    coalesce(nullif(r ->> 'nombre', ''), ''),
    nullif(r ->> 'anualidad', '')::integer,
    nullif(r ->> 'superficieHa', '')::numeric,
    nullif(r ->> 'intensidad', '')::numeric,
    nullif(r ->> 'metodoManejo', ''),
    nullif(r ->> 'tratamientoSilvicola', ''),
    coalesce(r -> 'autorizado', '{}'::jsonb),
    coalesce(r -> 'existencias', '{}'::jsonb),
    nullif(r ->> 'existTotal', '')::numeric,
    case when jsonb_typeof(r -> 'validacion') = 'object' then r -> 'validacion' else null end,
    nullif(r ->> 'clasSup', ''),
    nullif(r ->> 'tratamiento', ''),
    nullif(r ->> 'subclas', ''),
    case when jsonb_typeof(r -> 'geometria') = 'object' then r -> 'geometria' else null end,
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  on conflict (user_id, workspace, id) do update set
    predio_id     = excluded.predio_id,
    numero        = excluded.numero,
    nombre        = excluded.nombre,
    anualidad     = excluded.anualidad,
    superficie_ha = excluded.superficie_ha,
    intensidad    = excluded.intensidad,
    metodo_manejo = excluded.metodo_manejo,
    tratamiento_silvicola = excluded.tratamiento_silvicola,
    autorizado    = excluded.autorizado,
    existencias   = excluded.existencias,
    exist_total   = excluded.exist_total,
    validacion    = excluded.validacion,
    clas_sup      = excluded.clas_sup,
    tratamiento   = excluded.tratamiento,
    subclas       = excluded.subclas,
    geometria     = excluded.geometria,
    updated_at    = excluded.updated_at;
  get diagnostics v_rodales = row_count;

  -- 5.4.3 Marqueos parciales -------------------------------------------------
  insert into public.rodal_marqueos
    (user_id, workspace, id, rodal_id, predio_id, nombre, folio, fecha, estado, nota, creado, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(mq ->> 'id', ''), md5(mq::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    coalesce(nullif(mq ->> 'nombre', ''), 'Marqueo'),
    nullif(mq ->> 'folio', ''),
    public.rodal_ts(mq ->> 'fecha'),
    coalesce(nullif(mq ->> 'estado', ''), 'abierto'),
    nullif(mq ->> 'nota', ''),
    public.rodal_ts(coalesce(mq ->> 'creado', mq ->> 'fecha')),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'marqueos', '[]'::jsonb)) mq
  on conflict (user_id, workspace, id) do update set
    rodal_id   = excluded.rodal_id,
    predio_id  = excluded.predio_id,
    nombre     = excluded.nombre,
    folio      = excluded.folio,
    fecha      = excluded.fecha,
    estado     = excluded.estado,
    nota       = excluded.nota,
    creado     = excluded.creado,
    updated_at = excluded.updated_at;
  get diagnostics v_marqueos = row_count;

  -- 5.4.4 Marcas de marqueo --------------------------------------------------
  insert into public.rodal_marcas
    (user_id, workspace, id, rodal_id, predio_id, marqueo_id, grupo, especie, diametro_cm, altura_m,
     volumen_m3, lat, lng, precision_m, marcador, fecha, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(m ->> 'id', ''), md5(m::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    nullif(m ->> 'marqueoId', ''),
    m ->> 'grupo',
    nullif(m ->> 'especie', ''),
    nullif(m ->> 'diametro', '')::numeric,
    nullif(m ->> 'altura', '')::numeric,
    nullif(m ->> 'vol', '')::numeric,
    nullif(m ->> 'lat', '')::double precision,
    nullif(m ->> 'lng', '')::double precision,
    nullif(m ->> 'acc', '')::numeric,
    nullif(m ->> 'marcador', ''),
    public.rodal_ts(m ->> 'ts'),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'marcas', '[]'::jsonb)) m
  on conflict (user_id, workspace, id) do update set
    rodal_id    = excluded.rodal_id,
    predio_id   = excluded.predio_id,
    marqueo_id  = excluded.marqueo_id,
    grupo       = excluded.grupo,
    especie     = excluded.especie,
    diametro_cm = excluded.diametro_cm,
    altura_m    = excluded.altura_m,
    volumen_m3  = excluded.volumen_m3,
    lat         = excluded.lat,
    lng         = excluded.lng,
    precision_m = excluded.precision_m,
    marcador    = excluded.marcador,
    fecha       = excluded.fecha,
    updated_at  = excluded.updated_at;
  get diagnostics v_marcas = row_count;

  -- 5.4.5 Fauna / biodiversidad ----------------------------------------------
  insert into public.rodal_fauna
    (user_id, workspace, id, rodal_id, predio_id, grupo, tipo, subtipo, especie,
     cantidad, sexo, edad, nota, fecha, hora, lat, lng, precision_m, foto, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(f ->> 'id', ''), md5(f::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    f ->> 'grupo',
    f ->> 'tipo',
    nullif(f ->> 'subtipo', ''),
    f ->> 'especie',
    greatest(1, coalesce(nullif(f ->> 'cantidad', '')::integer, 1)),
    nullif(f ->> 'sexo', ''),
    nullif(f ->> 'edad', ''),
    f ->> 'nota',
    public.rodal_ts(f ->> 'fecha'),
    nullif(f ->> 'hora', ''),
    nullif(f ->> 'lat', '')::double precision,
    nullif(f ->> 'lng', '')::double precision,
    nullif(f ->> 'acc', '')::numeric,
    nullif(f ->> 'foto', ''),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'fauna', '[]'::jsonb)) f
  on conflict (user_id, workspace, id) do update set
    rodal_id    = excluded.rodal_id,
    predio_id   = excluded.predio_id,
    grupo       = excluded.grupo,
    tipo        = excluded.tipo,
    subtipo     = excluded.subtipo,
    especie     = excluded.especie,
    cantidad    = excluded.cantidad,
    sexo        = excluded.sexo,
    edad        = excluded.edad,
    nota        = excluded.nota,
    fecha       = excluded.fecha,
    hora        = excluded.hora,
    lat         = excluded.lat,
    lng         = excluded.lng,
    precision_m = excluded.precision_m,
    foto        = excluded.foto,
    updated_at  = excluded.updated_at;
  get diagnostics v_fauna = row_count;

  -- 5.4.5b Sanidad forestal (plagas y enfermedades CONAFOR) ---------------
  insert into public.rodal_sanidad
    (user_id, workspace, id, rodal_id, predio_id, fecha, hora, tecnico, categoria,
     agente, nombre_agente, especie_afectada, estrato, metodologia, sitios, sitio_tipo,
     sitio_radio_m, arboles_evaluados, arboles_afectados, incidencia_pct,
     superficie_afectada_ha, severidad, defoliacion_pct, distribucion, sintomas,
     evidencia, especimen, accion, recomendaciones, observaciones, lat, lng, precision_m,
     altitud, foto, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(s ->> 'id', ''), md5(s::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    public.rodal_ts(s ->> 'fecha'),
    nullif(s ->> 'hora', ''),
    nullif(s ->> 'tecnico', ''),
    nullif(s ->> 'categoria', ''),
    nullif(s ->> 'agente', ''),
    nullif(s ->> 'nombreAgente', ''),
    nullif(s ->> 'especieAfectada', ''),
    nullif(s ->> 'estrato', ''),
    nullif(s ->> 'metodologia', ''),
    nullif(s ->> 'sitios', '')::integer,
    nullif(s ->> 'sitioTipo', ''),
    nullif(s ->> 'sitioRadioM', '')::numeric,
    nullif(s ->> 'arbolesEvaluados', '')::integer,
    nullif(s ->> 'arbolesAfectados', '')::integer,
    nullif(s ->> 'incidenciaPct', '')::numeric,
    nullif(s ->> 'superficieAfectadaHa', '')::numeric,
    nullif(s ->> 'severidad', ''),
    nullif(s ->> 'defoliacionPct', '')::numeric,
    nullif(s ->> 'distribucion', ''),
    case when jsonb_typeof(s -> 'sintomas') = 'array' then s -> 'sintomas' else '[]'::jsonb end,
    nullif(s ->> 'evidencia', ''),
    nullif(s ->> 'especimen', ''),
    nullif(s ->> 'accion', ''),
    nullif(s ->> 'recomendaciones', ''),
    nullif(s ->> 'observaciones', ''),
    nullif(s ->> 'lat', '')::double precision,
    nullif(s ->> 'lng', '')::double precision,
    nullif(s ->> 'acc', '')::numeric,
    nullif(s ->> 'altitud', '')::numeric,
    nullif(s ->> 'foto', ''),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'sanidad', '[]'::jsonb)) s
  on conflict (user_id, workspace, id) do update set
    rodal_id                = excluded.rodal_id,
    predio_id               = excluded.predio_id,
    fecha                   = excluded.fecha,
    hora                    = excluded.hora,
    tecnico                 = excluded.tecnico,
    categoria               = excluded.categoria,
    agente                  = excluded.agente,
    nombre_agente           = excluded.nombre_agente,
    especie_afectada        = excluded.especie_afectada,
    estrato                 = excluded.estrato,
    metodologia             = excluded.metodologia,
    sitios                  = excluded.sitios,
    sitio_tipo              = excluded.sitio_tipo,
    sitio_radio_m           = excluded.sitio_radio_m,
    arboles_evaluados       = excluded.arboles_evaluados,
    arboles_afectados       = excluded.arboles_afectados,
    incidencia_pct          = excluded.incidencia_pct,
    superficie_afectada_ha  = excluded.superficie_afectada_ha,
    severidad               = excluded.severidad,
    defoliacion_pct         = excluded.defoliacion_pct,
    distribucion            = excluded.distribucion,
    sintomas                = excluded.sintomas,
    evidencia               = excluded.evidencia,
    especimen               = excluded.especimen,
    accion                  = excluded.accion,
    recomendaciones         = excluded.recomendaciones,
    observaciones           = excluded.observaciones,
    lat                     = excluded.lat,
    lng                     = excluded.lng,
    precision_m             = excluded.precision_m,
    altitud                 = excluded.altitud,
    foto                    = excluded.foto,
    updated_at              = excluded.updated_at;
  get diagnostics v_sanidad = row_count;

  -- 5.4.6 Configuración ------------------------------------------------------
  insert into public.rodal_config (user_id, workspace, config, updated_at)
  values (v_owner, v_ws, coalesce(v_final -> 'config', '{}'::jsonb), v_now)
  on conflict (user_id, workspace) do update set
    config     = excluded.config,
    updated_at = excluded.updated_at;

  -- 5.4.7 Autorizaciones SEMARNAT --------------------------------------------
  insert into public.rodal_autorizaciones
    (user_id, workspace, id, predio_id, resolutivo_id, url, folio, oficio, bitacora,
     fecha, fecha_carga, predio, municipio, estado, titular, datum, turno, ciclo_corta,
     sistema_silvicola, metodo, vigencia, superficie_total_ha, superficie_forestal_ha,
     superficie_aprovechar_ha, superficie_intervenir_ha, volumen_total_m3, responsable,
     registro_forestal, martillo, monograma, codigo_identificacion, especies, normas,
     areas_proteccion, poligonos, tipo_aprovechamiento, tipo_modificacion, tipo_documento,
     autorizacion_original, fecha_solicitud, fecha_dictamen, fecha_autorizacion_original,
     causas_modificacion, motivo_modificacion, metodo_sistema_manejo,
     superficie_proteccion_ha, proteccion_descripcion, superficie_acordonamientos_ha,
     superficie_reforestacion_ha, densidad_reforestacion_plantas_ha,
     reforestacion_detalle, reforestacion_programa, condicionantes,
     observaciones, origen, texto, creado, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(a ->> 'id', ''), md5(a::text)),
    nullif(a ->> 'predioId', ''),
    nullif(a ->> 'resolutivoId', ''),
    nullif(a ->> 'url', ''),
    nullif(a ->> 'folio', ''),
    nullif(a ->> 'oficio', ''),
    nullif(a ->> 'bitacora', ''),
    public.rodal_fecha(a ->> 'fecha'),
    public.rodal_fecha(a ->> 'fechaCarga'),
    coalesce(nullif(a ->> 'predio', ''), 'Predio SEMARNAT'),
    nullif(a ->> 'municipio', ''),
    nullif(a ->> 'estado', ''),
    nullif(a ->> 'titular', ''),
    nullif(a ->> 'datum', ''),
    nullif(a ->> 'turno', '')::integer,
    nullif(a ->> 'cicloCorta', '')::integer,
    nullif(a ->> 'sistemaSilvicola', ''),
    nullif(a ->> 'metodo', ''),
    public.rodal_fecha(a ->> 'vigencia'),
    nullif(a ->> 'superficieTotalHa', '')::numeric,
    nullif(a ->> 'superficieForestalHa', '')::numeric,
    nullif(a ->> 'superficieAprovecharHa', '')::numeric,
    nullif(a ->> 'superficieIntervenirHa', '')::numeric,
    nullif(a ->> 'volumenTotalM3', '')::numeric,
    nullif(a ->> 'responsable', ''),
    nullif(a ->> 'registroForestal', ''),
    nullif(a ->> 'martillo', ''),
    nullif(a ->> 'monograma', ''),
    nullif(a ->> 'codigoIdentificacion', ''),
    case when jsonb_typeof(a -> 'especies') = 'array' then a -> 'especies' else '[]'::jsonb end,
    case when jsonb_typeof(a -> 'normas') = 'array' then a -> 'normas' else '[]'::jsonb end,
    case when jsonb_typeof(a -> 'areasProteccion') = 'object' then a -> 'areasProteccion' else '{}'::jsonb end,
    case when jsonb_typeof(a -> 'poligonos') = 'array' then a -> 'poligonos' else '[]'::jsonb end,
    nullif(a ->> 'tipoAprovechamiento', ''),
    nullif(a ->> 'tipoModificacion', ''),
    nullif(a ->> 'tipoDocumento', ''),
    nullif(a ->> 'autorizacionOriginal', ''),
    public.rodal_fecha(a ->> 'fechaSolicitud'),
    public.rodal_fecha(a ->> 'fechaDictamen'),
    public.rodal_fecha(a ->> 'fechaAutorizacionOriginal'),
    nullif(a ->> 'causasModificacion', ''),
    nullif(a ->> 'motivoModificacion', ''),
    nullif(a ->> 'metodoSistemaManejo', ''),
    nullif(a ->> 'superficieProteccionHa', '')::numeric,
    nullif(a ->> 'proteccionDescripcion', ''),
    nullif(a ->> 'superficieAcordonamientosHa', '')::numeric,
    nullif(a ->> 'superficieReforestacionHa', '')::numeric,
    nullif(a ->> 'densidadReforestacionPlantasHa', '')::numeric,
    nullif(a ->> 'reforestacionDetalle', ''),
    case when jsonb_typeof(a -> 'reforestacionPrograma') = 'array' then a -> 'reforestacionPrograma' else '[]'::jsonb end,
    nullif(a ->> 'condicionantes', ''),
    nullif(a ->> 'observaciones', ''),
    coalesce(nullif(a ->> 'origen', ''), 'manual'),
    a ->> 'texto',
    public.rodal_ts(a ->> 'creado'),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'autorizaciones', '[]'::jsonb)) a
  on conflict (user_id, workspace, id) do update set
    predio_id = excluded.predio_id, resolutivo_id = excluded.resolutivo_id, url = excluded.url,
    folio = excluded.folio, oficio = excluded.oficio, bitacora = excluded.bitacora,
    fecha = excluded.fecha, fecha_carga = excluded.fecha_carga, predio = excluded.predio,
    municipio = excluded.municipio, estado = excluded.estado, titular = excluded.titular,
    datum = excluded.datum, turno = excluded.turno, ciclo_corta = excluded.ciclo_corta,
    sistema_silvicola = excluded.sistema_silvicola, metodo = excluded.metodo, vigencia = excluded.vigencia,
    superficie_total_ha = excluded.superficie_total_ha, superficie_forestal_ha = excluded.superficie_forestal_ha,
    superficie_aprovechar_ha = excluded.superficie_aprovechar_ha,
    superficie_intervenir_ha = excluded.superficie_intervenir_ha,
    volumen_total_m3 = excluded.volumen_total_m3, responsable = excluded.responsable,
    registro_forestal = excluded.registro_forestal, martillo = excluded.martillo,
    monograma = excluded.monograma, codigo_identificacion = excluded.codigo_identificacion,
    especies = excluded.especies, normas = excluded.normas, areas_proteccion = excluded.areas_proteccion,
    poligonos = excluded.poligonos,
    tipo_aprovechamiento = excluded.tipo_aprovechamiento,
    tipo_modificacion = excluded.tipo_modificacion,
    tipo_documento = excluded.tipo_documento,
    autorizacion_original = excluded.autorizacion_original,
    fecha_solicitud = excluded.fecha_solicitud,
    fecha_dictamen = excluded.fecha_dictamen,
    fecha_autorizacion_original = excluded.fecha_autorizacion_original,
    causas_modificacion = excluded.causas_modificacion,
    motivo_modificacion = excluded.motivo_modificacion,
    metodo_sistema_manejo = excluded.metodo_sistema_manejo,
    superficie_proteccion_ha = excluded.superficie_proteccion_ha,
    proteccion_descripcion = excluded.proteccion_descripcion,
    superficie_acordonamientos_ha = excluded.superficie_acordonamientos_ha,
    superficie_reforestacion_ha = excluded.superficie_reforestacion_ha,
    densidad_reforestacion_plantas_ha = excluded.densidad_reforestacion_plantas_ha,
    reforestacion_detalle = excluded.reforestacion_detalle,
    reforestacion_programa = excluded.reforestacion_programa,
    condicionantes = excluded.condicionantes,
    observaciones = excluded.observaciones, origen = excluded.origen, texto = excluded.texto,
    updated_at = excluded.updated_at;
  get diagnostics v_autores = row_count;

  insert into public.rodal_autorizacion_anualidades
    (user_id, workspace, autorizacion_id, anualidad, clave, inicio, fin, especie, superficie_ha, volumen_m3, unidad, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(a ->> 'id', ''), md5(a::text)),
    coalesce(nullif(y ->> 'anualidad', '')::integer, 0),
    coalesce(
      nullif(y ->> 'clave', '')::integer,
      substring(y ->> 'inicio' from 1 for 4)::integer,
      substring(y ->> 'fin' from 1 for 4)::integer
    ),
    public.rodal_fecha(y ->> 'inicio'),
    public.rodal_fecha(y ->> 'fin'),
    coalesce(nullif(y ->> 'especie', ''), 'General'),
    nullif(y ->> 'superficieHa', '')::numeric,
    nullif(y ->> 'volumenM3', '')::numeric,
    nullif(y ->> 'unidad', ''),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'autorizaciones', '[]'::jsonb)) a
  cross join lateral jsonb_array_elements(coalesce(a -> 'anualidades', '[]'::jsonb)) y
  on conflict (user_id, workspace, autorizacion_id, anualidad, especie) do update set
    clave = excluded.clave, inicio = excluded.inicio, fin = excluded.fin,
    superficie_ha = excluded.superficie_ha,
    volumen_m3 = excluded.volumen_m3, unidad = excluded.unidad, updated_at = excluded.updated_at;
  get diagnostics v_aut_anios = row_count;

  insert into public.rodal_autorizacion_vertices
    (user_id, workspace, autorizacion_id, n, x, y, poligono, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(a ->> 'id', ''), md5(a::text)),
    coalesce(nullif(v ->> 'n', '')::integer, 0),
    nullif(v ->> 'x', '')::numeric,
    nullif(v ->> 'y', '')::numeric,
    greatest(1, coalesce(nullif(v ->> 'poligono', '')::integer, 1)),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'autorizaciones', '[]'::jsonb)) a
  cross join lateral jsonb_array_elements(coalesce(a -> 'vertices', '[]'::jsonb)) v
  on conflict (user_id, workspace, autorizacion_id, n) do update set
    x = excluded.x, y = excluded.y, poligono = excluded.poligono, updated_at = excluded.updated_at;
  get diagnostics v_aut_verts = row_count;

  -- 5.4.7b Registros GPS de campo -------------------------------------------
  insert into public.rodal_gps_registros
    (user_id, workspace, id, tipo, nombre, actividad, predio_id, rodal_id, responsable, notas,
     fecha, creado, actualizado, geom, puntos, distancia_m, duracion_s, area_ha, perimetro_m,
     metadata, creado_por, color, updated_at)
  select
    v_owner, v_ws,
    coalesce(nullif(g ->> 'id', ''), md5(g::text)),
    coalesce(nullif(g ->> 'tipo', ''), 'punto'),
    coalesce(nullif(g ->> 'nombre', ''), 'Registro GPS'),
    coalesce(nullif(g ->> 'actividad', ''), ''),
    nullif(g ->> 'predioId', ''),
    nullif(g ->> 'rodalId', ''),
    coalesce(g ->> 'responsable', ''),
    coalesce(g ->> 'notas', ''),
    public.rodal_ts(g ->> 'fecha'),
    public.rodal_ts(g ->> 'creado'),
    public.rodal_ts(g ->> 'actualizado'),
    case when jsonb_typeof(g -> 'geom') = 'object' then g -> 'geom' else null end,
    case when jsonb_typeof(g -> 'puntos') = 'array' then g -> 'puntos' else '[]'::jsonb end,
    nullif(g ->> 'distanciaM', '')::numeric,
    nullif(g ->> 'duracionS', '')::numeric,
    nullif(g ->> 'areaHa', '')::numeric,
    nullif(g ->> 'perimetroM', '')::numeric,
    case when jsonb_typeof(g -> 'metadata') = 'object' then g -> 'metadata' else '{}'::jsonb end,
    case when coalesce(g ->> 'creadoPor', '') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         then (g ->> 'creadoPor')::uuid else null end,
    nullif(g ->> 'color', ''),
    v_now
  from jsonb_array_elements(coalesce(v_final -> 'gps', '[]'::jsonb)) g
  on conflict (user_id, workspace, id) do update set
    tipo        = excluded.tipo,
    nombre      = excluded.nombre,
    actividad   = excluded.actividad,
    predio_id   = excluded.predio_id,
    rodal_id    = excluded.rodal_id,
    responsable = excluded.responsable,
    notas       = excluded.notas,
    fecha       = excluded.fecha,
    creado      = excluded.creado,
    actualizado = excluded.actualizado,
    geom        = excluded.geom,
    puntos      = excluded.puntos,
    distancia_m = excluded.distancia_m,
    duracion_s  = excluded.duracion_s,
    area_ha     = excluded.area_ha,
    perimetro_m = excluded.perimetro_m,
    metadata    = excluded.metadata,
    creado_por  = excluded.creado_por,
    color       = excluded.color,
    updated_at  = excluded.updated_at;
  get diagnostics v_gps = row_count;

  -- v3.52: quien da de alta un predio nuevo (Responsable Técnico o Auxiliar)
  -- queda asignado a él para que pueda seguir sincronizándolo sin esperar al
  -- administrador; el administrador puede reasignar los demás predios.
  if v_rol not in ('admin', 'root') and coalesce(cardinality(v_new_creados), 0) > 0 then
    insert into public.rodal_miembro_predios (owner_id, workspace, user_id, predio_id)
    select v_owner, v_ws, v_uid, pid
    from unnest(v_new_creados) pid
    on conflict do nothing;
  end if;

  v_updated_meta := jsonb_build_object(
    'predios', coalesce(v_predios_cambiados, '[]'::jsonb),
    'nuevos', coalesce(v_predios_nuevos, '[]'::jsonb),
    'eliminados', coalesce(v_predios_eliminados, '[]'::jsonb),
    'resumen', jsonb_build_object(
      'predios', v_predios,
      'rodales', v_rodales,
      'marqueos', v_marqueos,
      'marcas', v_marcas,
      'fauna', v_fauna,
      'sanidad', v_sanidad,
      'autorizaciones', v_autores,
      'gps', v_gps
    )
  );

  -- 5.4.8 Copia exacta + revisión --------------------------------------------
  v_rev := v_cur_rev + 1;
  insert into public.rodal_snapshots
    (user_id, workspace, data, device_id, revision, updated_by, updated_by_email,
     updated_by_usuario, updated_by_nombre, updated_by_rol, updated_meta, updated_at)
  values
    (v_owner, v_ws, v_final, p_device, v_rev, v_uid, v_email,
     v_usuario, v_nombre, v_rol, v_updated_meta, v_now)
  on conflict (user_id, workspace) do update set
    data               = excluded.data,
    device_id          = excluded.device_id,
    revision           = excluded.revision,
    updated_by         = excluded.updated_by,
    updated_by_email   = excluded.updated_by_email,
    updated_by_usuario = excluded.updated_by_usuario,
    updated_by_nombre  = excluded.updated_by_nombre,
    updated_by_rol     = excluded.updated_by_rol,
    updated_meta       = excluded.updated_meta,
    updated_at         = excluded.updated_at;

  -- 5.4.9 Eliminar lo que ya no existe en el estado combinado ----------------
  -- Se calculan una vez los IDs vigentes y se borra con arreglos (evita
  -- correlacionar cada tabla contra todo el JSON en cada fila).
  select coalesce(array_agg(distinct coalesce(nullif(p ->> 'id', ''), md5(p::text))), '{}')
    into v_predio_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p;

  select coalesce(array_agg(distinct coalesce(nullif(r ->> 'id', ''), md5(r::text))), '{}')
    into v_rodal_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r;

  select coalesce(array_agg(distinct coalesce(nullif(mq ->> 'id', ''), md5(mq::text))), '{}')
    into v_marqueo_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'marqueos', '[]'::jsonb)) mq;

  select coalesce(array_agg(distinct coalesce(nullif(m ->> 'id', ''), md5(m::text))), '{}')
    into v_marca_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'marcas', '[]'::jsonb)) m;

  select coalesce(array_agg(distinct coalesce(nullif(f ->> 'id', ''), md5(f::text))), '{}')
    into v_fauna_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'fauna', '[]'::jsonb)) f;

  select coalesce(array_agg(distinct coalesce(nullif(s ->> 'id', ''), md5(s::text))), '{}')
    into v_sanidad_ids
  from jsonb_array_elements(coalesce(v_final -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'sanidad', '[]'::jsonb)) s;

  select coalesce(array_agg(distinct coalesce(nullif(a ->> 'id', ''), md5(a::text))), '{}')
    into v_auth_ids
  from jsonb_array_elements(coalesce(v_final -> 'autorizaciones', '[]'::jsonb)) a;

  select coalesce(array_agg(distinct coalesce(nullif(g ->> 'id', ''), md5(g::text))), '{}')
    into v_gps_ids
  from jsonb_array_elements(coalesce(v_final -> 'gps', '[]'::jsonb)) g;

  delete from public.rodal_fauna t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_fauna_ids));

  delete from public.rodal_sanidad t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_sanidad_ids));

  delete from public.rodal_marcas t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_marca_ids));

  delete from public.rodal_marqueos t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_marqueo_ids));

  delete from public.rodal_rodales t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_rodal_ids));

  delete from public.rodal_autorizacion_vertices t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.autorizacion_id = any(v_auth_ids));

  delete from public.rodal_autorizacion_anualidades t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.autorizacion_id = any(v_auth_ids));

  delete from public.rodal_autorizaciones t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_auth_ids));

  delete from public.rodal_gps_registros t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_gps_ids));

  delete from public.rodal_predios t
  where t.user_id = v_owner and t.workspace = v_ws
    and not (t.id = any(v_predio_ids));

  delete from public.rodal_miembro_predios mp
  where mp.owner_id = v_owner and mp.workspace = v_ws
    and not exists (
      select 1 from public.rodal_predios rp
      where rp.user_id = v_owner and rp.workspace = v_ws and rp.id = mp.predio_id
    );

  return jsonb_build_object(
    'ok', true,
    'workspace', v_ws,
    'owner_id', v_owner,
    'rol', v_rol,
    'revision', v_rev,
    'updated_at', v_now,
    'device_id', coalesce(p_device, ''),
    'updated_by', v_uid,
    'updated_by_email', v_email,
    'updated_by_usuario', v_usuario,
    'updated_by_nombre', v_nombre,
    'updated_by_rol', v_rol,
    'updated_meta', v_updated_meta,
    'predios', v_predios,
    'rodales', v_rodales,
    'marqueos', v_marqueos,
    'marcas', v_marcas,
    'fauna', v_fauna,
    'sanidad', v_sanidad,
    'autorizaciones', v_autores,
    'autorizacion_anualidades', v_aut_anios,
    'autorizacion_vertices', v_aut_verts,
    'gps', v_gps
  );
end;
$$;

-- 5.5 Permisos de ejecución de RPC -------------------------------------------
revoke all on function public.rodal_mis_espacios() from public, anon;
revoke all on function public.rodal_miembros_listar(text, uuid) from public, anon;
revoke all on function public.rodal_miembro_agregar(text, text, text, uuid, text[], boolean) from public, anon;
revoke all on function public.rodal_miembro_actualizar(text, uuid, text, boolean, uuid, text[], boolean) from public, anon;
revoke all on function public.rodal_miembro_quitar(text, uuid, uuid) from public, anon;
revoke all on function public.rodal_estado(text, uuid) from public, anon;
revoke all on function public.rodal_estado_meta(text, uuid) from public, anon;
revoke all on function public.rodal_sync(jsonb, text, text, uuid, bigint) from public, anon;
revoke all on function public.rodal_perfil_actual() from public, anon;
revoke all on function public.rodal_acceso_actual(uuid, text) from public, anon;

grant execute on function public.rodal_mis_espacios() to authenticated;
grant execute on function public.rodal_miembros_listar(text, uuid) to authenticated;
grant execute on function public.rodal_miembro_agregar(text, text, text, uuid, text[], boolean) to authenticated;
grant execute on function public.rodal_miembro_actualizar(text, uuid, text, boolean, uuid, text[], boolean) to authenticated;
grant execute on function public.rodal_miembro_quitar(text, uuid, uuid) to authenticated;
grant execute on function public.rodal_estado(text, uuid) to authenticated;
grant execute on function public.rodal_estado_meta(text, uuid) to authenticated;
grant execute on function public.rodal_sync(jsonb, text, text, uuid, bigint) to authenticated;
grant execute on function public.rodal_perfil_actual() to authenticated;
grant execute on function public.rodal_acceso_actual(uuid, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 6. Vistas para reportes (leen las tablas normalizadas y respetan RLS)
-- ----------------------------------------------------------------------------
drop view if exists public.rodal_marcas_v cascade;
create view public.rodal_marcas_v
with (security_invoker = true) as
select
  m.user_id,
  m.workspace,
  p.nombre            as predio,
  coalesce(r.anualidad, p.anualidad) as anualidad,
  r.numero            as rodal,
  coalesce(mq.nombre, '') as marqueo,
  mq.folio            as marqueo_folio,
  r.superficie_ha,
  m.grupo,
  m.diametro_cm,
  m.altura_m,
  m.volumen_m3,
  m.lat,
  m.lng,
  m.precision_m,
  m.marcador,
  m.fecha
from public.rodal_marcas m
join public.rodal_predios p
  on p.user_id = m.user_id and p.workspace = m.workspace and p.id = m.predio_id
join public.rodal_rodales r
  on r.user_id = m.user_id and r.workspace = m.workspace and r.id = m.rodal_id
left join public.rodal_marqueos mq
  on mq.user_id = m.user_id and mq.workspace = m.workspace and mq.id = m.marqueo_id;

grant select on public.rodal_marcas_v to authenticated;

drop view if exists public.rodal_marqueos_v cascade;
create view public.rodal_marqueos_v
with (security_invoker = true) as
select
  mq.user_id,
  mq.workspace,
  p.nombre                             as predio,
  coalesce(r.anualidad, p.anualidad)   as anualidad,
  r.numero                             as rodal,
  mq.id                                as marqueo_id,
  mq.nombre                            as marqueo,
  mq.folio,
  mq.estado,
  mq.fecha,
  count(m.id)                          as arboles,
  coalesce(sum(m.volumen_m3), 0)       as volumen_m3
from public.rodal_marqueos mq
join public.rodal_predios p
  on p.user_id = mq.user_id and p.workspace = mq.workspace and p.id = mq.predio_id
join public.rodal_rodales r
  on r.user_id = mq.user_id and r.workspace = mq.workspace and r.id = mq.rodal_id
left join public.rodal_marcas m
  on m.user_id = mq.user_id and m.workspace = mq.workspace and m.marqueo_id = mq.id
group by mq.user_id, mq.workspace, p.nombre, coalesce(r.anualidad, p.anualidad), r.numero, mq.id, mq.nombre, mq.folio, mq.estado, mq.fecha;

grant select on public.rodal_marqueos_v to authenticated;

drop view if exists public.rodal_resumen_v cascade;
create view public.rodal_resumen_v
with (security_invoker = true) as
select
  r.user_id,
  r.workspace,
  p.nombre                              as predio,
  coalesce(r.anualidad, p.anualidad)    as anualidad,
  r.numero                              as rodal,
  r.superficie_ha,
  r.intensidad                          as intensidad_pct,
  r.existencias,
  r.exist_total,
  r.validacion ->> 'estado'             as validacion,
  (select count(*) from public.rodal_marqueos mq
     where mq.user_id = r.user_id and mq.workspace = r.workspace and mq.rodal_id = r.id) as marqueos,
  (select count(*) from public.rodal_marcas m
     where m.user_id = r.user_id and m.workspace = r.workspace and m.rodal_id = r.id) as arboles,
  (select coalesce(sum(m.volumen_m3), 0) from public.rodal_marcas m
     where m.user_id = r.user_id and m.workspace = r.workspace and m.rodal_id = r.id) as volumen_marcado_m3
from public.rodal_rodales r
join public.rodal_predios p
  on p.user_id = r.user_id and p.workspace = r.workspace and p.id = r.predio_id;

grant select on public.rodal_resumen_v to authenticated;

drop view if exists public.rodal_autorizaciones_v cascade;
create view public.rodal_autorizaciones_v
with (security_invoker = true) as
select
  a.user_id,
  a.workspace,
  a.id                                as autorizacion_id,
  a.predio,
  a.municipio,
  a.estado,
  a.resolutivo_id,
  a.oficio,
  a.tipo_documento,
  a.tipo_aprovechamiento,
  a.tipo_modificacion,
  a.autorizacion_original,
  a.vigencia,
  a.volumen_total_m3,
  a.superficie_aprovechar_ha,
  count(y.*)                          as registros_anualidad,
  count(distinct y.anualidad)         as anualidades,
  coalesce(sum(y.volumen_m3), 0)      as volumen_anualidades_m3,
  (select count(*) from public.rodal_autorizacion_vertices v
     where v.user_id = a.user_id and v.workspace = a.workspace and v.autorizacion_id = a.id) as vertices,
  (select count(distinct v.poligono) from public.rodal_autorizacion_vertices v
     where v.user_id = a.user_id and v.workspace = a.workspace and v.autorizacion_id = a.id) as poligonos,
  a.predio_id,
  a.updated_at
from public.rodal_autorizaciones a
left join public.rodal_autorizacion_anualidades y
  on y.user_id = a.user_id and y.workspace = a.workspace and y.autorizacion_id = a.id
group by a.user_id, a.workspace, a.id, a.predio, a.municipio, a.estado, a.resolutivo_id,
         a.oficio, a.tipo_documento, a.tipo_aprovechamiento, a.tipo_modificacion,
         a.autorizacion_original, a.vigencia, a.volumen_total_m3, a.superficie_aprovechar_ha,
         a.predio_id, a.updated_at;

grant select on public.rodal_autorizaciones_v to authenticated;

drop view if exists public.rodal_autorizacion_anualidades_v cascade;
create view public.rodal_autorizacion_anualidades_v
with (security_invoker = true) as
select
  y.user_id,
  y.workspace,
  y.autorizacion_id,
  a.predio,
  a.resolutivo_id,
  y.anualidad,
  y.clave,
  y.inicio,
  y.fin,
  y.especie,
  y.superficie_ha,
  y.volumen_m3,
  y.unidad
from public.rodal_autorizacion_anualidades y
join public.rodal_autorizaciones a
  on a.user_id = y.user_id and a.workspace = y.workspace and a.id = y.autorizacion_id;

grant select on public.rodal_autorizacion_anualidades_v to authenticated;

-- ----------------------------------------------------------------------------
-- 6.1 Geoportal de capas de polígonos (v3.45)
--     - Capas configuradas solo por administrador/root.
--     - Polígonos en rodal_geo_poligonos (GeoJSON en geom_geojson; QGIS puede
--       editar la columna PostGIS geom con supabase/geoportal-postgis.sql).
--     - Lectura para todos los roles del espacio; descarga GeoJSON desde la app.
-- ----------------------------------------------------------------------------
create table if not exists public.rodal_geo_capas (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        not null references auth.users (id) on delete cascade,
  workspace       text        not null default 'principal',
  nombre          text        not null,
  descripcion     text        not null default '',
  proveedor       text        not null default 'postgis',
  origen          jsonb       not null default '{}'::jsonb,
  estilo          jsonb       not null default '{}'::jsonb,
  orden           integer     not null default 100,
  activa          boolean     not null default true,
  descargable     boolean     not null default true,
  sistema         boolean     not null default false,
  creado_por      uuid,
  actualizado_por uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint rodal_geo_capas_proveedor_chk check (proveedor in ('postgis', 'ellipsis', 'local', 'wms')),
  constraint rodal_geo_capas_ws_id_key unique (user_id, workspace, id)
);

alter table public.rodal_geo_capas drop constraint if exists rodal_geo_capas_proveedor_chk;
alter table public.rodal_geo_capas add constraint rodal_geo_capas_proveedor_chk
  check (proveedor in ('postgis', 'ellipsis', 'local', 'wms'));

create index if not exists rodal_geo_capas_owner_idx
  on public.rodal_geo_capas (user_id, workspace, orden);

comment on table public.rodal_geo_capas is
  'Geoportal: capas de polígonos configuradas por el administrador (PostGIS, Ellipsis Drive o capa local del sistema).';

create table if not exists public.rodal_geo_poligonos (
  id              uuid        primary key default gen_random_uuid(),
  capa_id         uuid        not null references public.rodal_geo_capas (id) on delete cascade,
  nombre          text        not null default '',
  propiedades     jsonb       not null default '{}'::jsonb,
  geom_geojson    jsonb       not null,
  creado_por      uuid,
  actualizado_por uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index if not exists rodal_geo_poligonos_capa_idx
  on public.rodal_geo_poligonos (capa_id, created_at);

comment on table public.rodal_geo_poligonos is
  'Geoportal: polígonos (GeoJSON Polygon/MultiPolygon WGS84) por capa. Con geoportal-postgis.sql se agrega geom PostGIS editable desde QGIS.';

drop trigger if exists rodal_geo_capas_touch on public.rodal_geo_capas;
create trigger rodal_geo_capas_touch
  before update on public.rodal_geo_capas
  for each row execute function public.rodal_touch_updated_at();

drop trigger if exists rodal_geo_poligonos_touch on public.rodal_geo_poligonos;
create trigger rodal_geo_poligonos_touch
  before update on public.rodal_geo_poligonos
  for each row execute function public.rodal_touch_updated_at();

alter table public.rodal_geo_capas enable row level security;
alter table public.rodal_geo_poligonos enable row level security;

drop policy if exists "rodal_geo_capas_lectura" on public.rodal_geo_capas;
create policy "rodal_geo_capas_lectura" on public.rodal_geo_capas
  for select to authenticated
  using (public.rodal_rol(user_id, workspace) is not null);

drop policy if exists "rodal_geo_poligonos_lectura" on public.rodal_geo_poligonos;
create policy "rodal_geo_poligonos_lectura" on public.rodal_geo_poligonos
  for select to authenticated
  using (exists (
    select 1 from public.rodal_geo_capas c
    where c.id = capa_id and public.rodal_rol(c.user_id, c.workspace) is not null
  ));

grant select on public.rodal_geo_capas to authenticated;
grant select on public.rodal_geo_poligonos to authenticated;

-- RPC: lista de capas visibles para el espacio activo (admin ve también inactivas).
drop function if exists public.rodal_geo_capas_listar(text, uuid);
create function public.rodal_geo_capas_listar(p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_capas jsonb;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id,
    'nombre', c.nombre,
    'descripcion', c.descripcion,
    'proveedor', c.proveedor,
    'origen', c.origen,
    'estilo', c.estilo,
    'orden', c.orden,
    'activa', case when v_rol in ('admin', 'root') then c.activa else true end,
    'descargable', c.descargable,
    'sistema', c.sistema,
    'created_at', c.created_at,
    'updated_at', c.updated_at
  ) order by c.orden, c.created_at), '[]'::jsonb)
    into v_capas
  from public.rodal_geo_capas c
  where c.user_id = v_owner and c.workspace = v_ws
    and (v_rol in ('admin', 'root') or c.activa = true);
  return jsonb_build_object(
    'ok', true,
    'rol', v_rol,
    'puede_configurar', (v_rol in ('admin', 'root')),
    'capas', v_capas
  );
end;
$$;

-- RPC: crear/actualizar una capa (solo administrador/root).
drop function if exists public.rodal_geo_capas_guardar(jsonb, text, uuid);
create function public.rodal_geo_capas_guardar(p_capa jsonb, p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_id    uuid;
  v_nombre text;
  v_prov  text;
  v_sys   boolean;
  v_exist_owner uuid;
  v_exist_ws text;
  v_exist_prov text;
  v_exist_sys boolean;
  v_ord   integer;
  v_activa boolean;
  v_desc  boolean;
  v_row   record;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase';
  end if;
  if p_capa is null or jsonb_typeof(p_capa) <> 'object' then
    raise exception 'CAPA_INVALIDA|Datos de capa inválidos';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo';
  end if;
  if v_rol not in ('admin', 'root') then
    raise exception 'SIN_PERMISO|Solo un administrador puede configurar capas del geoportal';
  end if;
  begin
    v_id := coalesce(nullif(p_capa->>'id', '')::uuid, gen_random_uuid());
  exception when others then
    raise exception 'CAPA_INVALIDA|El identificador de capa no es UUID válido';
  end;
  v_nombre := btrim(coalesce(p_capa->>'nombre', ''));
  if v_nombre = '' then
    raise exception 'CAPA_NOMBRE|Escribe el nombre de la capa';
  end if;
  v_prov := lower(coalesce(nullif(p_capa->>'proveedor', ''), 'postgis'));
  if v_prov not in ('postgis', 'ellipsis', 'local', 'wms') then
    v_prov := 'postgis';
  end if;
  select c.user_id, c.workspace, c.proveedor, c.sistema
    into v_exist_owner, v_exist_ws, v_exist_prov, v_exist_sys
    from public.rodal_geo_capas c where c.id = v_id;
  if found and (v_exist_owner <> v_owner or v_exist_ws <> v_ws) then
    raise exception 'SIN_PERMISO|La capa pertenece a otro espacio de trabajo';
  end if;
  if found and coalesce(v_exist_sys, false) then
    v_prov := 'local';
    v_sys := true;
  else
    v_sys := coalesce((p_capa->>'sistema')::boolean, false);
  end if;
  v_ord := greatest(0, least(9999, coalesce((p_capa->>'orden')::integer, 100)));
  v_activa := coalesce((p_capa->>'activa')::boolean, true);
  v_desc := coalesce((p_capa->>'descargable')::boolean, true);
  insert into public.rodal_geo_capas (
    id, user_id, workspace, nombre, descripcion, proveedor, origen, estilo,
    orden, activa, descargable, sistema, creado_por, actualizado_por
  ) values (
    v_id, v_owner, v_ws, v_nombre, btrim(coalesce(p_capa->>'descripcion', '')), v_prov,
    coalesce(p_capa->'origen', '{}'::jsonb), coalesce(p_capa->'estilo', '{}'::jsonb),
    v_ord, v_activa, v_desc, v_sys, v_uid, v_uid
  )
  on conflict (id) do update set
    nombre = excluded.nombre,
    descripcion = excluded.descripcion,
    proveedor = excluded.proveedor,
    origen = excluded.origen,
    estilo = excluded.estilo,
    orden = excluded.orden,
    activa = excluded.activa,
    descargable = excluded.descargable,
    sistema = excluded.sistema,
    actualizado_por = v_uid,
    updated_at = now()
  returning * into v_row;
  return jsonb_build_object(
    'ok', true,
    'capa', jsonb_build_object(
      'id', v_row.id,
      'nombre', v_row.nombre,
      'descripcion', v_row.descripcion,
      'proveedor', v_row.proveedor,
      'origen', v_row.origen,
      'estilo', v_row.estilo,
      'orden', v_row.orden,
      'activa', v_row.activa,
      'descargable', v_row.descargable,
      'sistema', v_row.sistema,
      'created_at', v_row.created_at,
      'updated_at', v_row.updated_at
    )
  );
end;
$$;

-- RPC: eliminar capa (solo administrador/root; la capa del sistema no se elimina).
drop function if exists public.rodal_geo_capa_eliminar(uuid, text, uuid);
create function public.rodal_geo_capa_eliminar(p_id uuid, p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_sys   boolean;
  v_n     integer := 0;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo';
  end if;
  if v_rol not in ('admin', 'root') then
    raise exception 'SIN_PERMISO|Solo un administrador puede configurar capas del geoportal';
  end if;
  select c.sistema into v_sys from public.rodal_geo_capas c
   where c.user_id = v_owner and c.workspace = v_ws and c.id = p_id;
  if found and coalesce(v_sys, false) then
    raise exception 'SIN_PERMISO|La capa Predios importados es del sistema y no se puede eliminar';
  end if;
  delete from public.rodal_geo_capas c
   where c.user_id = v_owner and c.workspace = v_ws and c.id = p_id;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'deleted', v_n);
end;
$$;

-- RPC: polígonos de una capa como GeoJSON FeatureCollection (todos los roles).
drop function if exists public.rodal_geo_poligonos_listar(uuid, text, uuid);
create function public.rodal_geo_poligonos_listar(p_capa_id uuid, p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_capa_owner uuid;
  v_capa_ws    text;
  v_features   jsonb;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo';
  end if;
  select c.user_id, c.workspace into v_capa_owner, v_capa_ws
    from public.rodal_geo_capas c
   where c.id = p_capa_id and c.user_id = v_owner and c.workspace = v_ws;
  if not found then
    raise exception 'SIN_ACCESO|La capa del geoportal no existe o no está disponible';
  end if;
  select coalesce(jsonb_agg(jsonb_build_object(
    'type', 'Feature',
    'id', f.id,
    'geometry', f.geom_geojson,
    'properties', coalesce(f.propiedades, '{}'::jsonb) || jsonb_build_object('_id', f.id, 'nombre', f.nombre)
  ) order by f.created_at), '[]'::jsonb)
    into v_features
  from public.rodal_geo_poligonos f
  where f.capa_id = p_capa_id;
  return jsonb_build_object(
    'ok', true,
    'capa_id', p_capa_id,
    'type', 'FeatureCollection',
    'features', v_features
  );
end;
$$;

-- RPC: reemplazar los polígonos de una capa (solo administrador/root).
-- Se usa al publicar la capa local "Predios importados"; QGIS puede editar
-- directamente rodal_geo_poligonos y la app lo refleja en la siguiente lectura.
drop function if exists public.rodal_geo_poligonos_reemplazar(uuid, jsonb, text, uuid);
create function public.rodal_geo_poligonos_reemplazar(p_capa_id uuid, p_features jsonb, p_workspace text default 'principal', p_owner uuid default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid   uuid := auth.uid();
  v_owner uuid := coalesce(p_owner, auth.uid());
  v_ws    text := coalesce(nullif(btrim(p_workspace), ''), 'principal');
  v_rol   text;
  v_n     integer := 0;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase';
  end if;
  v_rol := public.rodal_rol(v_owner, v_ws);
  if v_rol is null then
    raise exception 'SIN_ACCESO|No tienes acceso a este espacio de trabajo';
  end if;
  if v_rol not in ('admin', 'root') then
    raise exception 'SIN_PERMISO|Solo un administrador puede guardar polígonos del geoportal';
  end if;
  if not exists (select 1 from public.rodal_geo_capas c where c.id = p_capa_id and c.user_id = v_owner and c.workspace = v_ws) then
    raise exception 'SIN_ACCESO|La capa del geoportal no existe en este espacio';
  end if;
  if p_features is null or jsonb_typeof(p_features) <> 'array' then
    raise exception 'CAPA_INVALIDA|Los polígonos deben enviarse como arreglo GeoJSON';
  end if;
  delete from public.rodal_geo_poligonos f where f.capa_id = p_capa_id;
  insert into public.rodal_geo_poligonos (capa_id, nombre, propiedades, geom_geojson, creado_por, actualizado_por)
  select p_capa_id,
         coalesce(nullif(f.feat->'properties'->>'nombre', ''), nullif(f.feat->'properties'->>'name', ''), 'Polígono ' || f.ord),
         coalesce(f.feat->'properties', '{}'::jsonb),
         f.feat->'geometry',
         v_uid, v_uid
    from jsonb_array_elements(p_features) with ordinality as f(feat, ord)
   where f.feat->'geometry' is not null
     and f.feat->'geometry'->>'type' in ('Polygon', 'MultiPolygon');
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', true, 'count', v_n);
end;
$$;

revoke all on function public.rodal_geo_capas_listar(text, uuid) from public, anon;
revoke all on function public.rodal_geo_capas_guardar(jsonb, text, uuid) from public, anon;
revoke all on function public.rodal_geo_capa_eliminar(uuid, text, uuid) from public, anon;
revoke all on function public.rodal_geo_poligonos_listar(uuid, text, uuid) from public, anon;
revoke all on function public.rodal_geo_poligonos_reemplazar(uuid, jsonb, text, uuid) from public, anon;
grant execute on function public.rodal_geo_capas_listar(text, uuid) to authenticated;
grant execute on function public.rodal_geo_capas_guardar(jsonb, text, uuid) to authenticated;
grant execute on function public.rodal_geo_capa_eliminar(uuid, text, uuid) to authenticated;
grant execute on function public.rodal_geo_poligonos_listar(uuid, text, uuid) to authenticated;
grant execute on function public.rodal_geo_poligonos_reemplazar(uuid, jsonb, text, uuid) to authenticated;

-- Realtime: si el proyecto Supabase ya tiene la publicación, agrega las tablas
-- del geoportal para reflejar cambios de QGIS en segundos. La app también hace
-- sondeo automático cada pocos segundos como respaldo.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      execute 'alter publication supabase_realtime add table public.rodal_geo_capas';
    exception when duplicate_object then null;
    end;
    begin
      execute 'alter publication supabase_realtime add table public.rodal_geo_poligonos';
    exception when duplicate_object then null;
    end;
  end if;
end $$;

-- ----------------------------------------------------------------------------
-- 7. Privilegios del rol service_role (solo Edge Functions del servidor)
--    Las tablas nuevas se crean sin privilegios para PUBLIC; este bloque
--    garantiza que la Edge Function admin-usuario pueda leer/escribir con su
--    clave de servicio sin exponer permisos a anon o authenticated.
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant usage on schema public to service_role';
    execute 'grant all on all tables in schema public to service_role';
    execute 'grant all on all sequences in schema public to service_role';
    execute 'grant all on all functions in schema public to service_role';
  end if;
end $$;
