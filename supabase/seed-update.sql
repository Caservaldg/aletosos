-- =====================================================================
-- ALETOSOS · actualización de productos · ejecutar UNA VEZ en Supabase
-- =====================================================================
-- Aplica los costos y cantidades reales informados por los socios:
--   · Toalla grande 70×150 — costo $37.500/u, 18 unidades
--   · Toalla pequeña 40×50 — costo $13.000/u, 15 unidades
--   · Buff                  — costo $8.000/u,  12 unidades
--
-- Si el seed inicial ya corrió en schema.sql, esto lo deja al día.
-- Si los productos no existen aún, los inserta.
-- =====================================================================

-- Toalla grande 70x150
update productos
   set nombre   = 'Toalla grande 70×150',
       costo    = 37500,
       cantidad = 18
 where codigo = 'TOA-GRA';

insert into productos (codigo, nombre, cantidad, minimo, costo, venta)
select 'TOA-GRA', 'Toalla grande 70×150', 18, 8, 37500, 68000
 where not exists (select 1 from productos where codigo = 'TOA-GRA');

-- Toalla pequeña 40x50
update productos
   set nombre   = 'Toalla pequeña 40×50',
       costo    = 13000,
       cantidad = 15
 where codigo = 'TOA-PEQ';

insert into productos (codigo, nombre, cantidad, minimo, costo, venta)
select 'TOA-PEQ', 'Toalla pequeña 40×50', 15, 6, 13000, 38000
 where not exists (select 1 from productos where codigo = 'TOA-PEQ');

-- Buff
update productos
   set costo    = 8000,
       cantidad = 12
 where codigo = 'BUFF-01';

insert into productos (codigo, nombre, cantidad, minimo, costo, venta)
select 'BUFF-01', 'Buff', 12, 12, 8000, 32000
 where not exists (select 1 from productos where codigo = 'BUFF-01');
