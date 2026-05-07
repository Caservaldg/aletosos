import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Truck,
  CircleDollarSign, CheckSquare, Bell, Menu, X, Plus,
  TrendingUp, TrendingDown, AlertTriangle, Search,
  ChevronRight, Clock, CheckCircle2, Edit3, MoreHorizontal,
  Flame, ArrowUpRight, ArrowDownRight, FileText, Filter,
  MessageSquare, Calendar, Download, ChevronLeft
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis,
  ResponsiveContainer, Tooltip, CartesianGrid, Cell, Area, AreaChart
} from 'recharts';

/* ============================================================
   FUENTES + TOKENS GLOBALES
   ============================================================ */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,600&family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');

    :root {
      --ink-900: #0A1929;
      --ink-800: #0F3E5C;
      --ink-600: #2B6A8F;
      --ink-400: #5A8CAE;
      --cream:   #FAFAF7;
      --paper:   #F4F2EC;
      --line:    #E2E2DC;
      --slate-50:  #F8FAFC;
      --slate-100: #F1F5F9;
      --slate-200: #E2E8F0;
      --slate-300: #CBD5E1;
      --slate-500: #64748B;
      --slate-700: #334155;
      --slate-800: #1E293B;
      --spark:   #E85D3C;
      --ember:   #C24323;
      --mint:    #2E7D65;
    }

    html, body, #root { background: var(--cream); }
    * { -webkit-font-smoothing: antialiased; }

    .font-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; letter-spacing: -0.02em; }
    .font-ui { font-family: 'Instrument Sans', system-ui, sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; }

    .tabular { font-variant-numeric: tabular-nums; }

    .noise {
      background-image: radial-gradient(rgba(10,25,41,0.04) 1px, transparent 1px);
      background-size: 3px 3px;
    }

    .grid-bg {
      background-image:
        linear-gradient(to right, rgba(10,25,41,0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(10,25,41,0.04) 1px, transparent 1px);
      background-size: 32px 32px;
    }

    @keyframes fadeUp { from { opacity: 0; transform: translateY(8px);} to {opacity:1; transform:none;} }
    .fade-up { animation: fadeUp 0.5s cubic-bezier(.2,.8,.2,1) both; }
    .stagger > * { animation: fadeUp 0.5s cubic-bezier(.2,.8,.2,1) both; }
    .stagger > *:nth-child(1){animation-delay:.04s} .stagger > *:nth-child(2){animation-delay:.08s}
    .stagger > *:nth-child(3){animation-delay:.12s} .stagger > *:nth-child(4){animation-delay:.16s}
    .stagger > *:nth-child(5){animation-delay:.20s} .stagger > *:nth-child(6){animation-delay:.24s}

    .scrollbar-thin::-webkit-scrollbar { width: 6px; height: 6px; }
    .scrollbar-thin::-webkit-scrollbar-thumb { background: var(--slate-300); border-radius: 10px; }
  `}</style>
);

/* ============================================================
   MOCK DATA
   ============================================================ */
const hoy = new Date();
const mkFecha = (d) => new Date(hoy.getTime() - d*86400000).toISOString().slice(0,10);

const productosMock = [
  { id: 'p1', nombre: 'Mug Aleta',        cantidad: 42, minimo: 15, costo: 8500,  venta: 28000 },
  { id: 'p2', nombre: 'Mug mágico',       cantidad:  6, minimo: 10, costo: 14000, venta: 42000 },
  { id: 'p3', nombre: 'Toalla grande',    cantidad: 18, minimo:  8, costo: 22000, venta: 68000 },
  { id: 'p4', nombre: 'Toalla pequeña',   cantidad:  3, minimo:  6, costo: 12000, venta: 38000 },
  { id: 'p5', nombre: 'Buff',             cantidad: 27, minimo: 12, costo:  9500, venta: 32000 },
  { id: 'p6', nombre: 'Sticker pack',     cantidad: 95, minimo: 30, costo:  2200, venta:  9000 },
  { id: 'p7', nombre: 'Postales (x6)',    cantidad: 11, minimo: 15, costo:  3800, venta: 14000 },
  { id: 'p8', nombre: 'Imanes',           cantidad: 54, minimo: 20, costo:  1800, venta:  7500 },
];

const clientesMock = [
  { id:'c1', nombre:'Juan Valbuena',  tel:'3001234567', email:'juan@correo.co', desde: mkFecha(120), activo:true,
    notas:'Adora viajar — compró mug x3 en marzo. Potencial buff para junio. Paga rápido, prefiere envío a oficina.' },
  { id:'c2', nombre:'Laura Mejía',    tel:'3109876543', email:'laura@correo.co', desde: mkFecha(85), activo:true,
    notas:'Cliente recurrente. Pidió regalo corporativo para equipo de 8 personas. Sensible al precio en volumen.' },
  { id:'c3', nombre:'Sebastián Ruiz', tel:'3205554433', email:'', desde: mkFecha(40), activo:true,
    notas:'Conoció la marca por IG. Primer pedido pequeño — probar que quede contento para fidelizar.' },
  { id:'c4', nombre:'Marcela Toro',   tel:'3157772211', email:'marce@correo.co', desde: mkFecha(200), activo:false,
    notas:'Lleva 4 meses sin pedir. Reactivar con descuento o lanzamiento nuevo.' },
  { id:'c5', nombre:'Andrés Bedoya',  tel:'3018883344', email:'andres@correo.co', desde: mkFecha(14), activo:true,
    notas:'Ciclista. Le gustaron mucho los buffs. Cliente AAA.' },
];

const pedidosMock = [
  { id:'ALE-0128', clienteId:'c1', fecha: mkFecha(0), estado:'Pendiente confirmación', items:[{pid:'p1',qty:2},{pid:'p5',qty:1}], nota:'Despachar antes del viernes si es posible.' },
  { id:'ALE-0127', clienteId:'c2', fecha: mkFecha(0), estado:'Pendiente confirmación', items:[{pid:'p3',qty:1},{pid:'p6',qty:2}] },
  { id:'ALE-0126', clienteId:'c5', fecha: mkFecha(1), estado:'En producción',          items:[{pid:'p5',qty:3}] },
  { id:'ALE-0125', clienteId:'c3', fecha: mkFecha(2), estado:'En producción',          items:[{pid:'p2',qty:1},{pid:'p8',qty:2}] },
  { id:'ALE-0124', clienteId:'c1', fecha: mkFecha(3), estado:'Listo',                  items:[{pid:'p7',qty:1}] },
  { id:'ALE-0123', clienteId:'c2', fecha: mkFecha(5), estado:'Enviado',                items:[{pid:'p1',qty:4}] },
  { id:'ALE-0122', clienteId:'c5', fecha: mkFecha(6), estado:'Enviado',                items:[{pid:'p5',qty:2},{pid:'p3',qty:1}] },
  { id:'ALE-0121', clienteId:'c3', fecha: mkFecha(8), estado:'Enviado',                items:[{pid:'p6',qty:1},{pid:'p8',qty:3}] },
];

const tareasMock = [
  { id:'t1', desc:'Producir 20 mugs edición "ruta"', resp:'Socio 2', fecha: mkFecha(-2), prioridad:'alta',  estado:'Pendiente' },
  { id:'t2', desc:'Responder DMs de IG pendientes',  resp:'Socio 1', fecha: mkFecha(0),  prioridad:'media', estado:'Pendiente' },
  { id:'t3', desc:'Cotizar nueva referencia buff',    resp:'Socio 1', fecha: mkFecha(-4), prioridad:'baja',  estado:'En progreso' },
  { id:'t4', desc:'Empacar pedidos ALE-0124/5',       resp:'Socio 2', fecha: mkFecha(-1), prioridad:'alta',  estado:'En progreso' },
  { id:'t5', desc:'Reponer stickers con proveedor',   resp:'Socio 1', fecha: mkFecha(3),  prioridad:'media', estado:'Completada' },
  { id:'t6', desc:'Sesión foto producto toallas',     resp:'Socio 2', fecha: mkFecha(7),  prioridad:'media', estado:'Completada' },
];

const proveedoresMock = [
  { id:'v1', nombre:'Impresos del Sur',   contacto:'Diana · 3001112233', productos:'Mugs, Imanes', precio:'$3.500–$9.000', leadDias:5, ultima: mkFecha(20) },
  { id:'v2', nombre:'Textiles Nórdico',   contacto:'Carlos · 3002223344', productos:'Buffs, Toallas', precio:'$8.000–$22.000', leadDias:10, ultima: mkFecha(45) },
  { id:'v3', nombre:'Papel Fino S.A.S.',  contacto:'María · 3004445566', productos:'Postales, Stickers', precio:'$1.800–$3.800', leadDias:4, ultima: mkFecha(12) },
];

const transaccionesMock = [
  { id:'tx1', fecha: mkFecha(0), tipo:'ingreso', cat:'Ventas',      monto: 142000, desc:'Pedido ALE-0128' },
  { id:'tx2', fecha: mkFecha(1), tipo:'ingreso', cat:'Ventas',      monto:  96000, desc:'Pedido ALE-0126' },
  { id:'tx3', fecha: mkFecha(2), tipo:'egreso',  cat:'Insumos',     monto: 180000, desc:'Reposición stickers' },
  { id:'tx4', fecha: mkFecha(3), tipo:'ingreso', cat:'Ventas',      monto:  14000, desc:'Pedido ALE-0124' },
  { id:'tx5', fecha: mkFecha(4), tipo:'egreso',  cat:'Logística',   monto:  35000, desc:'Envíos semana' },
  { id:'tx6', fecha: mkFecha(5), tipo:'ingreso', cat:'Ventas',      monto: 112000, desc:'Pedido ALE-0123' },
  { id:'tx7', fecha: mkFecha(6), tipo:'egreso',  cat:'Producción',  monto: 120000, desc:'Materia prima mugs' },
];

const semanaIngresos = [
  { dia:'Lun', actual: 142000, previa:  98000 },
  { dia:'Mar', actual:  96000, previa: 110000 },
  { dia:'Mié', actual:  14000, previa:  42000 },
  { dia:'Jue', actual:       0, previa:  55000 },
  { dia:'Vie', actual: 112000, previa:  86000 },
  { dia:'Sáb', actual: 204000, previa: 180000 },
  { dia:'Dom', actual:  58000, previa:  72000 },
];

/* ============================================================
   HELPERS
   ============================================================ */
const money = (n) => new Intl.NumberFormat('es-CO', { style:'currency', currency:'COP', maximumFractionDigits:0 }).format(n);
const fechaCorta = (iso) => new Date(iso+'T00:00:00').toLocaleDateString('es-CO', { day:'2-digit', month:'short' });
const findProducto = (id) => productosMock.find(p=>p.id===id);
const findCliente  = (id) => clientesMock.find(c=>c.id===id);
const totalPedido  = (p) => p.items.reduce((s,it)=>s + findProducto(it.pid).venta * it.qty, 0);

const estadoColor = (e) => ({
  'Pendiente confirmación': { bg:'bg-[#FFF4EE]', tx:'text-[#C24323]', dot:'bg-[#E85D3C]', ring:'ring-[#F6C2B0]' },
  'En producción':          { bg:'bg-[#EEF3F8]', tx:'text-[#0F3E5C]', dot:'bg-[#2B6A8F]', ring:'ring-[#C5D5E3]' },
  'Listo':                  { bg:'bg-[#EEF5F1]', tx:'text-[#2E7D65]', dot:'bg-[#2E7D65]', ring:'ring-[#BFD9CB]' },
  'Enviado':                { bg:'bg-[#F1F5F9]', tx:'text-slate-600', dot:'bg-slate-400', ring:'ring-slate-200' },
}[e] || { bg:'bg-slate-100', tx:'text-slate-600', dot:'bg-slate-400', ring:'ring-slate-200' });

const prioridadColor = (p) => ({
  alta:  'text-[#C24323] bg-[#FFF4EE] ring-[#F6C2B0]',
  media: 'text-[#0F3E5C] bg-[#EEF3F8] ring-[#C5D5E3]',
  baja:  'text-slate-500  bg-slate-100  ring-slate-200',
}[p]);

/* ============================================================
   ATOMS
   ============================================================ */
const Chip = ({ children, tone='slate', className='' }) => {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    ink:   'bg-[#0A1929] text-white ring-[#0A1929]',
    sea:   'bg-[#EEF3F8] text-[#0F3E5C] ring-[#C5D5E3]',
    spark: 'bg-[#FFF4EE] text-[#C24323] ring-[#F6C2B0]',
    mint:  'bg-[#EEF5F1] text-[#2E7D65] ring-[#BFD9CB]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium uppercase tracking-wider rounded-full ring-1 ring-inset ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
};

const Card = ({ children, className='', as:As='div' }) => (
  <As className={`bg-white rounded-2xl ring-1 ring-[var(--line)] ${className}`}>{children}</As>
);

const Button = ({ children, variant='primary', size='md', className='', ...props }) => {
  const variants = {
    primary:   'bg-[#0A1929] text-white hover:bg-[#0F3E5C] ring-[#0A1929]',
    secondary: 'bg-white text-[#0A1929] hover:bg-slate-50 ring-[var(--line)]',
    ghost:     'bg-transparent text-slate-700 hover:bg-slate-100 ring-transparent',
    spark:     'bg-[#E85D3C] text-white hover:bg-[#C24323] ring-[#E85D3C]',
  };
  const sizes = { sm:'px-3 py-1.5 text-xs', md:'px-4 py-2 text-sm', lg:'px-5 py-2.5 text-sm' };
  return (
    <button
      className={`inline-flex items-center gap-2 font-ui font-medium rounded-full ring-1 ring-inset transition-all duration-200 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >{children}</button>
  );
};

const SectionTitle = ({ eyebrow, title, action }) => (
  <div className="flex items-end justify-between mb-6">
    <div>
      {eyebrow && <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-2">{eyebrow}</div>}
      <h2 className="font-display text-3xl md:text-4xl text-[#0A1929] leading-none">{title}</h2>
    </div>
    {action}
  </div>
);

/* ============================================================
   SIDEBAR
   ============================================================ */
const NAV = [
  { key:'dashboard',   label:'Panorama',   icon:LayoutDashboard },
  { key:'pedidos',     label:'Pedidos',    icon:ShoppingBag },
  { key:'inventario',  label:'Inventario', icon:Package },
  { key:'tareas',      label:'Tareas',     icon:CheckSquare },
  { key:'clientes',    label:'Clientes',   icon:Users },
  { key:'proveedores', label:'Proveedores',icon:Truck },
  { key:'finanzas',    label:'Finanzas',   icon:CircleDollarSign },
];

const Sidebar = ({ current, onNav, alertasCount, open, onClose }) => (
  <>
    {/* mobile overlay */}
    <div
      className={`lg:hidden fixed inset-0 bg-[#0A1929]/60 z-40 transition-opacity ${open?'opacity-100':'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    />
    <aside className={`
      fixed lg:sticky top-0 left-0 h-screen w-[260px] bg-[#0A1929] text-white z-50
      flex flex-col transition-transform lg:translate-x-0
      ${open?'translate-x-0':'-translate-x-full'}
    `}>
      <div className="p-6 flex items-center justify-between">
        <div>
          <div className="font-display italic text-3xl leading-none text-white">Aletosos</div>
          <div className="font-ui text-[10px] uppercase tracking-[0.24em] text-[#5A8CAE] mt-1.5">
            sistema operativo · v1
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/80 hover:text-white"><X size={20}/></button>
      </div>

      <div className="px-6 pb-2 border-b border-white/10">
        <div className="font-display text-xs italic text-[#5A8CAE] leading-snug">
          "avivamos la chispa de la aleta que sos"
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-thin">
        {NAV.map(item => {
          const Icon = item.icon;
          const active = current===item.key;
          return (
            <button
              key={item.key}
              onClick={() => onNav(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-ui text-sm transition-colors ${
                active ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Icon size={17} strokeWidth={active?2.2:1.6}/>
              <span className="flex-1 text-left">{item.label}</span>
              {item.key==='pedidos' && alertasCount>0 && (
                <span className="font-mono text-[10px] bg-[#E85D3C] text-white px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {alertasCount}
                </span>
              )}
              {active && <ChevronRight size={14}/>}
            </button>
          );
        })}
      </nav>

      <div className="p-4 m-3 rounded-xl bg-white/5 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#2B6A8F] flex items-center justify-center font-display text-sm font-semibold">
            S1
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-ui text-sm truncate">Socio 1</div>
            <div className="font-ui text-[11px] text-white/50 truncate">conectado · en línea</div>
          </div>
          <div className="w-2 h-2 rounded-full bg-[#2E7D65]"></div>
        </div>
      </div>
    </aside>
  </>
);

/* ============================================================
   TOP BAR
   ============================================================ */
const TopBar = ({ onMenu, alertas }) => (
  <header className="sticky top-0 z-30 bg-[var(--cream)]/85 backdrop-blur-md border-b border-[var(--line)]">
    <div className="flex items-center gap-3 px-5 lg:px-10 py-4">
      <button className="lg:hidden text-slate-700" onClick={onMenu}><Menu size={22}/></button>
      <div className="flex-1 max-w-md relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input
          placeholder="Buscar pedido, cliente, producto…"
          className="w-full pl-9 pr-3 py-2 font-ui text-sm rounded-full bg-white ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:outline-none placeholder:text-slate-400"
        />
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white ring-1 ring-[var(--line)]">
          <Calendar size={14} className="text-slate-500"/>
          <span className="font-ui text-xs text-slate-600 tabular">
            {hoy.toLocaleDateString('es-CO', { weekday:'long', day:'2-digit', month:'short' })}
          </span>
        </div>
        <button className="relative w-10 h-10 rounded-full bg-white ring-1 ring-[var(--line)] flex items-center justify-center hover:ring-[#2B6A8F] transition-colors">
          <Bell size={16} className="text-slate-700"/>
          {alertas>0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#E85D3C] text-white text-[10px] font-mono font-semibold flex items-center justify-center ring-2 ring-[var(--cream)]">
              {alertas}
            </span>
          )}
        </button>
      </div>
    </div>
  </header>
);

/* ============================================================
   DASHBOARD
   ============================================================ */
const KPICard = ({ label, value, delta, icon:Icon, tone='ink' }) => {
  const up = delta>=0;
  return (
    <Card className="p-6 relative overflow-hidden fade-up">
      <div className="flex items-start justify-between mb-6">
        <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500">{label}</div>
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
          tone==='ink'?'bg-[#0A1929] text-white':'bg-[#EEF3F8] text-[#0F3E5C]'
        }`}>
          <Icon size={15}/>
        </div>
      </div>
      <div className="font-display text-[40px] leading-none text-[#0A1929] tabular">{value}</div>
      <div className="flex items-center gap-1.5 mt-3">
        {up ? <ArrowUpRight size={14} className="text-[#2E7D65]"/> : <ArrowDownRight size={14} className="text-[#E85D3C]"/>}
        <span className={`font-mono text-xs ${up?'text-[#2E7D65]':'text-[#E85D3C]'}`}>
          {up?'+':''}{delta}%
        </span>
        <span className="font-ui text-xs text-slate-500">vs semana previa</span>
      </div>
    </Card>
  );
};

const DashboardView = ({ pedidos, productos, tareas, onNav }) => {
  const stockBajo = productos.filter(p => p.cantidad < p.minimo);
  const pendientes = pedidos.filter(p => p.estado === 'Pendiente confirmación');
  const tareasActivas = tareas.filter(t => t.estado !== 'Completada');
  const ingresoSemana = semanaIngresos.reduce((s,d)=>s+d.actual,0);
  const ingresoPrevia = semanaIngresos.reduce((s,d)=>s+d.previa,0);
  const deltaIngreso = Math.round(((ingresoSemana-ingresoPrevia)/ingresoPrevia)*100);

  const egresosSemana = transaccionesMock.filter(t=>t.tipo==='egreso').reduce((s,t)=>s+t.monto,0);
  const margen = Math.round(((ingresoSemana-egresosSemana)/ingresoSemana)*100);

  return (
    <div className="stagger space-y-8">
      {/* Hero */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">
            {hoy.toLocaleDateString('es-CO', { weekday:'long', day:'numeric', month:'long' })}
          </div>
          <h1 className="font-display text-5xl md:text-6xl text-[#0A1929] leading-[0.95]">
            Buenos días, <span className="italic text-[#0F3E5C]">aleta</span>.
          </h1>
          <p className="font-ui text-slate-600 mt-3 max-w-xl">
            {pendientes.length>0
              ? `Tenés ${pendientes.length} pedido${pendientes.length>1?'s':''} esperando confirmación y ${stockBajo.length} producto${stockBajo.length>1?'s':''} con stock bajo.`
              : 'Día tranquilo: no hay pedidos nuevos pendientes.'}
          </p>
        </div>
        <Button variant="primary" size="lg" onClick={()=>onNav('pedidos')}>
          <Plus size={16}/> Nuevo pedido
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Ingresos semana" value={money(ingresoSemana)} delta={deltaIngreso} icon={TrendingUp}/>
        <KPICard label="Margen neto" value={`${margen}%`} delta={3} icon={CircleDollarSign}/>
        <KPICard label="Pedidos activos" value={pedidos.filter(p=>p.estado!=='Enviado').length} delta={12} icon={ShoppingBag}/>
        <KPICard label="Tareas pendientes" value={tareasActivas.length} delta={-8} icon={CheckSquare}/>
      </div>

      {/* Grid central */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Chart semana */}
        <Card className="lg:col-span-2 p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-2">Ingresos semana</div>
              <div className="font-display text-3xl text-[#0A1929] tabular">{money(ingresoSemana)}</div>
            </div>
            <div className="flex items-center gap-3 text-xs font-ui">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#0A1929]"/> Esta semana</span>
              <span className="flex items-center gap-1.5 text-slate-500"><span className="w-2.5 h-2.5 rounded-full bg-slate-300"/> Semana previa</span>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={semanaIngresos} margin={{top:10,right:10,bottom:0,left:-10}}>
                <defs>
                  <linearGradient id="inkGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#0A1929" stopOpacity={0.25}/>
                    <stop offset="100%" stopColor="#0A1929" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#E2E2DC" strokeDasharray="2 4" vertical={false}/>
                <XAxis dataKey="dia" tick={{fill:'#64748B', fontFamily:'Instrument Sans', fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#64748B', fontFamily:'JetBrains Mono', fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${v/1000}k`}/>
                <Tooltip
                  contentStyle={{borderRadius:12, border:'1px solid #E2E2DC', fontFamily:'Instrument Sans', fontSize:12}}
                  formatter={(v)=>money(v)}
                />
                <Area type="monotone" dataKey="previa" stroke="#CBD5E1" strokeWidth={1.5} fill="none" strokeDasharray="4 4"/>
                <Area type="monotone" dataKey="actual" stroke="#0A1929" strokeWidth={2.5} fill="url(#inkGrad)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Alertas */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500">Alertas</div>
            <Chip tone="spark">{stockBajo.length + pendientes.length} activas</Chip>
          </div>
          <div className="space-y-3">
            {stockBajo.slice(0,3).map(p => (
              <div key={p.id} className="flex items-start gap-3 p-3 rounded-xl bg-[#FFF4EE] ring-1 ring-[#F6C2B0]">
                <AlertTriangle size={16} className="text-[#C24323] flex-shrink-0 mt-0.5"/>
                <div className="flex-1 min-w-0">
                  <div className="font-ui text-sm font-medium text-[#0A1929]">{p.nombre}</div>
                  <div className="font-ui text-xs text-slate-600">
                    Stock: <span className="font-mono text-[#C24323]">{p.cantidad}</span> / mín <span className="font-mono">{p.minimo}</span>
                  </div>
                </div>
              </div>
            ))}
            {pendientes.length>0 && (
              <button
                onClick={()=>onNav('pedidos')}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#EEF3F8] ring-1 ring-[#C5D5E3] hover:ring-[#2B6A8F] transition-colors text-left"
              >
                <Flame size={16} className="text-[#0F3E5C] flex-shrink-0 mt-0.5"/>
                <div className="flex-1">
                  <div className="font-ui text-sm font-medium text-[#0A1929]">{pendientes.length} pedido{pendientes.length>1?'s':''} sin confirmar</div>
                  <div className="font-ui text-xs text-slate-600">Responder al cliente hoy</div>
                </div>
                <ChevronRight size={15} className="text-[#0F3E5C]"/>
              </button>
            )}
            {tareasActivas.slice(0,1).map(t => (
              <div key={t.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 ring-1 ring-slate-200">
                <CheckSquare size={16} className="text-slate-700 flex-shrink-0 mt-0.5"/>
                <div className="flex-1 min-w-0">
                  <div className="font-ui text-sm font-medium text-[#0A1929] truncate">{t.desc}</div>
                  <div className="font-ui text-xs text-slate-600">Asignada a {t.resp}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Pedidos recientes */}
      <div>
        <SectionTitle
          eyebrow="Movimiento reciente"
          title="Últimos pedidos"
          action={<Button variant="secondary" size="sm" onClick={()=>onNav('pedidos')}>Ver todos <ChevronRight size={14}/></Button>}
        />
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--line)] bg-slate-50/50">
                  {['Pedido','Cliente','Productos','Total','Estado','Fecha'].map(h=>(
                    <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pedidos.slice(0,5).map(p=>{
                  const c = findCliente(p.clienteId);
                  const col = estadoColor(p.estado);
                  return (
                    <tr key={p.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 cursor-pointer transition-colors">
                      <td className="px-5 py-4 font-mono text-sm text-[#0A1929]">{p.id}</td>
                      <td className="px-5 py-4 font-ui text-sm text-[#0A1929]">{c.nombre}</td>
                      <td className="px-5 py-4 font-ui text-sm text-slate-600 tabular">
                        {p.items.reduce((s,it)=>s+it.qty,0)} unidades
                      </td>
                      <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">{money(totalPedido(p))}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`}/>
                          {p.estado}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-ui text-sm text-slate-500">{fechaCorta(p.fecha)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ============================================================
   PEDIDOS
   ============================================================ */
const ESTADOS_FLOW = ['Pendiente confirmación','En producción','Listo','Enviado'];

const PedidoModal = ({ pedido, onClose, onCambioEstado }) => {
  if (!pedido) return null;
  const cliente = findCliente(pedido.clienteId);
  const col = estadoColor(pedido.estado);
  const siguiente = ESTADOS_FLOW[ESTADOS_FLOW.indexOf(pedido.estado)+1];

  return (
    <div className="fixed inset-0 z-50 flex items-end lg:items-center justify-center bg-[#0A1929]/60 backdrop-blur-sm p-0 lg:p-8" onClick={onClose}>
      <div className="bg-white w-full lg:max-w-2xl rounded-t-3xl lg:rounded-3xl max-h-[92vh] overflow-y-auto fade-up" onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-[var(--line)] px-6 py-4 flex items-center justify-between z-10">
          <div>
            <div className="font-mono text-xs text-slate-500">{pedido.id}</div>
            <div className="font-display text-xl text-[#0A1929]">{cliente.nombre}</div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center">
            <X size={18}/>
          </button>
        </div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-ui rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`}/>
              {pedido.estado}
            </span>
            <span className="font-ui text-xs text-slate-500">creado el {fechaCorta(pedido.fecha)}</span>
          </div>

          {/* Notas del cliente (Feature clave #1) */}
          <div className="p-4 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)]">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare size={14} className="text-[#0F3E5C]"/>
              <span className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500">Notas del cliente</span>
            </div>
            <p className="font-display italic text-[#0A1929] leading-relaxed">"{cliente.notas}"</p>
          </div>

          {/* Items */}
          <div>
            <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Productos</div>
            <div className="space-y-2">
              {pedido.items.map((it,i)=>{
                const prod = findProducto(it.pid);
                return (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-[var(--line)] last:border-0">
                    <div>
                      <div className="font-ui text-sm text-[#0A1929]">{prod.nombre}</div>
                      <div className="font-mono text-xs text-slate-500 tabular">{money(prod.venta)} × {it.qty}</div>
                    </div>
                    <div className="font-mono text-sm text-[#0A1929] tabular">{money(prod.venta * it.qty)}</div>
                  </div>
                );
              })}
              <div className="flex items-center justify-between pt-3">
                <div className="font-ui text-sm text-slate-500">Total</div>
                <div className="font-display text-2xl text-[#0A1929] tabular">{money(totalPedido(pedido))}</div>
              </div>
            </div>
          </div>

          {pedido.nota && (
            <div className="p-4 rounded-xl bg-[#EEF3F8]">
              <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-[#0F3E5C] mb-1">Nota del pedido</div>
              <p className="font-ui text-sm text-[#0A1929]">{pedido.nota}</p>
            </div>
          )}

          {/* Acciones */}
          <div className="flex flex-wrap gap-2 pt-2">
            {siguiente && (
              <Button variant="primary" onClick={()=>{onCambioEstado(pedido.id, siguiente); onClose();}}>
                Avanzar a "{siguiente}" <ChevronRight size={15}/>
              </Button>
            )}
            <Button variant="secondary"><Edit3 size={14}/> Editar</Button>
            <Button variant="ghost"><MessageSquare size={14}/> WhatsApp al cliente</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PedidosView = ({ pedidos, onEstado }) => {
  const [filtro, setFiltro] = useState('Todos');
  const [seleccion, setSeleccion] = useState(null);
  const filtros = ['Todos', ...ESTADOS_FLOW];
  const visibles = filtro==='Todos' ? pedidos : pedidos.filter(p => p.estado===filtro);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 1"
        title="Pedidos"
        action={<Button variant="primary"><Plus size={15}/> Nuevo pedido</Button>}
      />

      <div className="flex flex-wrap gap-2">
        {filtros.map(f => {
          const count = f==='Todos' ? pedidos.length : pedidos.filter(p=>p.estado===f).length;
          const active = filtro===f;
          return (
            <button
              key={f}
              onClick={()=>setFiltro(f)}
              className={`px-4 py-2 rounded-full font-ui text-xs font-medium ring-1 ring-inset transition-all ${
                active ? 'bg-[#0A1929] text-white ring-[#0A1929]' : 'bg-white text-slate-600 ring-[var(--line)] hover:ring-[#2B6A8F]'
              }`}
            >
              {f} <span className="font-mono opacity-60 ml-1">{count}</span>
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--line)] bg-slate-50/50">
                {['Pedido','Cliente','Items','Total','Estado','Fecha',''].map(h=>(
                  <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibles.map(p=>{
                const c = findCliente(p.clienteId);
                const col = estadoColor(p.estado);
                return (
                  <tr key={p.id} onClick={()=>setSeleccion(p)} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 cursor-pointer transition-colors">
                    <td className="px-5 py-4 font-mono text-sm text-[#0A1929]">{p.id}</td>
                    <td className="px-5 py-4 font-ui text-sm text-[#0A1929]">{c.nombre}</td>
                    <td className="px-5 py-4 font-ui text-sm text-slate-600 tabular">{p.items.reduce((s,it)=>s+it.qty,0)}</td>
                    <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">{money(totalPedido(p))}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`}/>
                        {p.estado}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-ui text-sm text-slate-500">{fechaCorta(p.fecha)}</td>
                    <td className="px-5 py-4"><ChevronRight size={15} className="text-slate-400"/></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <PedidoModal pedido={seleccion} onClose={()=>setSeleccion(null)} onCambioEstado={onEstado}/>
    </div>
  );
};

/* ============================================================
   INVENTARIO
   ============================================================ */
const InventarioView = ({ productos }) => {
  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 2"
        title="Inventario"
        action={<Button variant="primary"><Plus size={15}/> Movimiento</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
        {productos.map(p => {
          const bajo = p.cantidad < p.minimo;
          const pct = Math.min(100, (p.cantidad / (p.minimo*2)) * 100);
          const margen = Math.round(((p.venta-p.costo)/p.venta)*100);
          return (
            <Card key={p.id} className={`p-5 ${bajo?'ring-[#F6C2B0]':''}`}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-display text-xl text-[#0A1929]">{p.nombre}</div>
                  <div className="font-mono text-xs text-slate-500 mt-0.5">{p.id}</div>
                </div>
                {bajo && <Chip tone="spark"><AlertTriangle size={11}/> Stock bajo</Chip>}
              </div>

              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-display text-4xl text-[#0A1929] tabular">{p.cantidad}</span>
                <span className="font-ui text-sm text-slate-500">unidades · mín {p.minimo}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${bajo?'bg-[#E85D3C]':'bg-[#0F3E5C]'}`}
                  style={{width: `${pct}%`}}
                />
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-[var(--line)]">
                <div>
                  <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Costo</div>
                  <div className="font-mono text-sm text-slate-700 tabular mt-0.5">{money(p.costo)}</div>
                </div>
                <div>
                  <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Venta</div>
                  <div className="font-mono text-sm text-[#0A1929] tabular mt-0.5">{money(p.venta)}</div>
                </div>
                <div>
                  <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Margen</div>
                  <div className="font-mono text-sm text-[#2E7D65] tabular mt-0.5">{margen}%</div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================
   TAREAS
   ============================================================ */
const ESTADOS_TAREA = ['Pendiente','En progreso','Completada'];

const TareaCard = ({ t }) => {
  const vencida = t.estado!=='Completada' && new Date(t.fecha) < hoy;
  return (
    <div className="p-4 bg-white rounded-xl ring-1 ring-[var(--line)] hover:ring-[#2B6A8F] transition-all cursor-pointer fade-up">
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="font-ui text-sm text-[#0A1929] leading-snug flex-1">{t.desc}</p>
        <MoreHorizontal size={14} className="text-slate-400 flex-shrink-0"/>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`px-2 py-0.5 text-[10px] font-ui font-medium uppercase tracking-wider rounded ring-1 ring-inset ${prioridadColor(t.prioridad)}`}>
          {t.prioridad}
        </span>
        <span className="font-ui text-[11px] text-slate-500">{t.resp}</span>
        <span className="flex-1"/>
        <span className={`font-mono text-[11px] tabular ${vencida?'text-[#C24323]':'text-slate-500'}`}>
          {fechaCorta(t.fecha)}
        </span>
      </div>
    </div>
  );
};

const TareasView = ({ tareas }) => (
  <div className="fade-up space-y-6">
    <SectionTitle
      eyebrow="Módulo 3"
      title="Tareas"
      action={<Button variant="primary"><Plus size={15}/> Nueva tarea</Button>}
    />

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {ESTADOS_TAREA.map(estado => {
        const lista = tareas.filter(t => t.estado===estado);
        return (
          <div key={estado}>
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                {estado==='Pendiente' && <Clock size={15} className="text-slate-500"/>}
                {estado==='En progreso' && <div className="w-3.5 h-3.5 rounded-full border-2 border-[#0F3E5C]"/>}
                {estado==='Completada' && <CheckCircle2 size={15} className="text-[#2E7D65]"/>}
                <span className="font-ui text-sm font-semibold text-[#0A1929]">{estado}</span>
                <span className="font-mono text-xs text-slate-500">{lista.length}</span>
              </div>
              <button className="text-slate-400 hover:text-[#0A1929]"><Plus size={16}/></button>
            </div>
            <div className="space-y-2 bg-slate-50/50 rounded-2xl p-2 min-h-[200px]">
              {lista.map(t => <TareaCard key={t.id} t={t}/>)}
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

/* ============================================================
   CLIENTES
   ============================================================ */
const ClientesView = ({ clientes, pedidos }) => {
  const [seleccion, setSeleccion] = useState(clientes[0]);
  const [notaDraft, setNotaDraft] = useState(seleccion.notas);

  useEffect(()=>{ setNotaDraft(seleccion.notas); }, [seleccion]);

  const pedidosCliente = pedidos.filter(p => p.clienteId === seleccion.id).slice(0,10);
  const totalComprado = pedidosCliente.reduce((s,p)=>s+totalPedido(p),0);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle eyebrow="Módulo 4" title="Clientes" action={<Button variant="primary"><Plus size={15}/> Nuevo cliente</Button>}/>

      <div className="grid grid-cols-1 lg:grid-cols-[320px,1fr] gap-4">
        <Card className="p-3 h-fit">
          <div className="space-y-1 max-h-[560px] overflow-y-auto scrollbar-thin">
            {clientes.map(c => (
              <button
                key={c.id}
                onClick={()=>setSeleccion(c)}
                className={`w-full text-left p-3 rounded-xl transition-colors ${
                  seleccion.id===c.id ? 'bg-[#0A1929] text-white' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-sm ${
                    seleccion.id===c.id ? 'bg-white/10 text-white' : 'bg-[#EEF3F8] text-[#0F3E5C]'
                  }`}>
                    {c.nombre.split(' ').map(w=>w[0]).slice(0,2).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-ui text-sm font-medium truncate">{c.nombre}</div>
                    <div className={`font-mono text-[11px] truncate ${seleccion.id===c.id?'text-white/60':'text-slate-500'}`}>
                      {c.tel}
                    </div>
                  </div>
                  {!c.activo && <span className={`w-2 h-2 rounded-full ${seleccion.id===c.id?'bg-white/40':'bg-slate-300'}`}/>}
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Cliente</div>
              <div className="font-display text-4xl text-[#0A1929]">{seleccion.nombre}</div>
              <div className="flex items-center gap-3 mt-3">
                <Chip tone={seleccion.activo?'mint':'slate'}>{seleccion.activo?'Activo':'Inactivo'}</Chip>
                <span className="font-ui text-xs text-slate-500">cliente desde {fechaCorta(seleccion.desde)}</span>
              </div>
            </div>
            <Button variant="secondary" size="sm"><MessageSquare size={13}/> WhatsApp</Button>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6 pb-6 border-b border-[var(--line)]">
            <div>
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Pedidos</div>
              <div className="font-display text-2xl text-[#0A1929] tabular mt-1">{pedidosCliente.length}</div>
            </div>
            <div>
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Total comprado</div>
              <div className="font-display text-2xl text-[#0A1929] tabular mt-1">{money(totalComprado)}</div>
            </div>
            <div>
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Ticket promedio</div>
              <div className="font-display text-2xl text-[#0A1929] tabular mt-1">
                {money(pedidosCliente.length?totalComprado/pedidosCliente.length:0)}
              </div>
            </div>
          </div>

          {/* FEATURE CLAVE #1 — Notas libres */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500">
                Notas del cliente · libres, sin estructura
              </label>
              <button className="font-ui text-xs text-[#0F3E5C] hover:text-[#0A1929]">Guardar</button>
            </div>
            <textarea
              value={notaDraft}
              onChange={e=>setNotaDraft(e.target.value)}
              rows={4}
              placeholder="Ej: le encanta viajar, prefiere pagos los fines de mes…"
              className="w-full p-4 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:outline-none font-display italic text-[#0A1929] text-[15px] leading-relaxed resize-none"
            />
            <p className="font-ui text-[11px] text-slate-500 mt-1.5">
              Estas notas aparecen automáticamente al crear un pedido para este cliente.
            </p>
          </div>

          <div>
            <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Historial · últimos 10</div>
            <div className="space-y-2">
              {pedidosCliente.length===0 && <p className="font-ui text-sm text-slate-500">Sin pedidos aún.</p>}
              {pedidosCliente.map(p => {
                const col = estadoColor(p.estado);
                return (
                  <div key={p.id} className="flex items-center gap-4 py-2.5 border-b border-[var(--line)] last:border-0">
                    <div className="font-mono text-sm text-[#0A1929]">{p.id}</div>
                    <div className="flex-1 font-ui text-sm text-slate-600">
                      {p.items.reduce((s,it)=>s+it.qty,0)} items
                    </div>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-ui rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
                      {p.estado}
                    </span>
                    <div className="font-mono text-sm text-[#0A1929] tabular w-24 text-right">{money(totalPedido(p))}</div>
                    <div className="font-ui text-xs text-slate-500 w-16 text-right">{fechaCorta(p.fecha)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

/* ============================================================
   PROVEEDORES
   ============================================================ */
const ProveedoresView = () => (
  <div className="fade-up space-y-6">
    <SectionTitle eyebrow="Módulo 5" title="Proveedores" action={<Button variant="primary"><Plus size={15}/> Nuevo proveedor</Button>}/>
    <Card className="overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-[var(--line)] bg-slate-50/50">
            {['Proveedor','Contacto','Productos','Precio','Lead time','Última compra'].map(h=>(
              <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {proveedoresMock.map(v=>(
            <tr key={v.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 transition-colors">
              <td className="px-5 py-4 font-display text-lg text-[#0A1929]">{v.nombre}</td>
              <td className="px-5 py-4 font-ui text-sm text-slate-600">{v.contacto}</td>
              <td className="px-5 py-4 font-ui text-sm text-slate-600">{v.productos}</td>
              <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">{v.precio}</td>
              <td className="px-5 py-4 font-mono text-sm text-slate-600 tabular">{v.leadDias} días</td>
              <td className="px-5 py-4 font-ui text-sm text-slate-500">{fechaCorta(v.ultima)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

/* ============================================================
   FINANZAS + REPORTE SEMANAL
   ============================================================ */
const FinanzasView = ({ productos, pedidos }) => {
  const ingresos = transaccionesMock.filter(t=>t.tipo==='ingreso').reduce((s,t)=>s+t.monto,0);
  const egresos  = transaccionesMock.filter(t=>t.tipo==='egreso').reduce((s,t)=>s+t.monto,0);
  const margen   = ingresos-egresos;
  const pctMargen= Math.round((margen/ingresos)*100);

  // Top productos por unidades vendidas (desde pedidos)
  const ventas = {};
  pedidos.forEach(p => p.items.forEach(it => {
    const prod = findProducto(it.pid);
    if (!ventas[prod.id]) ventas[prod.id] = { nombre: prod.nombre, unidades:0, ingreso:0, costo:0 };
    ventas[prod.id].unidades += it.qty;
    ventas[prod.id].ingreso  += prod.venta * it.qty;
    ventas[prod.id].costo    += prod.costo * it.qty;
  }));
  const top = Object.values(ventas).sort((a,b)=>b.unidades-a.unidades).slice(0,5);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 6 · Reporte visual semanal"
        title="Finanzas"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm"><Download size={13}/> PDF</Button>
            <Button variant="primary" size="sm"><Plus size={15}/> Transacción</Button>
          </div>
        }
      />

      {/* Resumen en bloque editorial */}
      <Card className="p-8 lg:p-10 relative overflow-hidden grid-bg">
        <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div>
            <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Ingresos</div>
            <div className="font-display text-5xl text-[#0A1929] tabular">{money(ingresos)}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <ArrowUpRight size={14} className="text-[#2E7D65]"/>
              <span className="font-mono text-xs text-[#2E7D65]">+18%</span>
            </div>
          </div>
          <div className="lg:border-l lg:border-[var(--line)] lg:pl-8">
            <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Egresos</div>
            <div className="font-display text-5xl text-[#0A1929] tabular">{money(egresos)}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <ArrowUpRight size={14} className="text-[#C24323]"/>
              <span className="font-mono text-xs text-[#C24323]">+5%</span>
            </div>
          </div>
          <div className="lg:border-l lg:border-[var(--line)] lg:pl-8">
            <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Margen neto</div>
            <div className="font-display text-5xl text-[#0F3E5C] tabular">{pctMargen}%</div>
            <div className="font-mono text-xs text-slate-500 mt-2">{money(margen)} utilidad</div>
          </div>
        </div>
      </Card>

      {/* FEATURE CLAVE #3 — Reporte visual */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-6">
          <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Comparativa</div>
          <h3 className="font-display text-2xl text-[#0A1929] mb-5">Ingresos · semana vs previa</h3>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={semanaIngresos} margin={{top:10,right:0,bottom:0,left:-10}}>
                <CartesianGrid stroke="#E2E2DC" strokeDasharray="2 4" vertical={false}/>
                <XAxis dataKey="dia" tick={{fill:'#64748B', fontFamily:'Instrument Sans', fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#64748B', fontFamily:'JetBrains Mono', fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`${v/1000}k`}/>
                <Tooltip contentStyle={{borderRadius:12, border:'1px solid #E2E2DC', fontFamily:'Instrument Sans', fontSize:12}} formatter={v=>money(v)}/>
                <Bar dataKey="previa" fill="#CBD5E1" radius={[4,4,0,0]}/>
                <Bar dataKey="actual" fill="#0A1929" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Ranking</div>
          <h3 className="font-display text-2xl text-[#0A1929] mb-5">Top 5 productos</h3>
          <div className="space-y-4">
            {top.map((t,i)=>{
              const maxU = top[0].unidades;
              const margenP = Math.round(((t.ingreso-t.costo)/t.ingreso)*100);
              return (
                <div key={i}>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-xs text-slate-400 tabular">0{i+1}</span>
                      <span className="font-ui text-sm text-[#0A1929]">{t.nombre}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-xs text-slate-500 tabular">margen {margenP}%</span>
                      <span className="font-mono text-sm text-[#0A1929] tabular">{t.unidades}u</span>
                    </div>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0A1929] to-[#2B6A8F]"
                      style={{width: `${(t.unidades/maxU)*100}%`}}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Resumen editorial en prosa */}
      <Card className="p-8 bg-[#0A1929] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#2B6A8F] opacity-20 blur-3xl -translate-y-1/2 translate-x-1/3"/>
        <div className="relative">
          <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#5A8CAE] mb-3">Resumen · en texto</div>
          <p className="font-display text-2xl lg:text-3xl leading-snug max-w-3xl">
            Esta semana facturaron <span className="italic text-white">{money(ingresos)}</span> con margen neto de <span className="italic text-white">{pctMargen}%</span>. El top fue <span className="italic">{top[0]?.nombre}</span> con {top[0]?.unidades} unidades. Egresos bajo control en logística y producción.
          </p>
          <div className="flex flex-wrap gap-2 mt-6">
            <Button variant="secondary" size="sm" className="!bg-white/10 !text-white !ring-white/20 hover:!bg-white/20"><Download size={13}/> Descargar reporte</Button>
            <Button variant="ghost" size="sm" className="!text-white/70 hover:!text-white hover:!bg-white/5"><FileText size={13}/> Ver transacciones</Button>
          </div>
        </div>
      </Card>

      {/* Transacciones */}
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between">
          <h3 className="font-display text-xl text-[#0A1929]">Transacciones recientes</h3>
          <Button variant="ghost" size="sm"><Filter size={13}/> Filtrar</Button>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--line)] bg-slate-50/50">
              {['Fecha','Tipo','Categoría','Descripción','Monto'].map(h=>(
                <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-6 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transaccionesMock.map(t=>(
              <tr key={t.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50">
                <td className="px-6 py-3.5 font-ui text-sm text-slate-600">{fechaCorta(t.fecha)}</td>
                <td className="px-6 py-3.5">
                  <Chip tone={t.tipo==='ingreso'?'mint':'spark'}>{t.tipo}</Chip>
                </td>
                <td className="px-6 py-3.5 font-ui text-sm text-slate-700">{t.cat}</td>
                <td className="px-6 py-3.5 font-ui text-sm text-[#0A1929]">{t.desc}</td>
                <td className={`px-6 py-3.5 font-mono text-sm tabular ${t.tipo==='ingreso'?'text-[#2E7D65]':'text-[#C24323]'}`}>
                  {t.tipo==='ingreso'?'+':'−'} {money(t.monto)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

/* ============================================================
   APP SHELL
   ============================================================ */
export default function App() {
  const [view, setView] = useState('dashboard');
  const [open, setOpen] = useState(false);
  const [pedidos, setPedidos] = useState(pedidosMock);

  const pendientes = pedidos.filter(p=>p.estado==='Pendiente confirmación').length;
  const stockBajo = productosMock.filter(p=>p.cantidad<p.minimo).length;
  const alertasTotal = pendientes + stockBajo;

  const cambiarEstado = (id, nuevo) => {
    setPedidos(prev => prev.map(p => p.id===id ? {...p, estado:nuevo} : p));
  };

  return (
    <div className="min-h-screen bg-[var(--cream)] font-ui text-[#0A1929]">
      <GlobalStyles/>
      <div className="lg:flex">
        <Sidebar
          current={view}
          onNav={(v)=>{setView(v); setOpen(false);}}
          alertasCount={pendientes}
          open={open}
          onClose={()=>setOpen(false)}
        />
        <main className="flex-1 min-w-0">
          <TopBar onMenu={()=>setOpen(true)} alertas={alertasTotal}/>
          <div className="px-5 lg:px-10 py-8 max-w-[1400px]">
            {view==='dashboard'   && <DashboardView pedidos={pedidos} productos={productosMock} tareas={tareasMock} onNav={setView}/>}
            {view==='pedidos'     && <PedidosView pedidos={pedidos} onEstado={cambiarEstado}/>}
            {view==='inventario'  && <InventarioView productos={productosMock}/>}
            {view==='tareas'      && <TareasView tareas={tareasMock}/>}
            {view==='clientes'    && <ClientesView clientes={clientesMock} pedidos={pedidos}/>}
            {view==='proveedores' && <ProveedoresView/>}
            {view==='finanzas'    && <FinanzasView productos={productosMock} pedidos={pedidos}/>}
          </div>
        </main>
      </div>
    </div>
  );
}
