import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

export default function NuevoClienteModal({ open, onClose, onSubmit }) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [notas, setNotas] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const reset = () => {
    setNombre(''); setTelefono(''); setEmail(''); setNotas(''); setError('');
  };
  const cerrar = () => { reset(); onClose(); };

  const guardar = async () => {
    setError('');
    if (!nombre.trim()) { setError('El nombre es necesario.'); return; }
    setSaving(true);
    try {
      await onSubmit({
        nombre: nombre.trim(),
        telefono: telefono.trim() || null,
        email: email.trim() || null,
        notas: notas.trim(),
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
      title="Crear cliente"
      footer={
        <>
          <Button variant="ghost" onClick={cerrar} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={guardar} disabled={saving}>
            {saving ? 'Guardando…' : 'Crear cliente'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Nombre</label>
          <input
            autoFocus
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Laura Mejía"
            className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Teléfono</label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="3001234567"
              className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="laura@correo.co"
              className="w-full px-4 py-2.5 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-2 block">
            Notas iniciales (libres)
          </label>
          <textarea
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            rows={3}
            placeholder="Lo que quieras recordar — gustos, preferencias, contexto…"
            className="w-full p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none font-display italic text-sm resize-none"
          />
          <p className="font-ui text-[11px] text-slate-500 mt-1.5">
            Estas notas van a aparecer cuando crees un pedido para este cliente.
          </p>
        </div>

        {error && <p className="font-ui text-xs text-[#C24323]">{error}</p>}
      </div>
    </Modal>
  );
}
