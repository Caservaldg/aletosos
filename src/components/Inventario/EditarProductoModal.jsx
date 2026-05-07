import { useState } from 'react';
import { Package } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function EditarProductoModal({ producto, onClose, onGuardarImagen, onAjustarStock, socioId }) {
  const [imagenUrl, setImagenUrl] = useState(producto?.imagen_url || '');
  const [delta, setDelta] = useState(0);
  const [motivo, setMotivo] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!producto) return null;

  const nuevaCantidad = producto.cantidad + delta;

  const handleGuardar = async () => {
    if (delta !== 0 && !motivo.trim()) {
      setError('Ingresá un motivo para el ajuste de stock.');
      return;
    }
    if (nuevaCantidad < 0) {
      setError('El stock no puede quedar negativo.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (imagenUrl !== (producto.imagen_url || '')) {
        await onGuardarImagen(producto.id, imagenUrl);
      }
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

  return (
    <Modal
      open={!!producto}
      onClose={onClose}
      eyebrow={producto.codigo}
      title={producto.nombre}
      maxW="lg:max-w-lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={handleGuardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">

        {/* Imagen */}
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Imagen del producto
          </label>
          {imagenUrl ? (
            <div className="mb-3 rounded-xl overflow-hidden h-44 bg-slate-100">
              <img
                src={imagenUrl}
                alt={producto.nombre}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          ) : (
            <div className="mb-3 h-44 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)] flex items-center justify-center">
              <div className="text-center text-slate-400">
                <Package size={30} className="mx-auto mb-2" />
                <p className="font-display italic text-sm">Sin imagen</p>
              </div>
            </div>
          )}
          <input
            type="url"
            value={imagenUrl}
            onChange={(e) => setImagenUrl(e.target.value)}
            placeholder="https://… pegá una URL de imagen pública"
            className="w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
          />
          <p className="font-ui text-xs text-slate-400 mt-1.5">
            Usá un enlace directo a la imagen (Google Drive en modo público, Imgur, etc.)
          </p>
        </div>

        {/* Ajuste de stock */}
        <div className="pt-4 border-t border-[var(--line)]">
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-4 block">
            Ajustar stock
          </label>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDelta((d) => d - 1)}
                className="w-10 h-10 rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] flex items-center justify-center text-xl hover:bg-slate-100 font-bold leading-none"
              >−</button>
              <div className={`font-display text-3xl tabular min-w-[3ch] text-center ${delta > 0 ? 'text-[#2E7D65]' : delta < 0 ? 'text-[#E85D3C]' : 'text-slate-400'}`}>
                {delta > 0 ? `+${delta}` : delta === 0 ? '0' : delta}
              </div>
              <button
                onClick={() => setDelta((d) => d + 1)}
                className="w-10 h-10 rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] flex items-center justify-center text-xl hover:bg-slate-100 font-bold leading-none"
              >+</button>
            </div>
            <div className="flex-1 text-center p-3 rounded-xl bg-[#EEF3F8]">
              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">Nuevo total</div>
              <div className={`font-display text-2xl tabular ${nuevaCantidad < (producto.minimo || 0) ? 'text-[#E85D3C]' : 'text-[#0A1929]'}`}>
                {nuevaCantidad}
              </div>
              <div className="font-ui text-xs text-slate-500">unidades · min {producto.minimo}</div>
            </div>
          </div>

          {delta !== 0 && (
            <input
              type="text"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Motivo (ej: compra a proveedor, merma, devolución…)"
              className="w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            />
          )}
        </div>

        {error && <p className="font-ui text-xs text-[#C24323]">{error}</p>}
      </div>
    </Modal>
  );
}
