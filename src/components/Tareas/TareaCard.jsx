import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal, ArrowRight, Clock, CheckCircle2, Circle } from 'lucide-react';
import { fechaCorta, prioridadColor, ESTADOS_TAREA } from '../../lib/utils';

const ICON_ESTADO = {
  'Pendiente':   Clock,
  'En progreso': Circle,
  'Completada':  CheckCircle2,
};

const COLOR_ESTADO = {
  'Pendiente':   'text-slate-500',
  'En progreso': 'text-[#0F3E5C]',
  'Completada':  'text-[#2E7D65]',
};

export default function TareaCard({ t, onCambiarEstado }) {
  const hoy = new Date();
  const vencida = t.estado !== 'Completada' && t.fecha_limite && new Date(t.fecha_limite) < hoy;
  const [menuOpen, setMenuOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (!ref.current?.contains(e.target)) setMenuOpen(false);
    };
    if (menuOpen) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const idxActual = ESTADOS_TAREA.indexOf(t.estado);
  const siguiente = ESTADOS_TAREA[idxActual + 1];

  const cambiar = (estado) => {
    setMenuOpen(false);
    if (estado !== t.estado) onCambiarEstado?.(t.id, estado);
  };

  const Icon = ICON_ESTADO[t.estado] || Clock;

  return (
    <div className="p-4 bg-white rounded-xl ring-1 ring-[var(--line)] hover:ring-[#2B6A8F] transition-all fade-up relative">
      <div className="flex items-start justify-between gap-2 mb-3">
        <p className="font-ui text-sm text-[#0A1929] leading-snug flex-1">{t.descripcion}</p>
        <div ref={ref} className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="text-slate-400 hover:text-[#0A1929] p-1 -m-1 rounded"
            title="Cambiar estado"
          >
            <MoreHorizontal size={14} />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-44 z-20 bg-white rounded-xl ring-1 ring-[var(--line)] shadow-lg shadow-[#0A1929]/10 overflow-hidden fade-up">
              <div className="px-3 py-2 font-ui text-[10px] uppercase tracking-wider text-slate-400 border-b border-[var(--line)]">
                Mover a
              </div>
              {ESTADOS_TAREA.map((estado) => {
                const Ic = ICON_ESTADO[estado];
                const activo = estado === t.estado;
                return (
                  <button
                    key={estado}
                    onClick={() => cambiar(estado)}
                    disabled={activo}
                    className={`w-full text-left px-3 py-2 font-ui text-sm flex items-center gap-2 hover:bg-[#FAFAF7] transition-colors ${activo ? 'opacity-50 cursor-default' : ''}`}
                  >
                    <Ic size={13} className={COLOR_ESTADO[estado]} />
                    <span className="flex-1">{estado}</span>
                    {activo && <span className="text-[10px] text-slate-400">actual</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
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

      {/* Botón de avance rápido */}
      {siguiente && (
        <button
          onClick={() => cambiar(siguiente)}
          className="mt-3 w-full px-2 py-1.5 rounded-lg bg-[#FAFAF7] hover:bg-[#EEF3F8] text-[#2B6A8F] hover:text-[#0F3E5C] font-ui text-[11px] flex items-center justify-center gap-1 transition-all"
        >
          Pasar a {siguiente} <ArrowRight size={11} />
        </button>
      )}
    </div>
  );
}
