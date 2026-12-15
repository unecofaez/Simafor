-- ============================================================================
-- Rodal · Marqueo forestal — esquema y sincronización para Supabase
-- Ejecutar completo en: Supabase → SQL Editor → New query → Run
-- Es idempotente: puedes volver a ejecutarlo sin romper lo existente.
--
-- Qué hace:
--   • Guarda una copia exacta del estado (rodal_snapshots) para "Bajar de la nube".
--   • Desglosa todo en tablas normales (predios, rodales, marqueos parciales,
--     marcas, fauna, config) para consultas y reportes SQL.
--   • Expone la función RPC public.rodal_sync(...) que la app llama al recuperar
--     internet: inserta/actualiza lo nuevo y elimina lo que ya no existe.
--   • RLS: cada usuario autenticado solo ve y modifica sus propios datos.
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

comment on table public.rodal_snapshots is
  'Copia JSON completa del estado de Rodal por usuario y espacio de trabajo.';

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
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
alter table public.rodal_predios add column if not exists autorizacion_id text;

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
  autorizado    jsonb       not null default '{}'::jsonb,
  existencias   jsonb       not null default '{}'::jsonb,
  exist_total   numeric,
  validacion    jsonb,
  geometria     jsonb,
  updated_at    timestamptz not null default now(),
  primary key (user_id, workspace, id)
);
alter table public.rodal_rodales add column if not exists anualidad integer;
alter table public.rodal_rodales add column if not exists nombre text not null default '';
alter table public.rodal_rodales add column if not exists existencias jsonb not null default '{}'::jsonb;
alter table public.rodal_rodales add column if not exists exist_total numeric;
alter table public.rodal_rodales add column if not exists validacion jsonb;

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

create table if not exists public.rodal_fauna (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  workspace     text        not null default 'principal',
  id            text        not null,
  rodal_id      text        not null,
  predio_id     text,
  grupo         text,
  tipo          text,
  especie       text,
  nota          text,
  fecha         timestamptz,
  updated_at    timestamptz not null default now(),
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
  observaciones              text,
  origen                     text        not null default 'manual',
  texto                      text,
  creado                     timestamptz default now(),
  updated_at                 timestamptz not null default now(),
  primary key (user_id, workspace, id)
);

create table if not exists public.rodal_autorizacion_anualidades (
  user_id          uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  workspace        text    not null default 'principal',
  autorizacion_id  text    not null,
  anualidad        integer not null,
  inicio           date,
  fin              date,
  especie          text    not null default 'General',
  superficie_ha    numeric,
  volumen_m3       numeric,
  unidad           text,
  updated_at       timestamptz not null default now(),
  primary key (user_id, workspace, autorizacion_id, anualidad, especie)
);

create table if not exists public.rodal_autorizacion_vertices (
  user_id          uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  workspace        text    not null default 'principal',
  autorizacion_id  text    not null,
  n                integer not null,
  x                numeric,
  y                numeric,
  updated_at       timestamptz not null default now(),
  primary key (user_id, workspace, autorizacion_id, n)
);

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
create index if not exists rodal_predios_autorizacion_idx
  on public.rodal_predios (user_id, workspace, autorizacion_id);
create index if not exists rodal_autorizaciones_predio_idx
  on public.rodal_autorizaciones (user_id, workspace, predio_id);
create index if not exists rodal_auto_anualidades_idx
  on public.rodal_autorizacion_anualidades (user_id, workspace, autorizacion_id, anualidad);
create index if not exists rodal_auto_vertices_idx
  on public.rodal_autorizacion_vertices (user_id, workspace, autorizacion_id);

-- ----------------------------------------------------------------------------
-- 3. Seguridad a nivel de fila (RLS)
-- ----------------------------------------------------------------------------
alter table public.rodal_snapshots enable row level security;
alter table public.rodal_predios    enable row level security;
alter table public.rodal_rodales    enable row level security;
alter table public.rodal_marqueos   enable row level security;
alter table public.rodal_marcas     enable row level security;
alter table public.rodal_fauna      enable row level security;
alter table public.rodal_config     enable row level security;
alter table public.rodal_autorizaciones            enable row level security;
alter table public.rodal_autorizacion_anualidades  enable row level security;
alter table public.rodal_autorizacion_vertices     enable row level security;

drop policy if exists "rodal_snapshots_own" on public.rodal_snapshots;
create policy "rodal_snapshots_own" on public.rodal_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_predios_own" on public.rodal_predios;
create policy "rodal_predios_own" on public.rodal_predios
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_rodales_own" on public.rodal_rodales;
create policy "rodal_rodales_own" on public.rodal_rodales
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_marqueos_own" on public.rodal_marqueos;
create policy "rodal_marqueos_own" on public.rodal_marqueos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_marcas_own" on public.rodal_marcas;
create policy "rodal_marcas_own" on public.rodal_marcas
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_fauna_own" on public.rodal_fauna;
create policy "rodal_fauna_own" on public.rodal_fauna
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_config_own" on public.rodal_config;
create policy "rodal_config_own" on public.rodal_config
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_autorizaciones_own" on public.rodal_autorizaciones;
create policy "rodal_autorizaciones_own" on public.rodal_autorizaciones
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_auto_anualidades_own" on public.rodal_autorizacion_anualidades;
create policy "rodal_auto_anualidades_own" on public.rodal_autorizacion_anualidades
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rodal_auto_vertices_own" on public.rodal_autorizacion_vertices;
create policy "rodal_auto_vertices_own" on public.rodal_autorizacion_vertices
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

grant select, insert, update, delete on public.rodal_snapshots to authenticated;
grant select, insert, update, delete on public.rodal_predios    to authenticated;
grant select, insert, update, delete on public.rodal_rodales    to authenticated;
grant select, insert, update, delete on public.rodal_marqueos   to authenticated;
grant select, insert, update, delete on public.rodal_marcas     to authenticated;
grant select, insert, update, delete on public.rodal_fauna      to authenticated;
grant select, insert, update, delete on public.rodal_config     to authenticated;
grant select, insert, update, delete on public.rodal_autorizaciones            to authenticated;
grant select, insert, update, delete on public.rodal_autorizacion_anualidades  to authenticated;
grant select, insert, update, delete on public.rodal_autorizacion_vertices     to authenticated;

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

-- ----------------------------------------------------------------------------
-- 5. Sincronización completa: una sola llamada actualiza todo
--    La app la invoca así:
--      POST /rest/v1/rpc/rodal_sync
--      { "payload": { ...estado completo... }, "p_workspace": "principal",
--        "p_device": "dev-..." }
--    Inserta/actualiza y elimina lo que ya no existe en el dispositivo.
-- ----------------------------------------------------------------------------
create or replace function public.rodal_sync(
  payload      jsonb,
  p_workspace  text default 'principal',
  p_device     text default null
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid      uuid := auth.uid();
  v_ws       text;
  v_now      timestamptz := now();
  v_predios  integer := 0;
  v_rodales  integer := 0;
  v_marqueos integer := 0;
  v_marcas   integer := 0;
  v_fauna    integer := 0;
  v_autores  integer := 0;
  v_aut_anios integer := 0;
  v_aut_verts integer := 0;
begin
  if v_uid is null then
    raise exception 'Se requiere una sesión autenticada en Supabase' using errcode = '28000';
  end if;
  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'El payload debe ser un objeto JSON con el estado de la app';
  end if;

  v_ws := coalesce(nullif(btrim(p_workspace), ''), nullif(payload ->> 'workspace', ''), 'principal');

  -- 5.1 Predios -------------------------------------------------------------
  insert into public.rodal_predios
    (user_id, workspace, id, nombre, municipio, estado, anualidad, superficie_ha, autorizacion_id, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    coalesce(nullif(p ->> 'nombre', ''), 'Predio'),
    nullif(p ->> 'municipio', ''),
    nullif(p ->> 'estado', ''),
    nullif(p ->> 'anualidad', '')::integer,
    nullif(p ->> 'superficieHa', '')::numeric,
    nullif(p ->> 'autorizacionId', ''),
    v_now
  from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
  on conflict (user_id, workspace, id) do update set
    nombre          = excluded.nombre,
    municipio       = excluded.municipio,
    estado          = excluded.estado,
    anualidad       = excluded.anualidad,
    superficie_ha   = excluded.superficie_ha,
    autorizacion_id = excluded.autorizacion_id,
    updated_at      = excluded.updated_at;
  get diagnostics v_predios = row_count;

  -- 5.2 Rodales -------------------------------------------------------------
  insert into public.rodal_rodales
    (user_id, workspace, id, predio_id, numero, nombre, anualidad, superficie_ha, intensidad,
     autorizado, existencias, exist_total, validacion, geometria, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    coalesce(nullif(r ->> 'numero', ''), '1'),
    coalesce(nullif(r ->> 'nombre', ''), ''),
    nullif(r ->> 'anualidad', '')::integer,
    nullif(r ->> 'superficieHa', '')::numeric,
    nullif(r ->> 'intensidad', '')::numeric,
    coalesce(r -> 'autorizado', '{}'::jsonb),
    coalesce(r -> 'existencias', '{}'::jsonb),
    nullif(r ->> 'existTotal', '')::numeric,
    case when jsonb_typeof(r -> 'validacion') = 'object' then r -> 'validacion' else null end,
    case when jsonb_typeof(r -> 'geometria') = 'object' then r -> 'geometria' else null end,
    v_now
  from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  on conflict (user_id, workspace, id) do update set
    predio_id     = excluded.predio_id,
    numero        = excluded.numero,
    nombre        = excluded.nombre,
    anualidad     = excluded.anualidad,
    superficie_ha = excluded.superficie_ha,
    intensidad    = excluded.intensidad,
    autorizado    = excluded.autorizado,
    existencias   = excluded.existencias,
    exist_total   = excluded.exist_total,
    validacion    = excluded.validacion,
    geometria     = excluded.geometria,
    updated_at    = excluded.updated_at;
  get diagnostics v_rodales = row_count;

  -- 5.2b Marqueos parciales ------------------------------------------------
  insert into public.rodal_marqueos
    (user_id, workspace, id, rodal_id, predio_id, nombre, folio, fecha, estado, nota, creado, updated_at)
  select
    v_uid, v_ws,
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
  from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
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

  -- 5.3 Marcas de marqueo ---------------------------------------------------
  insert into public.rodal_marcas
    (user_id, workspace, id, rodal_id, predio_id, marqueo_id, grupo, diametro_cm, altura_m,
     volumen_m3, lat, lng, precision_m, marcador, fecha, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(m ->> 'id', ''), md5(m::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    nullif(m ->> 'marqueoId', ''),
    m ->> 'grupo',
    nullif(m ->> 'diametro', '')::numeric,
    nullif(m ->> 'altura', '')::numeric,
    nullif(m ->> 'vol', '')::numeric,
    nullif(m ->> 'lat', '')::double precision,
    nullif(m ->> 'lng', '')::double precision,
    nullif(m ->> 'acc', '')::numeric,
    nullif(m ->> 'marcador', ''),
    public.rodal_ts(m ->> 'ts'),
    v_now
  from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'marcas', '[]'::jsonb)) m
  on conflict (user_id, workspace, id) do update set
    rodal_id    = excluded.rodal_id,
    predio_id   = excluded.predio_id,
    marqueo_id  = excluded.marqueo_id,
    grupo       = excluded.grupo,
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

  -- 5.4 Fauna ---------------------------------------------------------------
  insert into public.rodal_fauna
    (user_id, workspace, id, rodal_id, predio_id, grupo, tipo, especie, nota, fecha, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(f ->> 'id', ''), md5(f::text)),
    coalesce(nullif(r ->> 'id', ''), md5(r::text)),
    coalesce(nullif(p ->> 'id', ''), md5(p::text)),
    f ->> 'grupo',
    f ->> 'tipo',
    f ->> 'especie',
    f ->> 'nota',
    public.rodal_ts(f ->> 'fecha'),
    v_now
  from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
  cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
  cross join lateral jsonb_array_elements(coalesce(r -> 'fauna', '[]'::jsonb)) f
  on conflict (user_id, workspace, id) do update set
    rodal_id   = excluded.rodal_id,
    predio_id  = excluded.predio_id,
    grupo      = excluded.grupo,
    tipo       = excluded.tipo,
    especie    = excluded.especie,
    nota       = excluded.nota,
    fecha      = excluded.fecha,
    updated_at = excluded.updated_at;
  get diagnostics v_fauna = row_count;

  -- 5.5 Configuración -------------------------------------------------------
  insert into public.rodal_config (user_id, workspace, config, updated_at)
  values (v_uid, v_ws, coalesce(payload -> 'config', '{}'::jsonb), v_now)
  on conflict (user_id, workspace) do update set
    config     = excluded.config,
    updated_at = excluded.updated_at;

  -- 5.5b Autorizaciones SEMARNAT -------------------------------------------
  insert into public.rodal_autorizaciones
    (user_id, workspace, id, predio_id, resolutivo_id, url, folio, oficio, bitacora,
     fecha, fecha_carga, predio, municipio, estado, titular, datum, turno, ciclo_corta,
     sistema_silvicola, metodo, vigencia, superficie_total_ha, superficie_forestal_ha,
     superficie_aprovechar_ha, superficie_intervenir_ha, volumen_total_m3, responsable,
     registro_forestal, martillo, monograma, codigo_identificacion, especies, normas,
     areas_proteccion, observaciones, origen, texto, creado, updated_at)
  select
    v_uid, v_ws,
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
    nullif(a ->> 'observaciones', ''),
    coalesce(nullif(a ->> 'origen', ''), 'manual'),
    a ->> 'texto',
    public.rodal_ts(a ->> 'creado'),
    v_now
  from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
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
    observaciones = excluded.observaciones, origen = excluded.origen, texto = excluded.texto,
    updated_at = excluded.updated_at;
  get diagnostics v_autores = row_count;

  insert into public.rodal_autorizacion_anualidades
    (user_id, workspace, autorizacion_id, anualidad, inicio, fin, especie, superficie_ha, volumen_m3, unidad, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(a ->> 'id', ''), md5(a::text)),
    coalesce(nullif(y ->> 'anualidad', '')::integer, 0),
    public.rodal_fecha(y ->> 'inicio'),
    public.rodal_fecha(y ->> 'fin'),
    coalesce(nullif(y ->> 'especie', ''), 'General'),
    nullif(y ->> 'superficieHa', '')::numeric,
    nullif(y ->> 'volumenM3', '')::numeric,
    nullif(y ->> 'unidad', ''),
    v_now
  from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
  cross join lateral jsonb_array_elements(coalesce(a -> 'anualidades', '[]'::jsonb)) y
  on conflict (user_id, workspace, autorizacion_id, anualidad, especie) do update set
    inicio = excluded.inicio, fin = excluded.fin, superficie_ha = excluded.superficie_ha,
    volumen_m3 = excluded.volumen_m3, unidad = excluded.unidad, updated_at = excluded.updated_at;
  get diagnostics v_aut_anios = row_count;

  insert into public.rodal_autorizacion_vertices
    (user_id, workspace, autorizacion_id, n, x, y, updated_at)
  select
    v_uid, v_ws,
    coalesce(nullif(a ->> 'id', ''), md5(a::text)),
    coalesce(nullif(v ->> 'n', '')::integer, 0),
    nullif(v ->> 'x', '')::numeric,
    nullif(v ->> 'y', '')::numeric,
    v_now
  from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
  cross join lateral jsonb_array_elements(coalesce(a -> 'vertices', '[]'::jsonb)) v
  on conflict (user_id, workspace, autorizacion_id, n) do update set
    x = excluded.x, y = excluded.y, updated_at = excluded.updated_at;
  get diagnostics v_aut_verts = row_count;

  -- 5.6 Copia exacta para restaurar en otro dispositivo --------------------
  insert into public.rodal_snapshots (user_id, workspace, data, device_id, updated_at)
  values (v_uid, v_ws, payload, p_device, v_now)
  on conflict (user_id, workspace) do update set
    data       = excluded.data,
    device_id  = excluded.device_id,
    updated_at = excluded.updated_at;

  -- 5.7 Eliminar lo que ya no existe en el dispositivo ---------------------
  delete from public.rodal_fauna t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
      cross join lateral jsonb_array_elements(coalesce(r -> 'fauna', '[]'::jsonb)) f
      where coalesce(nullif(f ->> 'id', ''), md5(f::text)) = t.id
    );

  delete from public.rodal_marcas t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
      cross join lateral jsonb_array_elements(coalesce(r -> 'marcas', '[]'::jsonb)) m
      where coalesce(nullif(m ->> 'id', ''), md5(m::text)) = t.id
    );

  delete from public.rodal_marqueos t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
      cross join lateral jsonb_array_elements(coalesce(r -> 'marqueos', '[]'::jsonb)) mq
      where coalesce(nullif(mq ->> 'id', ''), md5(mq::text)) = t.id
    );

  delete from public.rodal_rodales t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      cross join lateral jsonb_array_elements(coalesce(p -> 'rodales', '[]'::jsonb)) r
      where coalesce(nullif(r ->> 'id', ''), md5(r::text)) = t.id
    );

  delete from public.rodal_autorizacion_vertices t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
      where coalesce(nullif(a ->> 'id', ''), md5(a::text)) = t.autorizacion_id
    );

  delete from public.rodal_autorizacion_anualidades t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
      where coalesce(nullif(a ->> 'id', ''), md5(a::text)) = t.autorizacion_id
    );

  delete from public.rodal_autorizaciones t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'autorizaciones', '[]'::jsonb)) a
      where coalesce(nullif(a ->> 'id', ''), md5(a::text)) = t.id
    );

  delete from public.rodal_predios t
  where t.user_id = v_uid and t.workspace = v_ws
    and not exists (
      select 1
      from jsonb_array_elements(coalesce(payload -> 'predios', '[]'::jsonb)) p
      where coalesce(nullif(p ->> 'id', ''), md5(p::text)) = t.id
    );

  return jsonb_build_object(
    'ok', true,
    'workspace', v_ws,
    'predios', v_predios,
    'rodales', v_rodales,
    'marqueos', v_marqueos,
    'marcas', v_marcas,
    'fauna', v_fauna,
    'autorizaciones', v_autores,
    'autorizacion_anualidades', v_aut_anios,
    'autorizacion_vertices', v_aut_verts,
    'synced_at', v_now
  );
end;
$$;

revoke all on function public.rodal_sync(jsonb, text, text) from public;
grant execute on function public.rodal_sync(jsonb, text, text) to authenticated;

-- Devuelve la copia exacta guardada (para "Bajar de la nube" por RPC).
create or replace function public.rodal_estado(p_workspace text default 'principal')
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  select data
  from public.rodal_snapshots
  where user_id = auth.uid()
    and workspace = coalesce(nullif(btrim(p_workspace), ''), 'principal')
  limit 1;
$$;

revoke all on function public.rodal_estado(text) from public;
grant execute on function public.rodal_estado(text) to authenticated;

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
  a.vigencia,
  a.volumen_total_m3,
  a.superficie_aprovechar_ha,
  count(y.*)                          as registros_anualidad,
  count(distinct y.anualidad)         as anualidades,
  coalesce(sum(y.volumen_m3), 0)      as volumen_anualidades_m3,
  (select count(*) from public.rodal_autorizacion_vertices v
     where v.user_id = a.user_id and v.workspace = a.workspace and v.autorizacion_id = a.id) as vertices,
  a.predio_id,
  a.updated_at
from public.rodal_autorizaciones a
left join public.rodal_autorizacion_anualidades y
  on y.user_id = a.user_id and y.workspace = a.workspace and y.autorizacion_id = a.id
group by a.user_id, a.workspace, a.id, a.predio, a.municipio, a.estado, a.resolutivo_id,
         a.oficio, a.vigencia, a.volumen_total_m3, a.superficie_aprovechar_ha, a.predio_id, a.updated_at;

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
