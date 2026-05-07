import { useMemo, useState } from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { money } from '../../lib/utils';

/* Modal para crear un pedido nuevo.
   Permite seleccionar cliente, agregar/quitar productos con cantidad, y nota. */
export default function NuevoPedidoModal({ open, onClose, onSubmit, clientes = [], productos = [], socioId }) {
  const [clienteId, setClienteId] = useState('');
  const [items, setItems] = useState([]); // [{producto_id, cantidad, precio_unitario, nombre}]
  const [productoSel, setProductoSel] = useState('');
  const [nota, setNota] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const total = useMemo(
    () => items.reduce((s, it) => s + it.cantidad * it.precio_unitario, 0),
    [items]
  );

  const reset = () => {
    setClienteId(''); setItems([]); setProductoSel(''); setNota(''); setError('');
  };
  const cerrar = () => { reset(); onClose(); };

  const agregarProducto = () => {
    if (!productoSel) return;
    const prod = productos.find((p) => p.id === productoSel);
    if (!prod) return;
    if (items.some((it) => it.producto_id === prod.id)) return;
    setItems([...items, {
      producto_id: prod.id,
      nombre: prod.nombre,
      cantidad: 1,
      precio_unitario: Number(prod.venta),
    }]);
    setProductoSel('');
  };

  const cambiarCantidad = (id, delta) => {
    setItems(items.map((it) =>
      it.producto_id === id ? { ...it, cantidad: Math.max(1, it.cantidad + delta) } : it
    ));
  };
  const eliminar = (id) => setItems(items.filter((it) => it.producto_id !== id));

  const guardar = async () => {
    setError('');
    if (!clienteId) { setError('Elegí un cliente.'); return; }
    if (items.length === 0) { setError('Agregá al menos un producto.'); return; }
    setSaving(true);
    try {
      await onSubmit({
        cliente_id: clienteId,
        items: items.map(({ producto_id, cantidad, precio_unitario }) => ({
          producto_id, cantidad, precio_unitario,
        })),
        nota: nota || null,
        creado_por: socioId,
      });
      cerrar();
    } catch (e) {
      setError(e.message || 'No se pudo guardar el pedido.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={cerrar}
      eyebrow="Nuevo registro"
      title="Crear pedido"
      footer={
        <>
          <div className="mr-auto font-display text-2xl text-[#0A1929] tabular">
            {money(total)}
          </div>
          <Button variant="ghost" onClick={cerrar} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={guardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Crear pedido'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Cliente */}
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Cliente
          </label>
          <select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
          >
            <option value="">Elegir…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}{c.telefono ? ` · ${c.telefono}` : ''}</option>
            ))}
          </select>
        </div>

        {/* Productos */}
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Productos
          </label>
          <div className="flex gap-2 mb-3">
            <select
              value={productoSel}
              onChange={(e) => setProductoSel(e.target.value)}
              className="flex-1 px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            >
              <option value="">Agregar producto…</option>
              {productos
                .filter((p) => !items.some((it) => it.producto_id === p.id))
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} · {money(p.venta)} · stock {p.cantidad}
                  </option>
                ))}
            </select>
            <Button variant="secondary" onClick={agregarProducto} disabled={!productoSel}>
              <Plus size={14} /> Agregar
            </Button>
          </div>

          {items.length === 0 ? (
            <div className="text-center py-6 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)]">
              <p className="font-display italic text-sm text-slate-500">Sin productos aún.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((it) => (
                <div key={it.producto_id} className="flex items-center gap-3 p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)]">
                  <div className="flex-1 min-w-0">
                    <div className="font-ui text-sm text-[#0A1929] truncate">{it.nombre}</div>
                    <div className="font-mono text-xs text-slate-500 tabular">{money(it.precio_unitario)}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => cambiarCantidad(it.producto_id, -1)} className="w-7 h-7 rounded-full bg-white ring-1 ring-[var(--line)] flex items-center justify-center hover:bg-slate-50">
                      <Minus size={12} />
                    </button>
                    <span className="font-mono text-sm w-8 text-center tabular">{it.cantidad}</span>
                    <button onClick={() => cambiarCantidad(it.producto_id, 1)} className="w-7 h-7 rounded-full bg-white ring-1 ring-[var(--line)] flex items-center justify-center hover:bg-slate-50">
                      <Plus size={12} />
                    </button>
                  </div>
                  <div className="font-mono text-sm text-[#0A1929] tabular w-24 text-right">
                    {money(it.cantidad * it.precio_unitario)}
                  </div>
                  <button onClick={() => eliminar(it.producto_id)} className="text-slate-400 hover:text-[#C24323]">
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nota */}
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Nota (opcional)
          </label>
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={3}
            placeholder="Ej: despachar antes del viernes…"
            className="w-full p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none font-ui text-sm resize-none"
          />
        </div>

        {error && <p className="font-ui text-xs text-[#C24323]">{error}</p>}
      </div>
    </Modal>
  );
}
