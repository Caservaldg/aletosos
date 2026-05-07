import { Menu, Search, Bell, Calendar } from 'lucide-react';

export default function TopBar({ onMenu, alertas = 0, onAlertas }) {
  const hoy = new Date();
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
          <button
            onClick={onAlertas}
            className="relative w-10 h-10 rounded-full bg-white ring-1 ring-[var(--line)] flex items-center justify-center hover:ring-[#2B6A8F] transition-colors"
            aria-label="Alertas"
          >
            <Bell size={16} className="text-slate-700" />
            {alertas > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#E85D3C] text-white text-[10px] font-mono font-semibold flex items-center justify-center ring-2 ring-[var(--cream)]">
                {alertas}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
