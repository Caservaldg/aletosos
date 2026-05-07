import { ChevronRight, MessageSquare, Edit3 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { ESTADOS_FLOW, estadoColor, fechaCorta, money, totalPedido } from '../../lib/utils';

export default function PedidoModal({ pedido, onClose, onCambioEstado }) {
  if (!pedido) return null;
  const cliente = pedido.cliente;
  const col = estadoColor(pedido.estado);
  const siguiente = ESTADOS_FLOW[ESTADOS_FLOW.indexOf(pedido.estado) + 1];

  return (
    <Modal
      open={!!pedido}
      onClose={onClose}
      eyebrow={pedido.codigo}
      title={cliente?.nombre || 'Cliente desconocido'}
      footer={
        <>
          {siguiente && (
            <Button
              variant="primary"
              onClick={() => { onCambioEstado(pedido.id, siguiente); onClose(); }}
            >
              Avanzar a "{siguiente}" <ChevronRight size={15} />
            </Button>
          )}
          <Button variant="secondary"><Edit3 size={14} /> Editar</Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-ui rounded-full ring-1 ring-inset ${col.bg} ${col.tx} ${col.ring}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
            {pedido.estado}
          </span>
          <span className="font-ui text-xs text-slate-500">creado el {fechaCorta(pedido.fecha)}</span>
        </div>

        {/* Notas del cliente */}
        {cliente?.notas && (
          <div className="p-4 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)]">
            <div className="flex items-center gap-2 mb-2">
              <MessageSquare size={14} className="text-[#0F3E5C]" />
              <span className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500">
                Notas del cliente
              </span>
            </div>
            <p className="font-display italic text-[#0A1929] leading-relaxed">"{cliente.notas}"</p>
          </div>
        )}

        {/* Items */}
        <div>
          <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Productos</div>
          <div className="space-y-2">
            {(pedido.items || []).map((it) => (
              <div key={it.id} className="flex items-center justify-between py-3 border-b border-[var(--line)] last:border-0">
                <div>
                  <div className="font-ui text-sm text-[#0A1929]">{it.producto?.nombre || '—'}</div>
                  <div className="font-mono text-xs text-slate-500 tabular">
                    {money(it.precio_unitario)} × {it.cantidad}
                  </div>
                </div>
                <div className="font-mono text-sm text-[#0A1929] tabular">
                  {money(Number(it.precio_unitario) * Number(it.cantidad))}
                </div>
              </div>
            ))}
            <div className="flex items-center justify-between pt-3">
              <div className="font-ui text-sm text-slate-500">Total</div>
              <div className="font-display text-2xl text-[#0A1929] tabular">{money(totalPedido(pedido))}</div>
            </div>
          </div>
        </div>

        {pedido.nota && (
          <div className="p-4 rounded-xl bg-[#EEF3F8]">
            <div className="font-ui text-[11px] uppercase tracking-[0.15em] text-[#0F3E5C] mb-1">
              Nota del pedido
            </div>
            <p className="font-ui text-sm text-[#0A1929]">{pedido.nota}</p>
          </div>
        )}

        {cliente?.telefono && (
          <a
            href={`https://wa.me/${cliente.telefono.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-ui text-sm text-[#0F3E5C] hover:text-[#0A1929]"
          >
            <MessageSquare size={14} /> Escribir al cliente por WhatsApp
          </a>
        )}
      </div>
    </Modal>
  );
}
