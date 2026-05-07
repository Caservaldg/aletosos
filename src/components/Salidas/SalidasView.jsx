import { useState } from 'react';
import { Plus, MapPin, Compass, Users, Link2, Calendar } from 'lucide-react';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import NuevaSalidaModal from './NuevaSalidaModal';
import SalidaDetalleModal from './SalidaDetalleModal';
import { fechaCorta, money } from '../../lib/utils';

export default function SalidasView({ salidas = [], onCrear, onActualizar, onEliminar, socioId }) {
  const [nuevoOpen, setNuevoOpen] = useState(false);
  const [editando, setEditando] = useState(null);
  const [seleccionada, setSeleccionada] = useState(null);
  const [linkCopiado, setLinkCopiado] = useState(null);

  const copiarLink = (id) => {
    const url = `${window.location.origin}/inscribir/${id}`;
    navigator.clipboard.writeText(url);
    setLinkCopiado(id);
    setTimeout(() => setLinkCopiado(null), 1800);
  };

  const stats = (s) => {
    const total = s.inscripciones?.length || 0;
    const confirmadas = s.inscripciones?.filter((i) => i.estado === 'confirmado').length || 0;
    const pendientes = s.inscripciones?.filter((i) => i.estado === 'pendiente').length || 0;
    return { total, confirmadas, pendientes };
  };

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 8"
        title="Salidas a la naturaleza"
        action={
          <Button variant="primary" onClick={() => { setEditando(null); setNuevoOpen(true); }}>
            <Plus size={15} /> Nueva salida
          </Button>
        }
      />

      {salidas.length === 0 ? (
        <Card>
          <EmptyState
            icon={Compass}
            title="Aún no hay salidas creadas."
            hint="Creá tu primera expedición y compartí el link público para que las aletas se inscriban."
            action={
              <Button variant="primary" onClick={() => setNuevoOpen(true)}>
                <Plus size={15} /> Nueva salida
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger">
          {salidas.map((s) => {
            const st = stats(s);
            const lleno = s.cupo && st.confirmadas >= s.cupo;
            return (
              <Card key={s.id} className="p-0 overflow-hidden">
                {/* Banner */}
                <div className="relative h-32 bg-gradient-to-br from-[#0F3E5C] via-[#2B6A8F] to-[#5A8CAE] overflow-hidden">
                  {s.imagen_url ? (
                    <img src={s.imagen_url} alt={s.nombre} className="w-full h-full object-cover opacity-90"
                      onError={(e) => { e.target.style.display = 'none'; }} />
                  ) : (
                    <div className="absolute inset-0 aurora-deep opacity-60" />
                  )}
                  <svg className="absolute bottom-0 left-0 right-0 w-full h-8" viewBox="0 0 1200 60" preserveAspectRatio="none">
                    <path d="M0,30 Q300,0 600,30 T1200,30 L1200,60 L0,60 Z" fill="white" opacity="0.95" />
                  </svg>
                  <div className="absolute top-3 right-3 flex gap-2">
                    {!s.activa && <Chip tone="ink">Pausada</Chip>}
                    {lleno && <Chip tone="spark">Lleno</Chip>}
                  </div>
                </div>

                <div className="p-5">
                  <div className="font-display text-xl text-[#0A1929] leading-snug">{s.nombre}</div>
                  <div className="font-ui text-xs text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <Calendar size={12} /> {fechaCorta(s.fecha)}{s.hora ? ` · ${s.hora}` : ''}
                    </span>
                    {s.lugar && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} /> {s.lugar}
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[var(--line)]">
                    <div className="text-center">
                      <div className="font-display text-2xl text-[#0A1929] tabular">{st.total}</div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Total</div>
                    </div>
                    <div className="text-center">
                      <div className="font-display text-2xl text-[#2E7D65] tabular">{st.confirmadas}</div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Confirm.</div>
                    </div>
                    <div className="text-center">
                      <div className="font-display text-2xl text-[#E85D3C] tabular">{st.pendientes}</div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Pendient.</div>
                    </div>
                  </div>

                  {/* Cupo + precio */}
                  <div className="flex items-center justify-between mt-4 text-xs font-ui text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={12} /> {st.confirmadas}{s.cupo ? ` / ${s.cupo}` : ''} confirmados
                    </span>
                    {s.precio > 0 && <span className="font-mono tabular text-[#0A1929]">{money(s.precio)}</span>}
                  </div>

                  {/* Acciones */}
                  <div className="flex gap-2 mt-5">
                    <Button variant="primary" size="sm" onClick={() => setSeleccionada(s)} className="flex-1 justify-center">
                      Ver inscriptos
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => copiarLink(s.id)} title="Copiar link público">
                      <Link2 size={13} /> {linkCopiado === s.id ? '¡Copiado!' : 'Link'}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => { setEditando(s); setNuevoOpen(true); }}>
                      Editar
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <NuevaSalidaModal
        open={nuevoOpen}
        salida={editando}
        onClose={() => { setNuevoOpen(false); setEditando(null); }}
        onCrear={(d) => onCrear(d, socioId)}
        onActualizar={onActualizar}
        onEliminar={onEliminar}
      />

      <SalidaDetalleModal
        salida={seleccionada}
        onClose={() => setSeleccionada(null)}
      />
    </div>
  );
}
