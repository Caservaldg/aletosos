import { useEffect, useRef, useState } from 'react';
import { Menu, Search, Bell, Calendar, AlertTriangle, ShoppingBag, Package, ClipboardList, X, Compass } from 'lucide-react';

const ICON_TIPO = {
  'Pedido nuevo':       ShoppingBag,
  'Pedido confirmado':  ShoppingBag,
  'Stock bajo':         Package,
  'Tarea vencida':      ClipboardList,
  'Orden completada':   ShoppingBag,
};

export default function TopBar({ onMenu, alertas = [], onMarcarLeida }) {
  const hoy = new Date();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const total = Array.isArray(alertas) ? alertas.length : (alertas || 0);
  const lista = Array.isArray(alertas) ? alertas : [];

  useEffect(() => {
    const handler = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 bg-[var(--cream)]/85 backdrop-blur-md border-b border-[var(--line)]">
      <div className="flex items-center gap-3 px-5 lg:px-10 py-4">
        <button className="lg:hidden text-slate-700" onClick={onMenu} aria-label="Menú">
          <Menu size={22} />
        </button>
        <div className="flex-1 max-w-md relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Buscar pedido, cliente, producto…"
            className="w-full pl-9 pr-3 py-2 font-ui text-sm rounded-full bg-white ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:outline-none placeholder:text-slate-400"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white ring-1 ring-[var(--line)]">
            <Calendar size={14} className="text-slate-500" />
            <span className="font-ui text-xs text-slate-600 tabular">
              {hoy.toLocaleDateString('es-CO', { weekday: 'long', day: '2-digit', month: 'short' })}
            </span>
          </div>
          <div ref={ref} className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="relative w-10 h-10 rounded-full bg-white ring-1 ring-[var(--line)] flex items-center justify-center hover:ring-[#2B6A8F] transition-colors"
              aria-label="Alertas"
            >
              <Bell size={16} className="text-slate-700" />
              {total > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#E85D3C] text-white text-[10px] font-mono font-semibold flex items-center justify-center ring-2 ring-[var(--cream)]">
                  {total}
                </span>
              )}
            </button>

            {open && (
              <div className="absolute right-0 top-full mt-2 w-[340px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl ring-1 ring-[var(--line)] shadow-2xl shadow-[#0A1929]/15 overflow-hidden fade-up z-40">
                <div className="px-4 py-3 border-b border-[var(--line)] flex items-center justify-between">
                  <div>
                    <div className="font-display text-base text-[#0A1929] italic">Notificaciones</div>
                    <div className="font-ui text-xs text-slate-500">{total === 0 ? 'sin novedades' : `${total} sin leer`}</div>
                  </div>
                  <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-[#0A1929]">
                    <X size={16} />
                  </button>
                </div>

                <div className="max-h-[400px] overflow-y-auto scrollbar-thin">
                  {lista.length === 0 ? (
                    <div className="px-6 py-10 text-center">
                      <div className="w-12 h-12 mx-auto rounded-full bg-[#EEF5F1] flex items-center justify-center mb-3">
                        <Bell size={18} className="text-[#2E7D65]" />
                      </div>
                      <p className="font-display italic text-sm text-slate-500">El estanque está en calma.</p>
                    </div>
                  ) : (
                    lista.map((a) => {
                      const Ic = ICON_TIPO[a.tipo] || AlertTriangle;
                      const cuando = a.created_at || a.fecha_creacion;
                      return (
                        <button
                          key={a.id}
                          onClick={() => onMarcarLeida?.(a.id)}
                          className="w-full text-left px-4 py-3 border-b border-[var(--line)] last:border-0 hover:bg-[#FAFAF7] transition-colors flex items-start gap-3"
                        >
                          <div className="w-8 h-8 rounded-full bg-[#FFF4EE] text-[#C24323] flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Ic size={14} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-ui text-[10px] uppercase tracking-wider text-slate-400">{a.tipo}</div>
                            <div className="font-ui text-sm text-[#0A1929] mt-0.5 leading-snug">{a.titulo || a.descripcion || a.contenido}</div>
                            {(a.contenido && a.titulo) && (
                              <div className="font-ui text-xs text-slate-500 mt-0.5 truncate">{a.contenido}</div>
                            )}
                            {cuando && (
                              <div className="font-mono text-[10px] text-slate-400 mt-1 tabular">
                                {new Date(cuando).toLocaleString('es-CO', {
                                  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                                })}
                              </div>
                            )}
                          </div>
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E85D3C] mt-2 flex-shrink-0" />
                        </button>
                      );
                    })
                  )}
                </div>

                {lista.length > 0 && (
                  <div className="px-4 py-3 border-t border-[var(--line)] bg-[#FAFAF7]">
                    <p className="font-display italic text-[11px] text-slate-400 text-center">
                      Tocá una notificación para marcarla como leída.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
