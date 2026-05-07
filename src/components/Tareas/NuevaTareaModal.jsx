import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { PRIORIDADES } from '../../lib/utils';

export default function NuevaTareaModal({ open, onClose, onSubmit, socios = [], creadoPor }) {
  const [descripcion, setDescripcion] = useState('');
  const [responsable, setResponsable] = useState('');
  const [fechaLimite, setFechaLimite] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setDescripcion(''); setResponsable(''); setFechaLimite(''); setPrioridad('media'); setError('');
  };
  const cerrar = () => { reset(); onClose(); };

  const guardar = async () => {
    setError('');
    if (!descripcion.trim()) { setError('Escribí qué hay que hacer.'); return; }
    setSaving(true);
    try {
      await onSubmit({
        descripcion: descripcion.trim(),
        responsable: responsable || null,
        fecha_limite: fechaLimite || null,
        prioridad,
        creada_por: creadoPor,
      });
      cerrar();
    } catch (e) {
      setError(e.message || 'No se pudo guardar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={cerrar}
      eyebrow="Nuevo registro"
      title="Crear tarea"
      footer={
        <>
          <Button variant="ghost" onClick={cerrar} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={guardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Crear tarea'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            ¿Qué hay que hacer?
          </label>
          <textarea
            autoFocus
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            rows={3}
            placeholder="Producir 20 mugs edición ruta…"
            className="w-full p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none font-ui text-sm resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
              Responsable
            </label>
            <select
              value={responsable}
              onChange={(e) => setResponsable(e.target.value)}
              className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            >
              <option value="">Sin asignar</option>
              {socios.map((s) => (
                <option key={s.id} value={s.id}>{s.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
              Prioridad
            </label>
            <select
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value)}
              className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            >
              {PRIORIDADES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Fecha límite
          </label>
          <input
            type="date"
            value={fechaLimite}
            onChange={(e) => setFechaLimite(e.target.value)}
            className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
          />
        </div>

        {error && <p className="font-ui text-xs text-[#C24323]">{error}</p>}
      </div>
    </Modal>
  );
}
