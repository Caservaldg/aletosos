import {
  LayoutDashboard, Package, ShoppingBag, Users, Truck,
  CircleDollarSign, CheckSquare, X, ChevronRight, LogOut, Compass,
} from 'lucide-react';
import Logo from '../ui/Logo';
import { iniciales } from '../../lib/utils';

const NAV = [
  { key: 'dashboard',   label: 'Panorama',   icon: LayoutDashboard },
  { key: 'pedidos',     label: 'Pedidos',    icon: ShoppingBag },
  { key: 'inventario',  label: 'Inventario', icon: Package },
  { key: 'salidas',     label: 'Salidas',    icon: Compass },
  { key: 'tareas',      label: 'Tareas',     icon: CheckSquare },
  { key: 'clientes',    label: 'Clientes',   icon: Users },
  { key: 'proveedores', label: 'Proveedores',icon: Truck },
  { key: 'finanzas',    label: 'Finanzas',   icon: CircleDollarSign },
];

export default function Sidebar({ current, onNav, alertasCount = 0, open, onClose, socio, onSignOut }) {
  return (
    <>
      {/* Overlay móvil */}
      <div
        className={`lg:hidden fixed inset-0 bg-[#0A1929]/70 backdrop-blur-sm z-40 transition-opacity ${
          open ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-[260px] z-50 flex flex-col transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:flex`}
        style={{
          background: 'linear-gradient(180deg, #070F1C 0%, #0A1929 50%, #0F1F33 100%)',
          color: 'white',
        }}
      >
        {/* Decorativo: aurora y patrón fino */}
        <div className="absolute inset-0 pointer-events-none aurora-deep opacity-60" />
        <div className="absolute inset-0 pointer-events-none grid-bg-fine opacity-30" />

        <div className="relative p-6 flex items-center justify-between">
          <div>
            <Logo size="md" tone="light" />
            <div className="font-ui text-[10px] uppercase tracking-[0.24em] text-[#5A8CAE] mt-2 ml-0.5">
              sistema operativo · v1
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-white/80 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <div className="relative px-6 pb-4 border-b border-white/10">
          <div className="font-display text-[13px] italic text-[#8BB0CD] leading-snug">
            "avivamos la chispa de la aleta que sos"
          </div>
        </div>

        <nav className="relative flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-thin">
          {NAV.map((item) => {
            const Icon = item.icon;
            const active = current === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNav(item.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg font-ui text-sm transition-colors ${
                  active
                    ? 'bg-white/10 text-white ring-1 ring-white/15'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={17} strokeWidth={active ? 2.2 : 1.6} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.key === 'pedidos' && alertasCount > 0 && (
                  <span className="font-mono text-[10px] bg-[#E85D3C] text-white px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {alertasCount}
                  </span>
                )}
                {active && <ChevronRight size={14} />}
              </button>
            );
          })}
        </nav>

        {/* Perfil del socio */}
        <div className="relative p-4 m-3 rounded-xl bg-white/5 ring-1 ring-white/10 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-display text-sm font-semibold text-white"
              style={{ background: socio?.color_hex || '#2B6A8F' }}
            >
              {iniciales(socio?.nombre || 'A')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-ui text-sm truncate">{socio?.nombre || 'Aleta'}</div>
              <div className="font-ui text-[11px] text-white/50 truncate flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D65] pulse-dot" />
                en línea
              </div>
            </div>
            <button
              onClick={onSignOut}
              title="Salir"
              className="text-white/60 hover:text-white p-1 rounded transition-colors"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
