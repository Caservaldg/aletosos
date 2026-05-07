import { useState } from 'react';
import { Package } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const field = 'w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none';

export default function NuevoProductoModal({ open, onClose, onCrear }) {
  const empty = { codigo: '', nombre: '', descripcion: '', cantidad: '', minimo: '', costo: '', venta: '', imagen_url: '' };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const cerrar = () => { setForm(empty); setError(''); onClose(); };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('El nombre es obligatorio.'); return; }
    if (!form.codigo.trim()) { setError('El código es obligatorio.'); return; }
    if (!form.costo || isNaN(Number(form.costo))) { setError('Ingresá un costo válido.'); return; }
    if (!form.venta || isNaN(Number(form.venta))) { setError('Ingresá un precio de venta válido.'); return; }
    setSaving(true); setError('');
    try {
      await onCrear({
        codigo: form.codigo.trim().toUpperCase(),
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        cantidad: parseInt(form.cantidad) || 0,
        minimo: parseInt(form.minimo) || 5,
        costo: parseInt(form.costo),
        venta: parseInt(form.venta),
        imagen_url: form.imagen_url.trim() || null,
      });
      cerrar();
    } catch (e) {
      setError(e.message?.includes('unique') ? 'Ya existe un producto con ese código.' : (e.message || 'Error al guardar.'));
    } finally {
      setSaving(false);
    }
  };

  const margen = form.venta && form.costo
    ? Math.round(((Number(form.venta) - Number(form.costo)) / Number(form.venta)) * 100)
    : null;

  return (
    <Modal
      open={open}
      onClose={cerrar}
      eyebrow="Inventario"
      title="Nuevo producto"
      maxW="lg:max-w-xl"
      footer={
        <>
          <Button variant="ghost" onClick={cerrar} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={guardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Crear producto'}
          </Button>
        </>
      }
    >
      <div className="space-y-5">

        {/* Nombre + Código */}
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Nombre *</label>
            <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej: Mug grande 350ml" className={field} />
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Código *</label>
            <input value={form.codigo} onChange={(e) => set('codigo', e.target.value)}
              placeholder="Ej: MUG-GRA" className={field} />
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Descripción</label>
            <input value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)}
              placeholder="Opcional" className={field} />
          </div>
        </div>

        {/* Stock */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Cantidad inicial</label>
            <input type="number" min="0" value={form.cantidad} onChange={(e) => set('cantidad', e.target.value)}
              placeholder="0" className={field} />
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Stock mínimo</label>
            <input type="number" min="0" value={form.minimo} onChange={(e) => set('minimo', e.target.value)}
              placeholder="5" className={field} />
          </div>
        </div>

        {/* Precios */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Costo $ *</label>
            <input type="number" min="0" value={form.costo} onChange={(e) => set('costo', e.target.value)}
              placeholder="0" className={field} />
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Venta $ *</label>
            <input type="number" min="0" value={form.venta} onChange={(e) => set('venta', e.target.value)}
              placeholder="0" className={field} />
          </div>
          <div className="flex flex-col justify-end pb-0.5">
            <div className="text-center p-3 rounded-xl bg-[#EEF3F8]">
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Margen</div>
              <div className={`font-display text-2xl tabular ${margen !== null && margen < 20 ? 'text-[#E85D3C]' : 'text-[#2E7D65]'}`}>
                {margen !== null ? `${margen}%` : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Imagen */}
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Imagen (URL)</label>
          {form.imagen_url ? (
            <div className="mb-2 h-32 rounded-xl overflow-hidden bg-slate-100">
              <img src={form.imagen_url} alt="preview" className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
          ) : (
            <div className="mb-2 h-32 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)] flex items-center justify-center">
              <Package size={24} className="text-slate-300" />
            </div>
          )}
          <input type="url" value={form.imagen_url} onChange={(e) => set('imagen_url', e.target.value)}
            placeholder="https://… (opcional)" className={field} />
        </div>

        {error && <p className="font-ui text-xs text-[#C24323]">{error}</p>}
      </div>
    </Modal>
  );
}
