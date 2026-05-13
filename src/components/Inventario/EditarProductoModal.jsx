import { useEffect, useState } from 'react';
import { Package, Trash2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { money } from '../../lib/utils';

const field = 'w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none';

export default function EditarProductoModal({
  producto, onClose,
  onActualizar, onAjustarStock, onEliminar, socioId,
}) {
  const [form, setForm] = useState({
    nombre: '', codigo: '', costo: '', venta: '', minimo: '', imagen_url: '',
  });
  const [delta, setDelta] = useState(0);
  const [motivo, setMotivo] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (producto) {
      setForm({
        nombre: producto.nombre || '',
        codigo: producto.codigo || '',
        costo: producto.costo ?? '',
        venta: producto.venta ?? '',
        minimo: producto.minimo ?? '',
        imagen_url: producto.imagen_url || '',
      });
      setDelta(0);
      setMotivo('');
      setError('');
      setConfirmDelete(false);
    }
  }, [producto]);

  if (!producto) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const nuevaCantidad = producto.cantidad + delta;
  const margen = form.venta > 0 ? Math.round(((Number(form.venta) - Number(form.costo)) / Number(form.venta)) * 100) : 0;

  const handleGuardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre no puede quedar vacío.'); return; }
    if (!form.codigo.trim()) { setError('El código no puede quedar vacío.'); return; }
    if (delta !== 0 && !motivo.trim()) { setError('Indicá un motivo para el ajuste de stock.'); return; }
    if (nuevaCantidad < 0) { setError('El stock no puede quedar negativo.'); return; }

    setSaving(true);
    setError('');
    try {
      // 1. Datos editables del producto
      const patch = {};
      const cmp = (k, parser) => {
        const nuevo = parser ? parser(form[k]) : (form[k] || '').toString().trim();
        const viejo = producto[k] ?? '';
        if (nuevo !== viejo) patch[k] = nuevo;
      };
      cmp('nombre');
      cmp('codigo');
      cmp('imagen_url');
      cmp('costo', (v) => parseInt(v) || 0);
      cmp('venta', (v) => parseInt(v) || 0);
      cmp('minimo', (v) => parseInt(v) || 0);
      if (Object.keys(patch).length) {
        // imagen_url puede venir vacía → guardar null
        if (patch.imagen_url === '') patch.imagen_url = null;
        await onActualizar(producto.id, patch);
      }
      // 2. Ajuste de stock con auditoría
      if (delta !== 0) {
        await onAjustarStock(producto.id, delta, motivo.trim(), socioId);
      }
      onClose();
    } catch (e) {
      setError(e.message || 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async () => {
    setSaving(true);
    try {
      await onEliminar(producto.id);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={!!producto}
      onClose={onClose}
      eyebrow={producto.codigo}
      title={`Editar · ${producto.nombre}`}
      maxW="lg:max-w-xl"
      footer={
        <>
          {confirmDelete ? (
            <>
              <span className="font-ui text-xs text-[#C24323] mr-auto">¿Seguro? Se quita del inventario.</span>
              <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={saving}>No</Button>
              <Button variant="spark" onClick={handleEliminar} disabled={saving}>Sí, eliminar</Button>
            </>
          ) : (
            <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="mr-auto text-[#C24323]" disabled={saving}>
              <Trash2 size={13} /> Eliminar
            </Button>
          )}
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={handleGuardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">

        {/* Datos del producto */}
        <section>
          <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Datos del producto</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="font-ui text-[11px] text-slate-500 mb-1 block">Nombre *</label>
              <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)} className={field} />
            </div>
            <div>
              <label className="font-ui text-[11px] text-slate-500 mb-1 block">Código *</label>
              <input value={form.codigo} onChange={(e) => set('codigo', e.target.value)} className={field} />
            </div>
            <div>
              <label className="font-ui text-[11px] text-slate-500 mb-1 block">Stock mínimo</label>
              <input type="number" min="0" value={form.minimo} onChange={(e) => set('minimo', e.target.value)} className={field} />
            </div>
          </div>
        </section>

        {/* Precios */}
        <section className="pt-4 border-t border-[var(--line)]">
          <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Precios</h3>
          <div className="grid grid-cols-3 gap-3 items-end">
            <div>
              <label className="font-ui text-[11px] text-slate-500 mb-1 block">Costo $</label>
              <input type="number" min="0" value={form.costo} onChange={(e) => set('costo', e.target.value)} className={field} />
            </div>
            <div>
              <label className="font-ui text-[11px] text-slate-500 mb-1 block">Venta $</label>
              <input type="number" min="0" value={form.venta} onChange={(e) => set('venta', e.target.value)} className={field} />
            </div>
            <div className="text-center p-3 rounded-xl bg-[#EEF3F8]">
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Margen</div>
              <div className={`font-display text-2xl tabular ${margen < 20 ? 'text-[#E85D3C]' : 'text-[#2E7D65]'}`}>
                {margen}%
              </div>
            </div>
          </div>
        </section>

        {/* Imagen */}
        <section className="pt-4 border-t border-[var(--line)]">
          <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Imagen</h3>
          {form.imagen_url ? (
            <div className="mb-3 rounded-xl overflow-hidden h-36 bg-slate-100">
              <img src={form.imagen_url} alt={form.nombre} className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
          ) : (
            <div className="mb-3 h-36 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)] flex items-center justify-center">
              <Package size={26} className="text-slate-300" />
            </div>
          )}
          <input type="url" value={form.imagen_url} onChange={(e) => set('imagen_url', e.target.value)}
            placeholder="https://… (dejá vacío para quitarla)" className={field} />
        </section>

        {/* Ajuste de stock */}
        <section className="pt-4 border-t border-[var(--line)]">
          <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">
            Ajustar stock — actual: <span className="text-[#0A1929]">{producto.cantidad}</span>
          </h3>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex items-center gap-2">
              <button onClick={() => setDelta((d) => d - 1)}
                className="w-9 h-9 rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] flex items-center justify-center text-lg hover:bg-slate-100 font-bold leading-none">−</button>
              <div className={`font-display text-2xl tabular min-w-[3ch] text-center ${delta > 0 ? 'text-[#2E7D65]' : delta < 0 ? 'text-[#E85D3C]' : 'text-slate-400'}`}>
                {delta > 0 ? `+${delta}` : delta}
              </div>
              <button onClick={() => setDelta((d) => d + 1)}
                className="w-9 h-9 rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] flex items-center justify-center text-lg hover:bg-slate-100 font-bold leading-none">+</button>
            </div>
            <div className="flex-1 text-center p-2.5 rounded-xl bg-[#EEF3F8]">
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Quedará</div>
              <div className={`font-display text-xl tabular ${nuevaCantidad < (Number(form.minimo) || 0) ? 'text-[#E85D3C]' : 'text-[#0A1929]'}`}>
                {nuevaCantidad}
              </div>
            </div>
          </div>
          {delta !== 0 && (
            <input type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)}
              placeholder="Motivo del ajuste (compra, merma, devolución…)" className={field} />
          )}
        </section>

        {error && (
          <div className="p-3 rounded-xl bg-[#FFF4EE] ring-1 ring-[#F6C2B0]">
            <p className="font-ui text-xs text-[#C24323]">{error}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}
