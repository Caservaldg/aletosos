import { useState } from 'react';
import { Plus, ChevronRight, ShoppingBag } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import PedidoModal from './PedidoModal';
import NuevoPedidoModal from './NuevoPedidoModal';
import {
  ESTADOS_FLOW, estadoColor, fechaCorta, money, totalPedido, cantidadItems,
} from '../../lib/utils';

export default function PedidosView({
  pedidos = [],
  clientes = [],
  productos = [],
  socioId,
  onCambioEstado,
  onCrear,
  abrirNuevo,
  setAbrirNuevo,
}) {
  const [filtro, setFiltro] = useState('Todos');
  const [seleccion, setSeleccion] = useState(null);
  const filtros = ['Todos', ...ESTADOS_FLOW];
  const visibles = filtro === 'Todos' ? pedidos : pedidos.filter((p) => p.estado === filtro);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 1"
        title="Pedidos"
        action={
          <Button variant="primary" onClick={() => setAbrirNuevo(true)}>
            <Plus size={15} /> Nuevo pedido
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {filtros.map((f) => {
          const count = f === 'Todos' ? pedidos.length : pedidos.filter((p) => p.estado === f).length;
          const active = filtro === f;
          return (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-4 py-2 rounded-full font-ui text-xs font-medium ring-1 ring-inset transition-all ${
                active
                  ? 'bg-[#0A1929] text-white ring-[#0A1929]'
                  : 'bg-white text-slate-600 ring-[var(--line)] hover:ring-[#2B6A8F]'
              }`}
            >
              {f} <span className="font-mono opacity-60 ml-1">{count}</span>
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        {visibles.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={filtro === 'Todos' ? 'Aún no hay pedidos.' : `Ninguno en "${filtro}".`}
            hint={filtro === 'Todos' ? 'Cuando entre el primero, va a aparecer aquí.' : 'Probá con otro filtro o creá uno nuevo.'}
            action={
              <Button variant="primary" onClick={() => setAbrirNuevo(true)}>
                <Plus size={15} /> Crear pedido
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--line)] bg-slate-50/50">
                  {['Pedido', 'Cliente', 'Items', 'Total', 'Estado', 'Fecha', ''].map((h) => (
                    <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibles.map((p) => {
                  const col = estadoColor(p.estado);
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSeleccion(p)}
                      className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-4 font-mono text-sm text-[#0A1929]">{p.codigo}</td>
                      <td className="px-5 py-4 font-ui text-sm text-[#0A1929]">{p.cliente?.nombre || '—'}</td>
                      <td className="px-5 py-4 font-ui text-sm text-slate-600 tabular">{cantidadItems(p)}</td>
                      <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">{money(totalPedido(p))}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-ui font-medium rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                          {p.estado}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-ui text-sm text-slate-500">{fechaCorta(p.fecha)}</td>
                      <td className="px-5 py-4"><ChevronRight size={15} className="text-slate-400" /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <PedidoModal pedido={seleccion} onClose={() => setSeleccion(null)} onCambioEstado={onCambioEstado} />
      <NuevoPedidoModal
        open={abrirNuevo}
        onClose={() => setAbrirNuevo(false)}
        onSubmit={onCrear}
        clientes={clientes}
        productos={productos}
        socioId={socioId}
      />
    </div>
  );
}
