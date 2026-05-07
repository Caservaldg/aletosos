# Aletosos · Sistema Operativo

> *"avivamos la chispa de la aleta que sos"*

Dashboard colaborativo para los dos socios de Aletosos. Gestión de pedidos, inventario, tareas, clientes, proveedores y finanzas en un solo lugar, corriendo 100% en tier gratuito.

---

## Stack

| Capa           | Tecnología                          | Costo     |
|----------------|-------------------------------------|-----------|
| Frontend       | React 18 + Vite + Tailwind CSS      | $0        |
| Base de datos  | Supabase (PostgreSQL)               | $0 (free) |
| Auth           | Supabase Auth (email + password)    | $0        |
| Deploy         | Vercel                              | $0        |
| Charts         | Recharts                            | $0        |
| WhatsApp (F2)  | Baileys (self-hosted, ver roadmap)  | $0        |

---

## Estructura del proyecto

```
aletosos-dashboard/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── Pedidos/
│   │   │   ├── PedidosView.jsx
│   │   │   ├── PedidoModal.jsx
│   │   │   └── NuevoPedidoForm.jsx
│   │   ├── Inventario/
│   │   │   └── InventarioView.jsx
│   │   ├── Tareas/
│   │   │   └── TareasView.jsx
│   │   ├── Clientes/
│   │   │   ├── ClientesView.jsx
│   │   │   └── NotasCliente.jsx
│   │   ├── Proveedores/
│   │   │   └── ProveedoresView.jsx
│   │   ├── Finanzas/
│   │   │   ├── FinanzasView.jsx
│   │   │   └── ReporteSemanal.jsx
│   │   ├── Sidebar.jsx
│   │   ├── TopBar.jsx
│   │   └── ui/  (Card, Chip, Button, atoms)
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── usePedidos.js
│   │   ├── useStock.js
│   │   ├── useTareas.js
│   │   ├── useClientes.js
│   │   └── useAlertas.js
│   ├── lib/
│   │   ├── supabase.js
│   │   └── utils.js
│   ├── App.jsx
│   └── index.css
├── public/
├── .env.example
├── schema.sql
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

---

## Setup desde cero

### 1. Crear proyecto en Supabase

1. Ir a [supabase.com](https://supabase.com) → New project.
2. Anotar: **Project URL** y **anon key** (Settings → API).
3. Abrir **SQL Editor**, pegar el contenido de `schema.sql` y ejecutar.
4. Ir a **Authentication → Users → Invite user** y crear dos cuentas:
   - `socio1@aletosos.co`
   - `socio2@aletosos.co`
5. En SQL Editor, insertar los perfiles de socio vinculados:

   ```sql
   insert into socios (id, nombre) values
     ('<uuid-del-socio1-en-auth-users>', 'Socio 1'),
     ('<uuid-del-socio2-en-auth-users>', 'Socio 2');
   ```

### 2. Clonar + instalar

```bash
npm create vite@latest aletosos-dashboard -- --template react
cd aletosos-dashboard
npm install @supabase/supabase-js recharts lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### 3. Variables de entorno

Copiar `.env.example` a `.env` y completar:

```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJI...
```

### 4. Correr en local

```bash
npm run dev
```

Abrir `http://localhost:5173` → iniciar sesión con `socio1@aletosos.co`.

### 5. Deploy en Vercel

```bash
npm i -g vercel
vercel
```

Responder prompts; en el dashboard de Vercel, agregar las mismas variables de entorno bajo **Settings → Environment Variables**. Cada push a `main` redeploya.

---

## Credenciales de prueba (tras correr schema.sql)

| Usuario              | Password       | Rol      |
|----------------------|----------------|----------|
| socio1@aletosos.co   | (lo que asignes al invitar) | socio |
| socio2@aletosos.co   | (lo que asignes al invitar) | socio |

Los dos socios tienen acceso total a todo (RLS configurado así en `schema.sql`).

---

## Módulos

| Módulo       | Descripción                                                               | Feature clave                       |
|--------------|---------------------------------------------------------------------------|--------------------------------------|
| Panorama     | KPIs, pedidos recientes, alertas, gráfico semanal                         | Dashboard de entrada                 |
| Pedidos      | CRUD, filtros por estado, modal con cambio de estado, historial           | Flujo Pendiente → En producción → Listo → Enviado |
| Inventario   | Grid productos, stock vs mínimo, margen por producto                      | Alerta visual stock bajo             |
| Tareas       | Board tipo Kanban (3 columnas), asignación a socio, prioridad              | Badge notificación tarea asignada    |
| Clientes     | Lista + detalle con historial de compras                                  | **Notas libres sin estructura**      |
| Proveedores  | Tabla con contacto, productos, precio, lead time                          | Última compra por proveedor          |
| Finanzas     | Ingresos/egresos, margen, charts semana vs previa, top 5 productos        | **Reporte semanal visual + PDF**     |

---

## Las 3 características clave (prioritarias)

### 1. Notas de cliente libres, sin estructura

Campo textarea grande en el detalle del cliente. Se muestra automáticamente en el modal de pedido al abrir un pedido de ese cliente. Ubicación: `src/components/Clientes/NotasCliente.jsx`.

### 2. Alertas automáticas

Implementadas con **triggers PostgreSQL** (no backend adicional):

- `alerta_stock_bajo`: dispara cuando `productos.cantidad < productos.minimo`.
- `alerta_pedido_nuevo`: dispara al insertar pedido.
- `alerta_tarea_asignada`: dispara al asignar responsable a tarea.

Las alertas se guardan en tabla `alertas` y se consumen en el frontend via suscripción real-time de Supabase. Badge en TopBar y sidebar.

Futuro: conectar con Baileys para WhatsApp (ver roadmap).

### 3. Reporte semanal visual

Vista `Finanzas → Reporte` incluye:

- Comparativa ingresos semana actual vs previa (bar chart).
- Top 5 productos por unidades vendidas (con margen %).
- Resumen en prosa auto-generado: "Esta semana facturaron $X con margen Y%..."
- Botón descargar PDF (usando `html2canvas` + `jspdf` — opcional).

Consulta la vista SQL `v_top_productos` y `v_resumen_semana` definidas en `schema.sql`.

---

## Flujo de usuario típico

1. **Socio 1** abre dashboard → ve badge rojo "3 pedidos nuevos" y alerta "Stock toallas pequeñas bajo".
2. Clic en pedido ALE-0128 → modal con detalle del pedido + **notas del cliente** visibles ("Juan adora viajar...").
3. Avanza estado: Pendiente → En producción. El historial registra el cambio automáticamente.
4. **Socio 1** crea tarea "Producir 20 mugs" asignada a **Socio 2**.
5. **Socio 2** abre la app → badge de notificación → ve la tarea nueva → la mueve a "En progreso".
6. Al avanzar pedido a "Listo", el trigger `descontar_stock_al_listo` descuenta el stock automáticamente y registra movimiento.
7. **Viernes**: Socio 1 entra a Finanzas → Reporte Semanal → descarga PDF para whatsapp al contador.

---

## Real-time (Supabase Realtime)

Suscripciones activas en el dashboard:

```javascript
// src/hooks/usePedidos.js
useEffect(() => {
  const sub = supabase
    .channel('pedidos-channel')
    .on('postgres_changes',
        { event: '*', schema: 'public', table: 'pedidos' },
        payload => refetch())
    .subscribe();
  return () => supabase.removeChannel(sub);
}, []);
```

Esto significa que si Socio 2 cambia el estado de un pedido, Socio 1 lo ve actualizado sin recargar.

---

## Agregar un tercer socio (futuro)

1. Authentication → Invite user → `socio3@aletosos.co`.
2. SQL: `insert into socios (id, nombre) values ('<nuevo-uuid>', 'Socio 3');`
3. Las políticas RLS ya permiten acceso a cualquier `authenticated`, así que no hay que cambiar nada más.

Si en el futuro querés restringir permisos por rol, modificar las políticas:

```sql
create policy "solo_admin_borra" on pedidos for delete
  using (exists (select 1 from socios where id = auth.uid() and rol = 'admin'));
```

---

## Roadmap Fase 2 · WhatsApp con Baileys

**Objetivo**: que las alertas salgan por WhatsApp, y que los clientes puedan consultar estado de pedido enviando un código al bot.

### Arquitectura Fase 2

```
Supabase (DB + triggers)
    │
    ├── alertas table (ya existe)
    │
    ▼
Servicio Node.js (VPS gratuito: Oracle Cloud free tier o Railway)
    │
    ├── Baileys WhatsApp client
    ├── Supabase listener (realtime)
    │
    ▼
WhatsApp personal/empresarial de Aletosos
```

### Pasos

1. **Crear servicio Node separado**: `aletosos-bot/`
   - `npm install @whiskeysockets/baileys @supabase/supabase-js qrcode-terminal`
   - Script que escanea QR y mantiene sesión.

2. **Listener de alertas**:
   ```javascript
   supabase.channel('alerts')
     .on('postgres_changes', { event:'INSERT', table:'alertas' }, ({new:a}) => {
       sock.sendMessage(SOCIO1_JID, { text: `🚨 ${a.titulo}\n${a.mensaje}` });
     }).subscribe();
   ```

3. **Comandos entrantes**: parsear mensajes que empiecen con `/estado ALE-0128` y responder con el estado actual.

4. **Confirmación de pedidos**: cuando estado pasa a "Listo", enviar WhatsApp al cliente: "Tu pedido ALE-0128 está listo para envío. ¿Confirmás dirección?".

5. **Deploy**: Oracle Cloud free tier (siempre gratis con ARM VM) o Railway ($5/mes).

> ⚠️ Baileys usa una sesión de WhatsApp real. Anthropic y Meta no dan soporte oficial. Usar con cuenta dedicada de Aletosos, no la personal. Riesgo bajo pero real de bloqueo si se usa mal (spam).

---

## Tips de uso

- El código de pedido `ALE-NNNN` se **auto-genera** con el trigger `trg_codigo_pedido`. No hay que escribirlo a mano.
- El **total** de un pedido se **recalcula automáticamente** cada vez que cambia un item.
- El **stock se descuenta** solo cuando el pedido pasa a "Listo" (no antes), para evitar restar inventario de pedidos que se cancelen.
- Las alertas se marcan como leídas desde el frontend con `update alertas set leida = true where id = ?`.

---

## Comandos útiles

```bash
# correr dev
npm run dev

# build producción
npm run build

# preview del build
npm run preview

# deploy a Vercel
vercel --prod

# resetear DB (DEV ONLY, borra todo)
# en Supabase SQL Editor:
drop schema public cascade; create schema public;
# luego volver a correr schema.sql
```

---

## Contacto dev

Dos socios, un sistema. Lo importante es que funcione y lo usen — no que sea perfecto.

Si algo rompe: mirar la consola del navegador, luego los logs de Supabase (Dashboard → Logs).

**Stack enterprise sin ser enterprise.** Osadía consciente.
