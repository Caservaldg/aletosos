-- ============================================================================
-- ALETOSOS · Schema Supabase (PostgreSQL)
-- Ejecutar completo en Supabase SQL Editor · orden respetado
-- ============================================================================

-- ----------------------------------------------------------------------------
-- EXTENSIONES
-- ----------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
create type estado_pedido  as enum ('Pendiente confirmación','En producción','Listo','Enviado','Cancelado');
create type estado_tarea   as enum ('Pendiente','En progreso','Completada');
create type prioridad_tarea as enum ('baja','media','alta');
create type tipo_movimiento as enum ('entrada','salida','ajuste');
create type tipo_transaccion as enum ('ingreso','egreso');

-- ----------------------------------------------------------------------------
-- TABLA: socios (perfiles asociados a auth.users)
-- ----------------------------------------------------------------------------
create table socios (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text not null,
  rol         text not null default 'socio' check (rol in ('socio','admin')),
  color_hex   text default '#2B6A8F',
  created_at  timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- TABLA: productos
-- ----------------------------------------------------------------------------
create table productos (
  id           uuid primary key default gen_random_uuid(),
  codigo       text unique,
  nombre       text not null,
  descripcion  text,
  cantidad     int not null default 0,
  minimo       int not null default 5,
  costo        numeric(12,2) not null default 0,
  venta        numeric(12,2) not null default 0,
  activo       boolean default true,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index idx_productos_activo on productos(activo);

-- ----------------------------------------------------------------------------
-- TABLA: clientes
-- ----------------------------------------------------------------------------
create table clientes (
  id              uuid primary key default gen_random_uuid(),
  nombre          text not null,
  telefono        text,
  email           text,
  notas           text default '',
  activo          boolean default true,
  primer_contacto date default current_date,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create index idx_clientes_telefono on clientes(telefono);
create index idx_clientes_activo   on clientes(activo);

-- ----------------------------------------------------------------------------
-- TABLA: proveedores
-- ----------------------------------------------------------------------------
create table proveedores (
  id            uuid primary key default gen_random_uuid(),
  nombre        text not null,
  contacto      text,
  telefono      text,
  productos_str text,
  precio_min    numeric(12,2),
  precio_max    numeric(12,2),
  lead_dias     int default 7,
  ultima_compra date,
  notas         text,
  created_at    timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- TABLA: pedidos
-- ----------------------------------------------------------------------------
create table pedidos (
  id           uuid primary key default gen_random_uuid(),
  codigo       text unique not null, -- ej: ALE-0128
  cliente_id   uuid not null references clientes(id) on delete restrict,
  fecha        date not null default current_date,
  estado       estado_pedido not null default 'Pendiente confirmación',
  total        numeric(12,2) not null default 0,
  nota         text,
  creado_por   uuid references socios(id),
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index idx_pedidos_estado     on pedidos(estado);
create index idx_pedidos_cliente    on pedidos(cliente_id);
create index idx_pedidos_fecha      on pedidos(fecha desc);

-- ----------------------------------------------------------------------------
-- TABLA: items_pedido
-- ----------------------------------------------------------------------------
create table items_pedido (
  id              uuid primary key default gen_random_uuid(),
  pedido_id       uuid not null references pedidos(id) on delete cascade,
  producto_id     uuid not null references productos(id) on delete restrict,
  cantidad        int not null check (cantidad > 0),
  precio_unitario numeric(12,2) not null,
  subtotal        numeric(12,2) generated always as (cantidad * precio_unitario) stored
);

create index idx_items_pedido on items_pedido(pedido_id);

-- ----------------------------------------------------------------------------
-- TABLA: movimientos_stock (histórico entradas/salidas)
-- ----------------------------------------------------------------------------
create table movimientos_stock (
  id           uuid primary key default gen_random_uuid(),
  producto_id  uuid not null references productos(id) on delete cascade,
  tipo         tipo_movimiento not null,
  cantidad     int not null,
  motivo       text,
  pedido_id    uuid references pedidos(id) on delete set null,
  socio_id     uuid references socios(id),
  created_at   timestamptz default now()
);

create index idx_mov_producto on movimientos_stock(producto_id);

-- ----------------------------------------------------------------------------
-- TABLA: tareas
-- ----------------------------------------------------------------------------
create table tareas (
  id           uuid primary key default gen_random_uuid(),
  descripcion  text not null,
  responsable  uuid references socios(id),
  fecha_limite date,
  prioridad    prioridad_tarea default 'media',
  estado       estado_tarea default 'Pendiente',
  creada_por   uuid references socios(id),
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

create index idx_tareas_estado      on tareas(estado);
create index idx_tareas_responsable on tareas(responsable);

-- ----------------------------------------------------------------------------
-- TABLA: transacciones (ingresos/egresos)
-- ----------------------------------------------------------------------------
create table transacciones (
  id           uuid primary key default gen_random_uuid(),
  fecha        date not null default current_date,
  tipo         tipo_transaccion not null,
  categoria    text not null,
  monto        numeric(12,2) not null check (monto > 0),
  descripcion  text,
  pedido_id    uuid references pedidos(id) on delete set null,
  socio_id     uuid references socios(id),
  created_at   timestamptz default now()
);

create index idx_trans_fecha on transacciones(fecha desc);
create index idx_trans_tipo  on transacciones(tipo);

-- ----------------------------------------------------------------------------
-- TABLA: historial_pedido (auditoría de cambios de estado)
-- ----------------------------------------------------------------------------
create table historial_pedido (
  id           uuid primary key default gen_random_uuid(),
  pedido_id    uuid not null references pedidos(id) on delete cascade,
  estado_anterior estado_pedido,
  estado_nuevo    estado_pedido not null,
  socio_id     uuid references socios(id),
  created_at   timestamptz default now()
);

-- ----------------------------------------------------------------------------
-- TABLA: alertas (stock bajo, pedidos nuevos, etc.)
-- ----------------------------------------------------------------------------
create table alertas (
  id           uuid primary key default gen_random_uuid(),
  tipo         text not null, -- 'stock_bajo' | 'pedido_nuevo' | 'tarea_asignada'
  titulo       text not null,
  mensaje      text,
  ref_id       uuid, -- id del producto/pedido/tarea asociado
  leida        boolean default false,
  destinatario uuid references socios(id),
  created_at   timestamptz default now()
);

create index idx_alertas_leida on alertas(leida);

-- ============================================================================
-- FUNCIONES Y TRIGGERS
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Auto-generar código de pedido: ALE-NNNN
-- ----------------------------------------------------------------------------
create or replace function generar_codigo_pedido()
returns trigger as $$
declare
  ultimo int;
begin
  if new.codigo is null or new.codigo = '' then
    select coalesce(max(substring(codigo from 5)::int), 0)
      into ultimo from pedidos where codigo like 'ALE-%';
    new.codigo := 'ALE-' || lpad((ultimo+1)::text, 4, '0');
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_codigo_pedido
before insert on pedidos
for each row execute function generar_codigo_pedido();

-- ----------------------------------------------------------------------------
-- Actualizar updated_at
-- ----------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin new.updated_at := now(); return new; end;
$$ language plpgsql;

create trigger trg_prod_updated  before update on productos for each row execute function set_updated_at();
create trigger trg_cli_updated   before update on clientes  for each row execute function set_updated_at();
create trigger trg_ped_updated   before update on pedidos   for each row execute function set_updated_at();
create trigger trg_tar_updated   before update on tareas    for each row execute function set_updated_at();

-- ----------------------------------------------------------------------------
-- Recalcular total del pedido al insertar/actualizar items
-- ----------------------------------------------------------------------------
create or replace function recalcular_total_pedido()
returns trigger as $$
declare
  pid uuid := coalesce(new.pedido_id, old.pedido_id);
begin
  update pedidos
    set total = coalesce((select sum(subtotal) from items_pedido where pedido_id = pid), 0)
  where id = pid;
  return coalesce(new, old);
end;
$$ language plpgsql;

create trigger trg_recalc_total
after insert or update or delete on items_pedido
for each row execute function recalcular_total_pedido();

-- ----------------------------------------------------------------------------
-- Descontar stock al marcar pedido como "Listo" (no antes, para no bloquear stock)
-- y registrar movimiento
-- ----------------------------------------------------------------------------
create or replace function descontar_stock_al_listo()
returns trigger as $$
declare
  it record;
begin
  if new.estado = 'Listo' and old.estado <> 'Listo' then
    for it in select producto_id, cantidad from items_pedido where pedido_id = new.id loop
      update productos set cantidad = cantidad - it.cantidad where id = it.producto_id;
      insert into movimientos_stock (producto_id, tipo, cantidad, motivo, pedido_id)
        values (it.producto_id, 'salida', it.cantidad, 'Pedido ' || new.codigo, new.id);
    end loop;
  end if;

  -- registrar en historial
  if new.estado <> old.estado then
    insert into historial_pedido (pedido_id, estado_anterior, estado_nuevo)
      values (new.id, old.estado, new.estado);
  end if;

  return new;
end;
$$ language plpgsql;

create trigger trg_stock_al_listo
after update of estado on pedidos
for each row execute function descontar_stock_al_listo();

-- ----------------------------------------------------------------------------
-- Alerta automática cuando stock cae bajo el mínimo
-- ----------------------------------------------------------------------------
create or replace function alerta_stock_bajo()
returns trigger as $$
begin
  if new.cantidad < new.minimo and (old.cantidad is null or old.cantidad >= new.minimo) then
    insert into alertas (tipo, titulo, mensaje, ref_id)
    values ('stock_bajo',
            'Stock bajo: ' || new.nombre,
            'Quedan ' || new.cantidad || ' unidades (mínimo ' || new.minimo || ').',
            new.id);
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_alerta_stock
after update of cantidad on productos
for each row execute function alerta_stock_bajo();

-- ----------------------------------------------------------------------------
-- Alerta al crear pedido nuevo
-- ----------------------------------------------------------------------------
create or replace function alerta_pedido_nuevo()
returns trigger as $$
begin
  insert into alertas (tipo, titulo, mensaje, ref_id)
  values ('pedido_nuevo',
          'Nuevo pedido ' || new.codigo,
          'Cliente: ' || (select nombre from clientes where id = new.cliente_id),
          new.id);
  return new;
end;
$$ language plpgsql;

create trigger trg_alerta_pedido
after insert on pedidos
for each row execute function alerta_pedido_nuevo();

-- ----------------------------------------------------------------------------
-- Alerta al asignar tarea
-- ----------------------------------------------------------------------------
create or replace function alerta_tarea_asignada()
returns trigger as $$
begin
  if new.responsable is not null then
    insert into alertas (tipo, titulo, mensaje, ref_id, destinatario)
    values ('tarea_asignada',
            'Nueva tarea asignada',
            new.descripcion,
            new.id, new.responsable);
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_alerta_tarea
after insert on tareas
for each row execute function alerta_tarea_asignada();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Los dos socios ven y editan todo. Acceso basado en estar autenticado.
-- ============================================================================
alter table socios              enable row level security;
alter table productos           enable row level security;
alter table clientes            enable row level security;
alter table proveedores         enable row level security;
alter table pedidos             enable row level security;
alter table items_pedido        enable row level security;
alter table movimientos_stock   enable row level security;
alter table tareas              enable row level security;
alter table transacciones       enable row level security;
alter table historial_pedido    enable row level security;
alter table alertas             enable row level security;

-- Política genérica: cualquier usuario autenticado puede leer y escribir
-- (los dos socios tienen acceso total al sistema operativo)
do $$
declare t text;
begin
  for t in
    select unnest(array[
      'socios','productos','clientes','proveedores','pedidos','items_pedido',
      'movimientos_stock','tareas','transacciones','historial_pedido','alertas'
    ])
  loop
    execute format('create policy "socios_read"   on %I for select to authenticated using (true);', t);
    execute format('create policy "socios_insert" on %I for insert to authenticated with check (true);', t);
    execute format('create policy "socios_update" on %I for update to authenticated using (true) with check (true);', t);
    execute format('create policy "socios_delete" on %I for delete to authenticated using (true);', t);
  end loop;
end $$;

-- ============================================================================
-- SEEDS · datos iniciales
-- ============================================================================
insert into productos (codigo, nombre, cantidad, minimo, costo, venta) values
  ('MUG-ALE',  'Mug Aleta',       40, 15,  8500, 28000),
  ('MUG-MAG',  'Mug mágico',      10, 10, 14000, 42000),
  ('TOA-GRA',  'Toalla grande',   18,  8, 22000, 68000),
  ('TOA-PEQ',  'Toalla pequeña',   6,  6, 12000, 38000),
  ('BUFF-01',  'Buff',            25, 12,  9500, 32000),
  ('STK-PACK', 'Sticker pack',    90, 30,  2200,  9000),
  ('POS-X6',   'Postales (x6)',   15, 15,  3800, 14000),
  ('IMA-01',   'Imán',            50, 20,  1800,  7500);

-- ============================================================================
-- VISTAS ÚTILES
-- ============================================================================

-- Resumen del reporte semanal
create or replace view v_resumen_semana as
select
  sum(case when tipo='ingreso' then monto else 0 end) as ingresos,
  sum(case when tipo='egreso'  then monto else 0 end) as egresos,
  sum(case when tipo='ingreso' then monto else -monto end) as margen
from transacciones
where fecha >= current_date - interval '7 days';

-- Top productos últimos 30 días
create or replace view v_top_productos as
select
  p.id, p.nombre,
  sum(ip.cantidad) as unidades,
  sum(ip.subtotal) as ingreso,
  sum(ip.cantidad * p.costo) as costo_total,
  round(100.0 * (sum(ip.subtotal) - sum(ip.cantidad*p.costo)) / nullif(sum(ip.subtotal),0), 1) as margen_pct
from items_pedido ip
join productos p on p.id = ip.producto_id
join pedidos pe on pe.id = ip.pedido_id
where pe.fecha >= current_date - interval '30 days'
group by p.id, p.nombre
order by unidades desc;

-- ============================================================================
-- FIN
-- Después de ejecutar esto:
-- 1. Ir a Authentication → Users → Invite dos usuarios (socio1@, socio2@)
-- 2. En tabla socios insertar sus perfiles:
--    insert into socios (id, nombre) values ('<uuid-auth>', 'Socio 1');
-- ============================================================================
