-- ============================================================================
-- Control Forestal MX · Geoportal de polígonos con PostGIS + QGIS (v3.45)
-- ============================================================================
-- Ejecutar UNA vez en Supabase → SQL Editor después de `supabase/schema.sql`.
-- Habilita PostGIS y agrega la columna `geom` a public.rodal_geo_poligonos.
-- QGIS puede abrir la tabla public.rodal_geo_poligonos (o una vista con filtro
-- por capa) usando la conexión Postgres/PostGIS de Supabase y editar `geom`,
-- `nombre` y `propiedades`; un trigger mantiene sincronizado `geom_geojson`
-- para que la PWA lo muestre en segundos sin consultas espaciales en el cliente.
-- ============================================================================

create extension if not exists postgis with schema extensions;

alter table public.rodal_geo_poligonos
  add column if not exists geom extensions.geometry(Geometry, 4326);

create index if not exists rodal_geo_poligonos_geom_gix
  on public.rodal_geo_poligonos using gist (geom);

comment on column public.rodal_geo_poligonos.geom is
  'Geometría PostGIS WGS84 (Polygon/MultiPolygon) editable desde QGIS; el trigger sincroniza geom_geojson.';

create or replace function public.rodal_geo_poligonos_geom_sync()
returns trigger
language plpgsql
set search_path = public, extensions
as $$
begin
  if tg_op = 'INSERT' then
    if new.geom is not null and new.geom_geojson is null then
      new.geom_geojson := ST_AsGeoJSON(new.geom)::jsonb;
    elsif new.geom is null and new.geom_geojson is not null then
      new.geom := ST_SetSRID(ST_GeomFromGeoJSON(new.geom_geojson::text), 4326);
    end if;
  elsif tg_op = 'UPDATE' then
    if new.geom is distinct from old.geom and new.geom is not null then
      new.geom_geojson := ST_AsGeoJSON(new.geom)::jsonb;
    elsif new.geom_geojson is distinct from old.geom_geojson and new.geom_geojson is not null then
      new.geom := ST_SetSRID(ST_GeomFromGeoJSON(new.geom_geojson::text), 4326);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists rodal_geo_poligonos_geom_sync on public.rodal_geo_poligonos;
create trigger rodal_geo_poligonos_geom_sync
  before insert or update on public.rodal_geo_poligonos
  for each row execute function public.rodal_geo_poligonos_geom_sync();

-- Verificación rápida (opcional):
-- select postgis_full_version();
-- select id, capa_id, nombre, extensions.ST_GeometryType(geom), extensions.ST_SRID(geom)
--   from public.rodal_geo_poligonos limit 20;

-- ============================================================================
-- Conexión QGIS (Supabase → Project Settings → Database → Connection string)
-- ============================================================================
-- 1. En QGIS: Capa → Agregar capa → Agregar capa PostGIS.
-- 2. Conexiones → Nueva: PostgreSQL.
--    Host: aws-0-<región>.pooler.supabase.com (o db.<proyecto>.supabase.co)
--    Puerto: 5432 (sesión) o 6543 (transaction pooler)
--    Base de datos: postgres · Usuario: postgres.<proyecto> (o postgres)
--    Contraseña: la contraseña de base de datos definida en Supabase.
--    Marca: "Permitir guardar usuario y contraseña" solo en equipos de confianza.
-- 3. Abre public.rodal_geo_poligonos, activa edición y dibuja/edita polígonos.
--    Asigna capa_id con el UUID de la capa (public.rodal_geo_capas.id).
--    Deja geom en EPSG:4326 (WGS84). El trigger actualiza geom_geojson.
-- 4. Si usas RLS con un rol authenticated, la lectura ya está permitida a
--    miembros del espacio; para edición directa usa el usuario postgres de
--    administración de Supabase o una política de escritura controlada.
-- ============================================================================
