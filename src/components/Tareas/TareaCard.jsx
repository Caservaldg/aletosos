import { MoreHorizontal } from 'lucide-react';
import { fechaCorta, prioridadColor } from '../../lib/utils';

export default function TareaCard({ t, onClick }) {
  const hoy = new Date();
  const vencida = t.estado !== 'Completada' && t.fecha_limite && new Date(t.fecha_limite) < hoy;
  return (
    <div
      onClick={onClick}
      className="p-4 bg-white rounded-xl ring-1 ring-[var(--line)] hover:ring-[#2B6A8F] transition-all cursor-pointer fade-up"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="font-ui text-sm text-[#0A1929] leading-snug flex-1">{t.descripcion}</p>
        <MoreHorizontal size={14} className="text-slate-400 flex-shrink-0" />
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`px-2 py-0.5 text-[10px] font-ui font-medium uppercase tracking-wider rounded ring-1 ring-inset ${prioridadColor(t.prioridad)}`}>
          {t.prioridad}
        </span>
        <span className="font-ui text-[11px] text-slate-500 truncate">
          {t.responsable_socio?.nombre || 'sin asignar'}
        </span>
        <span className="flex-1" />
        <span className={`font-mono text-[11px] tabular ${vencida ? 'text-[#C24323]' : 'text-slate-500'}`}>
          {t.fecha_limite ? fechaCorta(t.fecha_limite) : '—'}
        </span>
      </div>
    </div>
  );
}
