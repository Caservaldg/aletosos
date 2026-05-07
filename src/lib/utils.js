/* ============================================================
   Helpers compartidos · formato y mapeo
   ============================================================ */

export const money = (n) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

export const fechaCorta = (iso) => {
  if (!iso) return '—';
  const d = typeof iso === 'string' ? new Date(iso.slice(0, 10) + 'T00:00:00') : new Date(iso);
  return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });
};

export const fechaLarga = (iso) => {
  if (!iso) return '—';
  const d = typeof iso === 'string' ? new Date(iso) : iso;
  return d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
};

/* Calcula el total de un pedido a partir de sus items (cada item trae precio_unitario). */
export const totalPedido = (p) => {
  if (!p?.items?.length) return Number(p?.total) || 0;
  return p.items.reduce((s, it) => s + Number(it.precio_unitario) * Number(it.cantidad), 0);
};

export const cantidadItems = (p) =>
  (p?.items || []).reduce((s, it) => s + Number(it.cantidad || 0), 0);

/* ---------- Estados ---------- */
export const ESTADOS_FLOW = ['Pendiente confirmación', 'En producción', 'Listo', 'Enviado'];
export const ESTADOS_TAREA = ['Pendiente', 'En progreso', 'Completada'];
export const PRIORIDADES = ['baja', 'media', 'alta'];

export const estadoColor = (e) =>
  ({
    'Pendiente confirmación': { bg: 'bg-[#FFF4EE]', tx: 'text-[#C24323]', dot: 'bg-[#E85D3C]', ring: 'ring-[#F6C2B0]' },
    'En producción':          { bg: 'bg-[#EEF3F8]', tx: 'text-[#0F3E5C]', dot: 'bg-[#2B6A8F]', ring: 'ring-[#C5D5E3]' },
    'Listo':                  { bg: 'bg-[#EEF5F1]', tx: 'text-[#2E7D65]', dot: 'bg-[#2E7D65]', ring: 'ring-[#BFD9CB]' },
    'Enviado':                { bg: 'bg-[#F1F5F9]', tx: 'text-slate-600', dot: 'bg-slate-400', ring: 'ring-slate-200' },
    'Cancelado':              { bg: 'bg-slate-100', tx: 'text-slate-500', dot: 'bg-slate-400', ring: 'ring-slate-200' },
  }[e] || { bg: 'bg-slate-100', tx: 'text-slate-600', dot: 'bg-slate-400', ring: 'ring-slate-200' });

export const prioridadColor = (p) =>
  ({
    alta:  'text-[#C24323] bg-[#FFF4EE] ring-[#F6C2B0]',
    media: 'text-[#0F3E5C] bg-[#EEF3F8] ring-[#C5D5E3]',
    baja:  'text-slate-500  bg-slate-100  ring-slate-200',
  }[p] || 'text-slate-500 bg-slate-100 ring-slate-200');

/* Iniciales para avatar */
export const iniciales = (nombre = '') =>
  nombre
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/* Días de la semana ES, lun→dom */
export const DIAS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

/* Agrupa transacciones en una serie semanal de ingresos por día (lun→dom) */
export const serieSemanal = (transacciones, fecha = new Date()) => {
  const base = new Date(fecha);
  const lun = new Date(base);
  const day = (lun.getDay() + 6) % 7; // lunes=0
  lun.setDate(lun.getDate() - day);
  lun.setHours(0, 0, 0, 0);

  const semanaPrevia = new Date(lun);
  semanaPrevia.setDate(semanaPrevia.getDate() - 7);

  const por = (start) => {
    const acc = Array(7).fill(0);
    transacciones.forEach((t) => {
      if (t.tipo !== 'ingreso') return;
      const d = new Date(t.fecha + 'T00:00:00');
      const diff = Math.floor((d - start) / 86400000);
      if (diff >= 0 && diff < 7) acc[diff] += Number(t.monto);
    });
    return acc;
  };

  const a = por(lun);
  const p = por(semanaPrevia);
  return DIAS_ES.map((d, i) => ({ dia: d, actual: a[i], previa: p[i] }));
};
