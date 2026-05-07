import {
  Plus, Download, Filter, FileText, ArrowUpRight, CircleDollarSign,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid,
} from 'recharts';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import { money, fechaCorta } from '../../lib/utils';

export default function FinanzasView({ resumen, topProductos = [], transacciones = [], semana = [] }) {
  const ingresos = Number(resumen?.ingresos || 0);
  const egresos = Number(resumen?.egresos || 0);
  const margen = ingresos - egresos;
  const pctMargen = ingresos ? Math.round((margen / ingresos) * 100) : 0;

  const sinDatos = ingresos === 0 && egresos === 0 && transacciones.length === 0;

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 6 · Reporte visual semanal"
        title="Finanzas"
        action={
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled title="Próximamente"><Download size={13} /> PDF</Button>
            <Button variant="primary" size="sm" disabled title="Próximamente"><Plus size={15} /> Transacción</Button>
          </div>
        }
      />

      {sinDatos ? (
        <Card>
          <EmptyState
            icon={CircleDollarSign}
            title="Aún no hay finanzas que mostrar."
            hint="Cuando registres ingresos y egresos vas a ver el pulso financiero acá."
          />
        </Card>
      ) : (
        <>
          {/* Resumen editorial */}
          <Card className="p-8 lg:p-10 relative overflow-hidden grid-bg">
            <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div>
                <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Ingresos</div>
                <div className="font-display text-5xl text-[#0A1929] tabular">{money(ingresos)}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <ArrowUpRight size={14} className="text-[#2E7D65]" />
                  <span className="font-mono text-xs text-[#2E7D65]">últimos 7 días</span>
                </div>
              </div>
              <div className="lg:border-l lg:border-[var(--line)] lg:pl-8">
                <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Egresos</div>
                <div className="font-display text-5xl text-[#0A1929] tabular">{money(egresos)}</div>
                <div className="flex items-center gap-1.5 mt-2">
                  <ArrowUpRight size={14} className="text-[#C24323]" />
                  <span className="font-mono text-xs text-[#C24323]">últimos 7 días</span>
                </div>
              </div>
              <div className="lg:border-l lg:border-[var(--line)] lg:pl-8">
                <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-slate-500 mb-3">Margen neto</div>
                <div className="font-display text-5xl text-[#0F3E5C] tabular">{pctMargen}%</div>
                <div className="font-mono text-xs text-slate-500 mt-2">{money(margen)} utilidad</div>
              </div>
            </div>
          </Card>

          {/* Reporte visual */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-6">
              <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Comparativa</div>
              <h3 className="font-display text-2xl text-[#0A1929] mb-5">Ingresos · semana vs previa</h3>
              <div className="h-[240px]">
                {semana.some((d) => d.actual || d.previa) ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={semana} margin={{ top: 10, right: 0, bottom: 0, left: -10 }}>
                      <CartesianGrid stroke="#E2E2DC" strokeDasharray="2 4" vertical={false} />
                      <XAxis dataKey="dia" tick={{ fill: '#64748B', fontFamily: 'Instrument Sans', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#64748B', fontFamily: 'JetBrains Mono', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E2E2DC', fontFamily: 'Instrument Sans', fontSize: 12 }} formatter={(v) => money(v)} />
                      <Bar dataKey="previa" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="actual" fill="#0A1929" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center font-display italic text-slate-400">Sin datos esta semana</div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="font-ui text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-1">Ranking</div>
              <h3 className="font-display text-2xl text-[#0A1929] mb-5">Top 5 productos</h3>
              <div className="space-y-4">
                {topProductos.length === 0 && (
                  <p className="font-display italic text-slate-400 text-sm">Sin ventas registradas aún.</p>
                )}
                {topProductos.map((t, i) => {
                  const maxU = Number(topProductos[0]?.unidades || 1);
                  const margenP = t.margen_pct ?? 0;
                  return (
                    <div key={t.id || i}>
                      <div className="flex items-baseline justify-between mb-1.5">
                        <div className="flex items-center gap-3">
                          <span className="font-display text-xs text-slate-400 tabular">0{i + 1}</span>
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
                          style={{ width: `${(Number(t.unidades) / maxU) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Resumen en prosa — feature editorial */}
          <Card className="p-8 lg:p-10 bg-[#0A1929] text-white relative overflow-hidden ring-0">
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#2B6A8F] opacity-25 blur-3xl -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-60 h-60 rounded-full bg-[#0F3E5C] opacity-30 blur-3xl translate-y-1/2 -translate-x-1/4" />
            <div className="absolute inset-0 noise-light opacity-30 pointer-events-none" />
            <div className="relative">
              <div className="font-ui text-[11px] uppercase tracking-[0.2em] text-[#5A8CAE] mb-3">Resumen · en texto</div>
              <p className="font-display text-2xl lg:text-3xl leading-snug max-w-3xl">
                Esta semana facturaron{' '}
                <span className="italic text-white">{money(ingresos)}</span> con margen neto de{' '}
                <span className="italic text-white">{pctMargen}%</span>.
                {topProductos[0] && (
                  <>
                    {' '}El top fue{' '}
                    <span className="italic">{topProductos[0].nombre}</span> con {topProductos[0].unidades} unidades.
                  </>
                )}
                {' '}Egresos por {money(egresos)}.
              </p>
              <div className="flex flex-wrap gap-2 mt-6">
                <Button variant="secondary" size="sm" className="!bg-white/10 !text-white !ring-white/20 hover:!bg-white/20" disabled>
                  <Download size={13} /> Descargar reporte
                </Button>
                <Button variant="ghost" size="sm" className="!text-white/70 hover:!text-white hover:!bg-white/5" disabled>
                  <FileText size={13} /> Ver transacciones
                </Button>
              </div>
            </div>
          </Card>

          {/* Transacciones */}
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--line)] flex items-center justify-between">
              <h3 className="font-display text-xl text-[#0A1929]">Transacciones recientes</h3>
              <Button variant="ghost" size="sm" disabled><Filter size={13} /> Filtrar</Button>
            </div>
            {transacciones.length === 0 ? (
              <EmptyState
                title="Sin transacciones registradas."
                hint="Cuando cargues la primera, vas a verla acá con el detalle completo."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[var(--line)] bg-slate-50/50">
                      {['Fecha', 'Tipo', 'Categoría', 'Descripción', 'Monto'].map((h) => (
                        <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-6 py-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {transacciones.map((t) => (
                      <tr key={t.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50">
                        <td className="px-6 py-3.5 font-ui text-sm text-slate-600">{fechaCorta(t.fecha)}</td>
                        <td className="px-6 py-3.5">
                          <Chip tone={t.tipo === 'ingreso' ? 'mint' : 'spark'}>{t.tipo}</Chip>
                        </td>
                        <td className="px-6 py-3.5 font-ui text-sm text-slate-700">{t.categoria}</td>
                        <td className="px-6 py-3.5 font-ui text-sm text-[#0A1929]">{t.descripcion || '—'}</td>
                        <td className={`px-6 py-3.5 font-mono text-sm tabular ${t.tipo === 'ingreso' ? 'text-[#2E7D65]' : 'text-[#C24323]'}`}>
                          {t.tipo === 'ingreso' ? '+' : '−'} {money(t.monto)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
