import { useState, useEffect } from 'react';
import { Plus, MessageSquare, Users } from 'lucide-react';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import NuevoClienteModal from './NuevoClienteModal';
import { money, fechaCorta, totalPedido, cantidadItems, estadoColor, iniciales } from '../../lib/utils';

export default function ClientesView({ clientes = [], pedidos = [], onCrearCliente, onGuardarNota }) {
  const [seleccion, setSeleccion] = useState(null);
  const [notaDraft, setNotaDraft] = useState('');
  const [savingNota, setSavingNota] = useState(false);
  const [abrirNuevo, setAbrirNuevo] = useState(false);

  // Cuando llega la lista por primera vez, selecciona el primero.
  useEffect(() => {
    if (!seleccion && clientes.length > 0) setSeleccion(clientes[0]);
  }, [clientes, seleccion]);

  // Al cambiar de cliente, refresca el textarea de notas.
  useEffect(() => {
    setNotaDraft(seleccion?.notas || '');
  }, [seleccion]);

  // Si refrescan los clientes, mantené sincronizado el seleccionado por id.
  useEffect(() => {
    if (seleccion) {
      const fresh = clientes.find((c) => c.id === seleccion.id);
      if (fresh && fresh !== seleccion) setSeleccion(fresh);
    }
  }, [clientes]);

  const guardarNota = async () => {
    if (!seleccion) return;
    setSavingNota(true);
    try { await onGuardarNota(seleccion.id, notaDraft); } finally { setSavingNota(false); }
  };

  const pedidosCliente = seleccion
    ? pedidos.filter((p) => p.cliente_id === seleccion.id).slice(0, 10)
    : [];
  const totalComprado = pedidosCliente.reduce((s, p) => s + totalPedido(p), 0);

  if (clientes.length === 0) {
    return (
      <div className="fade-up space-y-6">
        <SectionTitle
          eyebrow="Módulo 4"
          title="Clientes"
          action={<Button variant="primary" onClick={() => setAbrirNuevo(true)}><Plus size={15} /> Nuevo cliente</Button>}
        />
        <Card>
          <EmptyState
            icon={Users}
            title="Sin clientes todavía."
            hint="Cargá el primero para empezar a registrar pedidos."
            action={
              <Button variant="primary" onClick={() => setAbrirNuevo(true)}>
                <Plus size={15} /> Crear primer cliente
              </Button>
            }
          />
        </Card>
        <NuevoClienteModal open={abrirNuevo} onClose={() => setAbrirNuevo(false)} onSubmit={onCrearCliente} />
      </div>
    );
  }

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 4"
        title="Clientes"
        action={<Button variant="primary" onClick={() => setAbrirNuevo(true)}><Plus size={15} /> Nuevo cliente</Button>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[320px,1fr] gap-4">
        <Card className="p-3 h-fit">
          <div className="space-y-1 max-h-[640px] overflow-y-auto scrollbar-thin">
            {clientes.map((c) => {
              const sel = seleccion?.id === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setSeleccion(c)}
                  className={`w-full text-left p-3 rounded-xl transition-colors ${
                    sel ? 'bg-[#0A1929] text-white' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-display text-sm ${
                      sel ? 'bg-white/10 text-white' : 'bg-[#EEF3F8] text-[#0F3E5C]'
                    }`}>
                      {iniciales(c.nombre)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-ui text-sm font-medium truncate">{c.nombre}</div>
                      <div className={`font-mono text-[11px] truncate ${sel ? 'text-white/60' : 'text-slate-500'}`}>
                        {c.telefono || c.email || '—'}
                      </div>
                    </div>
                    {!c.activo && (
                      <span className={`w-2 h-2 rounded-full ${sel ? 'bg-white/40' : 'bg-slate-300'}`} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {seleccion && (
          <Card className="p-6">
            <div className="flex items-start justify-between mb-6 gap-3 flex-wrap">
              <div>
                <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-1">Cliente</div>
                <div className="font-display text-4xl text-[#0A1929]">{seleccion.nombre}</div>
                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  <Chip tone={seleccion.activo ? 'mint' : 'slate'}>
                    {seleccion.activo ? 'Activo' : 'Inactivo'}
                  </Chip>
                  <span className="font-ui text-xs text-slate-500">
                    cliente desde {fechaCorta(seleccion.primer_contacto)}
                  </span>
                  {seleccion.email && <span className="font-mono text-xs text-slate-500">{seleccion.email}</span>}
                </div>
              </div>
              {seleccion.telefono && (
                <a
                  href={`https://wa.me/${seleccion.telefono.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="secondary" size="sm" as="span"><MessageSquare size={13} /> WhatsApp</Button>
                </a>
              )}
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
                  {money(pedidosCliente.length ? totalComprado / pedidosCliente.length : 0)}
                </div>
              </div>
            </div>

            {/* Notas libres — feature clave */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500">
                  Notas del cliente · libres, sin estructura
                </label>
                <button
                  onClick={guardarNota}
                  disabled={savingNota || notaDraft === (seleccion.notas || '')}
                  className="font-ui text-xs text-[#0F3E5C] hover:text-[#0A1929] disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  {savingNota ? 'Guardando…' : 'Guardar'}
                </button>
              </div>
              <textarea
                value={notaDraft}
                onChange={(e) => setNotaDraft(e.target.value)}
                rows={4}
                placeholder="Ej: le encanta viajar, prefiere pagos los fines de mes…"
                className="w-full p-4 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:outline-none font-display italic text-[#0A1929] text-[15px] leading-relaxed resize-none"
              />
              <p className="font-ui text-[11px] text-slate-500 mt-1.5">
                Estas notas aparecen automáticamente al crear un pedido para este cliente.
              </p>
            </div>

            <div>
              <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">
                Historial · últimos 10
              </div>
              <div className="space-y-2">
                {pedidosCliente.length === 0 && (
                  <p className="font-display italic text-sm text-slate-500 py-3">Sin pedidos aún.</p>
                )}
                {pedidosCliente.map((p) => {
                  const col = estadoColor(p.estado);
                  return (
                    <div key={p.id} className="flex items-center gap-4 py-2.5 border-b border-[var(--line)] last:border-0 flex-wrap">
                      <div className="font-mono text-sm text-[#0A1929]">{p.codigo}</div>
                      <div className="flex-1 font-ui text-sm text-slate-600">{cantidadItems(p)} items</div>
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
        )}
      </div>

      <NuevoClienteModal open={abrirNuevo} onClose={() => setAbrirNuevo(false)} onSubmit={onCrearCliente} />
    </div>
  );
}
