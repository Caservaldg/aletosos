import { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Type, AtSign, Phone, Hash, AlignLeft, ListChecks, CheckSquare, AlertCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Chip from '../ui/Chip';
import { CAMPOS_DEFAULT } from '../../hooks/useSalidas';

const TIPOS = [
  { val: 'text',     label: 'Texto corto',  icon: Type },
  { val: 'textarea', label: 'Texto largo',  icon: AlignLeft },
  { val: 'email',    label: 'Email',        icon: AtSign },
  { val: 'tel',      label: 'Teléfono',     icon: Phone },
  { val: 'number',   label: 'Número',       icon: Hash },
  { val: 'select',   label: 'Selección',    icon: ListChecks },
  { val: 'checkbox', label: 'Checkbox',     icon: CheckSquare },
];

const field = 'w-full px-4 py-3 font-ui text-sm rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none';
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export default function NuevaSalidaModal({ open, salida, onClose, onCrear, onActualizar, onEliminar }) {
  const empty = {
    nombre: '', descripcion: '', fecha: '', hora: '', lugar: '',
    cupo: '', precio: '', imagen_url: '', activa: true,
    campos: CAMPOS_DEFAULT,
  };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (salida) {
      setForm({
        nombre: salida.nombre || '',
        descripcion: salida.descripcion || '',
        fecha: salida.fecha || '',
        hora: salida.hora || '',
        lugar: salida.lugar || '',
        cupo: salida.cupo || '',
        precio: salida.precio || '',
        imagen_url: salida.imagen_url || '',
        activa: salida.activa ?? true,
        campos: salida.campos?.length ? salida.campos : CAMPOS_DEFAULT,
      });
    } else {
      setForm(empty);
    }
    setError('');
    setConfirmDelete(false);
  }, [salida, open]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const setCampo = (idx, patch) => {
    setForm((f) => ({
      ...f,
      campos: f.campos.map((c, i) => i === idx ? { ...c, ...patch } : c),
    }));
  };

  const moverCampo = (idx, dir) => {
    const nueva = [...form.campos];
    const target = idx + dir;
    if (target < 0 || target >= nueva.length) return;
    [nueva[idx], nueva[target]] = [nueva[target], nueva[idx]];
    set('campos', nueva);
  };

  const eliminarCampo = (idx) => set('campos', form.campos.filter((_, i) => i !== idx));

  const agregarCampo = () => {
    const id = `campo_${Date.now()}`;
    set('campos', [...form.campos, { id, tipo: 'text', label: 'Nueva pregunta', requerido: false }]);
  };

  const guardar = async () => {
    if (!form.nombre.trim()) { setError('Ponele un nombre a la salida.'); return; }
    if (!form.fecha) { setError('Elegí una fecha.'); return; }
    setSaving(true); setError('');
    try {
      const datos = {
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        fecha: form.fecha,
        hora: form.hora.trim() || null,
        lugar: form.lugar.trim() || null,
        cupo: form.cupo ? parseInt(form.cupo) : null,
        precio: form.precio ? parseInt(form.precio) : 0,
        imagen_url: form.imagen_url.trim() || null,
        activa: form.activa,
        campos: form.campos.map((c) => ({
          ...c,
          id: c.id || slug(c.label),
          label: c.label.trim(),
        })),
      };
      if (salida) {
        await onActualizar(salida.id, datos);
      } else {
        await onCrear(datos);
      }
      onClose();
    } catch (e) {
      setError(e.message || 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async () => {
    if (!salida) return;
    setSaving(true);
    try {
      await onEliminar(salida.id);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow={salida ? 'Editar' : 'Nueva expedición'}
      title={salida ? form.nombre || 'Editar salida' : 'Crear salida'}
      maxW="lg:max-w-3xl"
      footer={
        <>
          {salida && (
            confirmDelete ? (
              <>
                <span className="font-ui text-xs text-[#C24323] mr-auto">¿Seguro? Se borran inscriptos.</span>
                <Button variant="ghost" onClick={() => setConfirmDelete(false)} disabled={saving}>No</Button>
                <Button variant="spark" onClick={handleEliminar} disabled={saving}>Sí, borrar</Button>
              </>
            ) : (
              <Button variant="ghost" onClick={() => setConfirmDelete(true)} className="mr-auto text-[#C24323]" disabled={saving}>
                <Trash2 size={13} /> Eliminar
              </Button>
            )
          )}
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button variant="primary" onClick={guardar} disabled={saving}>
            {saving ? 'Guardando…' : salida ? 'Guardar cambios' : 'Crear salida'}
          </Button>
        </>
      }
    >
      <div className="space-y-7">

        {/* Datos básicos */}
        <section>
          <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 mb-3">Datos de la salida</h3>
          <div className="space-y-3">
            <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)}
              placeholder="Nombre — ej: Caminata Río Negro" className={field} />
            <textarea value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)}
              rows={2} placeholder="Descripción breve (opcional)"
              className={field + ' resize-none'} />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} className={field} />
              <input value={form.hora} onChange={(e) => set('hora', e.target.value)}
                placeholder="Hora (ej: 7:00 am)" className={field} />
            </div>
            <input value={form.lugar} onChange={(e) => set('lugar', e.target.value)}
              placeholder="Lugar / punto de encuentro" className={field} />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" value={form.cupo} onChange={(e) => set('cupo', e.target.value)}
                placeholder="Cupo máximo (opcional)" className={field} />
              <input type="number" min="0" value={form.precio} onChange={(e) => set('precio', e.target.value)}
                placeholder="Precio en COP (0 = gratis)" className={field} />
            </div>
            <input type="url" value={form.imagen_url} onChange={(e) => set('imagen_url', e.target.value)}
              placeholder="URL de imagen banner (opcional)" className={field} />
            <label className="flex items-center gap-2 font-ui text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={form.activa} onChange={(e) => set('activa', e.target.checked)}
                className="rounded" />
              Salida activa (visible en el formulario público)
            </label>
          </div>
        </section>

        {/* Editor de preguntas */}
        <section className="pt-5 border-t border-[var(--line)]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500">
              Preguntas del formulario · {form.campos.length}
            </h3>
            <Button variant="ghost" size="sm" onClick={agregarCampo}>
              <Plus size={13} /> Agregar pregunta
            </Button>
          </div>
          <p className="font-display italic text-sm text-slate-500 mb-4">
            Editá lo que querés preguntar. Podés borrar, reordenar o cambiar el tipo.
          </p>

          <div className="space-y-2">
            {form.campos.map((c, idx) => {
              const Icon = TIPOS.find((t) => t.val === c.tipo)?.icon || Type;
              return (
                <div key={c.id || idx} className="p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)]">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex flex-col">
                      <button onClick={() => moverCampo(idx, -1)} disabled={idx === 0}
                        className="text-slate-400 hover:text-[#0A1929] disabled:opacity-30 disabled:cursor-not-allowed">
                        <ArrowUp size={12} />
                      </button>
                      <button onClick={() => moverCampo(idx, 1)} disabled={idx === form.campos.length - 1}
                        className="text-slate-400 hover:text-[#0A1929] disabled:opacity-30 disabled:cursor-not-allowed">
                        <ArrowDown size={12} />
                      </button>
                    </div>
                    <Icon size={14} className="text-[#2B6A8F]" />
                    <input value={c.label} onChange={(e) => setCampo(idx, { label: e.target.value })}
                      className="flex-1 font-ui text-sm bg-transparent focus:outline-none focus:ring-0 border-b border-transparent focus:border-[#2B6A8F] py-1" />
                    <select value={c.tipo} onChange={(e) => setCampo(idx, { tipo: e.target.value })}
                      className="font-ui text-xs bg-white px-2 py-1 rounded ring-1 ring-[var(--line)]">
                      {TIPOS.map((t) => <option key={t.val} value={t.val}>{t.label}</option>)}
                    </select>
                    <label className="flex items-center gap-1 font-ui text-xs text-slate-500 cursor-pointer">
                      <input type="checkbox" checked={!!c.requerido}
                        onChange={(e) => setCampo(idx, { requerido: e.target.checked })} />
                      <span>Obligatorio</span>
                    </label>
                    <button onClick={() => eliminarCampo(idx)} className="text-slate-400 hover:text-[#C24323]">
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {c.tipo === 'select' && (
                    <input value={c.opciones || ''} onChange={(e) => setCampo(idx, { opciones: e.target.value })}
                      placeholder="Opciones separadas por coma · ej: Sí, No, A veces"
                      className="w-full px-3 py-2 mt-1 font-ui text-xs bg-white rounded-lg ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:outline-none" />
                  )}
                </div>
              );
            })}
            {form.campos.length === 0 && (
              <div className="text-center py-6 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)]">
                <AlertCircle size={20} className="mx-auto text-slate-400 mb-2" />
                <p className="font-display italic text-sm text-slate-500">Sin preguntas — agregá al menos una.</p>
              </div>
            )}
          </div>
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
