import { useMemo } from 'react';
import {
  TrendingUp, ShoppingBag, CheckSquare, CircleDollarSign,
  AlertTriangle, ChevronRight, Flame, Plus,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
} from 'recharts';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import KPICard from './KPICard';
import { money, fechaCorta, totalPedido, cantidadItems, estadoColor } from '../../lib/utils';

export default function DashboardView({
  pedidos = [],
  productos = [],
  tareas = [],
  semana = [],
  resumen,
  socio,
  onNav,
  onNuevoPedido,
}) {
  const stockBajo = useMemo(
    () => productos.filter((p) => p.cantidad < p.minimo),
    [productos]
  );
  const pendientes = pedidos.filter((p) => p.estado === 'Pendiente confirmación');
  const tareasActivas = tareas.filter((t) => t.estado !== 'Completada');

  const ingresoSemana = semana.reduce((s, d) => s + d.actual, 0);
  const ingresoPrevia = semana.reduce((s, d) => s + d.previa, 0);
  const deltaIngreso = ingresoPrevia
    ? Math.round(((ingresoSemana - ingresoPrevia) / ingresoPrevia) * 100)
    : 0;

  const ingresos = Number(resumen?.ingresos || 0);
  const egresos = Number(resumen?.egresos || 0);
  const margen = ingresos ? Math.round(((ingresos - egresos) / ingresos) * 100) : 0;

  const hoy = new Date();
  const hora = hoy.getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
  const primerNombre = (socio?.nombre || 'aleta').split(' ')[0].toLowerCase();

  return (
    <div className="stagger space-y-8">
      {/* Hero editorial */}
      <div className="relative">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">
              {hoy.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
            <h1 className="font-display text-5xl md:text-6xl text-[#0A1929] leading-[0.95]">
              {saludo}, <span className="italic text-[#0F3E5C]">{primerNombre}</span>.
            </h1>
            <p className="font-ui text-slate-600 mt-3 max-w-xl">
              {pendientes.length > 0 || stockBajo.length > 0
                ? `Tenés ${pendientes.length} pedido${pendientes.length === 1 ? '' : 's'} esperando confirmación y ${stockBajo.length} producto${stockBajo.length === 1 ? '' : 's'} con stock bajo.`
                : 'Día tranquilo: no hay pedidos nuevos pendientes ni alertas de stock.'}
            </p>
          </div>
          <Button variant="primary" size="lg" onClick={onNuevoPedido}>
            <Plus size={16} /> Nuevo pedido
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          label="Ingresos semana"
          value={money(ingresoSemana)}
          delta={deltaIngreso}
          icon={TrendingUp}
        />
        <KPICard label="Margen neto" value={`${margen}%`} delta={0} hideDelta icon={CircleDollarSign} tone="sea" />
        <KPICard
          label="Pedidos activos"
          value={pedidos.filter((p) => p.estado !== 'Enviado' && p.estado !== 'Cancelado').length}
          hideDelta
          icon={ShoppingBag}
          tone="sea"
        />
        <KPICard label="Tareas pendientes" value={tareasActivas.length} hideDelta icon={CheckSquare} tone="sea" />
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
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#0A1929]" /> Esta semana
              </span>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Semana previa
              </span>
            </div>
          </div>
          <div className="h-[260px]">
            {semana.some((d) => d.actual || d.previa) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={semana} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="inkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%"   stopColor="#0A1929" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#0A1929" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E2E2DC" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="dia" tick={{ fill: '#64748B', fontFamily: 'Instrument Sans', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748B', fontFamily: 'JetBrains Mono', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #E2E2DC', fontFamily: 'Instrument Sans', fontSize: 12 }}
                    formatter={(v) => money(v)}
                  />
                  <Area type="monotone" dataKey="previa" stroke="#CBD5E1" strokeWidth={1.5} fill="none" strokeDasharray="4 4" />
                  <Area type="monotone" dataKey="actual" stroke="#0A1929" strokeWidth={2.5} fill="url(#inkGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-center">
                <div>
                  <div className="font-display italic text-xl text-[#0A1929]">Sin movimiento esta semana</div>
                  <p className="font-ui text-sm text-slate-500 mt-1">Cargá tu primera transacción en Finanzas.</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Alertas */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500">Alertas</div>
            <Chip tone="spark">{stockBajo.length + pendientes.length} activas</Chip>
          </div>
          <div className="space-y-3">
            {stockBajo.slice(0, 3).map((p) => (
              <div key={p.id} className="flex items-start gap-3 p-3 rounded-xl bg-[#FFF4EE] ring-1 ring-[#F6C2B0]">
                <AlertTriangle size={16} className="text-[#C24323] flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-ui text-sm font-medium text-[#0A1929]">{p.nombre}</div>
                  <div className="font-ui text-xs text-slate-600">
                    Stock: <span className="font-mono text-[#C24323]">{p.cantidad}</span> / mín{' '}
                    <span className="font-mono">{p.minimo}</span>
                  </div>
                </div>
              </div>
            ))}
            {pendientes.length > 0 && (
              <button
                onClick={() => onNav('pedidos')}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#EEF3F8] ring-1 ring-[#C5D5E3] hover:ring-[#2B6A8F] transition-colors text-left"
              >
                <Flame size={16} className="text-[#0F3E5C] flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-ui text-sm font-medium text-[#0A1929]">
                    {pendientes.length} pedido{pendientes.length > 1 ? 's' : ''} sin confirmar
                  </div>
                  <div className="font-ui text-xs text-slate-600">Responder al cliente hoy</div>
                </div>
                <ChevronRight size={15} className="text-[#0F3E5C]" />
              </button>
            )}
            {tareasActivas.slice(0, 1).map((t) => (
              <div key={t.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 ring-1 ring-slate-200">
                <CheckSquare size={16} className="text-slate-700 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="font-ui text-sm font-medium text-[#0A1929] truncate">{t.descripcion}</div>
                  <div className="font-ui text-xs text-slate-600">
                    {t.responsable_socio?.nombre ? `Asignada a ${t.responsable_socio.nombre}` : 'Sin asignar'}
                  </div>
                </div>
              </div>
            ))}
            {stockBajo.length === 0 && pendientes.length === 0 && tareasActivas.length === 0 && (
              <p className="font-display italic text-[#0A1929] text-sm py-3">
                Todo en calma. Aprovechá para imaginar.
              </p>
            )}
          </div>
        </Card>
      </div>

      {/* Pedidos recientes */}
      <div>
        <SectionTitle
          eyebrow="Movimiento reciente"
          title="Últimos pedidos"
          action={
            <Button variant="secondary" size="sm" onClick={() => onNav('pedidos')}>
              Ver todos <ChevronRight size={14} />
            </Button>
          }
        />
        <Card className="overflow-hidden">
          {pedidos.length === 0 ? (
            <EmptyState
              icon={ShoppingBag}
              title="Aún no hay pedidos."
              hint="Cuando entre el primero, va a aparecer aquí con todos sus detalles."
              action={
                <Button variant="primary" onClick={onNuevoPedido}>
                  <Plus size={15} /> Crear primer pedido
                </Button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-slate-50/50">
                    {['Pedido', 'Cliente', 'Productos', 'Total', 'Estado', 'Fecha'].map((h) => (
                      <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pedidos.slice(0, 5).map((p) => {
                    const col = estadoColor(p.estado);
                    return (
                      <tr key={p.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 cursor-pointer transition-colors">
                        <td className="px-5 py-4 font-mono text-sm text-[#0A1929]">{p.codigo}</td>
                        <td className="px-5 py-4 font-ui text-sm text-[#0A1929]">{p.cliente?.nombre || '—'}</td>
                        <td className="px-5 py-4 font-ui text-sm text-slate-600 tabular">
                          {cantidadItems(p)} unidades
                        </td>
                        <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">
                          {money(totalPedido(p))}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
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
          )}
        </Card>
      </div>
    </div>
  );
}
