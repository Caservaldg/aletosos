import { useState } from 'react';
import { Check, X, Mail, Phone, Calendar, MapPin, Users, Download, AlertCircle } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Chip from '../ui/Chip';
import { useInscripciones } from '../../hooks/useSalidas';
import { fechaCorta } from '../../lib/utils';

const ESTADOS = {
  pendiente:  { label: 'Pendiente',  bg: 'bg-[#FFF4EE]', tx: 'text-[#C24323]', dot: 'bg-[#E85D3C]', ring: 'ring-[#F6C2B0]' },
  confirmado: { label: 'Confirmado', bg: 'bg-[#EEF5F1]', tx: 'text-[#2E7D65]', dot: 'bg-[#2E7D65]', ring: 'ring-[#BFD9CB]' },
  cancelado:  { label: 'Cancelado',  bg: 'bg-slate-100', tx: 'text-slate-500', dot: 'bg-slate-400', ring: 'ring-slate-200' },
};

export default function SalidaDetalleModal({ salida, onClose }) {
  const { inscripciones, cambiarEstado } = useInscripciones(salida?.id);
  const [filtro, setFiltro] = useState('todos');
  const [expandido, setExpandido] = useState(null);
  const [enviando, setEnviando] = useState(null);

  if (!salida) return null;

  const filtradas = filtro === 'todos' ? inscripciones : inscripciones.filter((i) => i.estado === filtro);
  const conteo = {
    todos: inscripciones.length,
    pendiente: inscripciones.filter((i) => i.estado === 'pendiente').length,
    confirmado: inscripciones.filter((i) => i.estado === 'confirmado').length,
    cancelado: inscripciones.filter((i) => i.estado === 'cancelado').length,
  };

  const handleCambio = async (id, estado) => {
    setEnviando(id);
    try {
      await cambiarEstado(id, estado, salida);
    } catch (e) {
      alert(e.message);
    } finally {
      setEnviando(null);
    }
  };

  const exportarCSV = () => {
    const headers = ['Estado', 'Fecha inscripción', ...salida.campos.map((c) => c.label)];
    const filas = inscripciones.map((i) => [
      i.estado,
      new Date(i.fecha_creacion).toLocaleString('es-CO'),
      ...salida.campos.map((c) => (i.respuestas?.[c.id] ?? '').toString().replace(/"/g, '""')),
    ]);
    const csv = [headers, ...filas].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${salida.nombre.replace(/\s+/g, '_')}_inscriptos.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={!!salida}
      onClose={onClose}
      eyebrow="Inscriptos"
      title={salida.nombre}
      maxW="lg:max-w-3xl"
      footer={
        <>
          <Button variant="secondary" onClick={exportarCSV} disabled={!inscripciones.length}>
            <Download size={13} /> Exportar CSV
          </Button>
          <Button variant="ghost" onClick={onClose}>Cerrar</Button>
        </>
      }
    >
      <div className="space-y-5">
        {/* Info de la salida */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-ui text-slate-600">
          <span className="inline-flex items-center gap-1.5"><Calendar size={13} /> {fechaCorta(salida.fecha)}{salida.hora ? ` · ${salida.hora}` : ''}</span>
          {salida.lugar && <span className="inline-flex items-center gap-1.5"><MapPin size={13} /> {salida.lugar}</span>}
          {salida.cupo && <span className="inline-flex items-center gap-1.5"><Users size={13} /> Cupo {salida.cupo}</span>}
        </div>

        {/* Filtros */}
        <div className="flex gap-1.5 flex-wrap">
          {['todos', 'pendiente', 'confirmado', 'cancelado'].map((f) => (
            <button key={f} onClick={() => setFiltro(f)}
              className={`px-3 py-1.5 rounded-full font-ui text-xs transition-all ${
                filtro === f
                  ? 'bg-[#0A1929] text-white'
                  : 'bg-[#FAFAF7] text-slate-600 ring-1 ring-[var(--line)] hover:bg-white'
              }`}>
              {f.charAt(0).toUpperCase() + f.slice(1)} <span className="opacity-60 ml-1 tabular">{conteo[f]}</span>
            </button>
          ))}
        </div>

        {/* Lista */}
        {filtradas.length === 0 ? (
          <div className="text-center py-10 rounded-xl bg-[#FAFAF7] ring-1 ring-dashed ring-[var(--line)]">
            <AlertCircle size={22} className="mx-auto text-slate-400 mb-2" />
            <p className="font-display italic text-base text-slate-500">
              {inscripciones.length === 0 ? 'Aún no hay inscriptos. Compartí el link para que empiecen.' : 'Sin resultados con este filtro.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtradas.map((i) => {
              const est = ESTADOS[i.estado] || ESTADOS.pendiente;
              const r = i.respuestas || {};
              const isExp = expandido === i.id;
              return (
                <div key={i.id} className="rounded-xl bg-white ring-1 ring-[var(--line)] overflow-hidden">
                  <div className="p-4 flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display text-base text-[#0A1929]">{r.nombre || '—'}</span>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-ui rounded-full ring-1 ring-inset ${est.bg} ${est.tx} ${est.ring}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${est.dot}`} />
                          {est.label}
                        </span>
                      </div>
                      <div className="font-mono text-xs text-slate-500 mt-1 flex flex-wrap gap-3">
                        {r.email && <span className="inline-flex items-center gap-1"><Mail size={10} /> {r.email}</span>}
                        {r.telefono && <span className="inline-flex items-center gap-1"><Phone size={10} /> {r.telefono}</span>}
                      </div>
                      <button onClick={() => setExpandido(isExp ? null : i.id)}
                        className="font-ui text-xs text-[#2B6A8F] hover:text-[#0F3E5C] mt-2">
                        {isExp ? 'Ocultar respuestas' : 'Ver todas las respuestas'}
                      </button>
                      {isExp && (
                        <div className="mt-3 pt-3 border-t border-[var(--line)] grid grid-cols-1 md:grid-cols-2 gap-3">
                          {salida.campos.map((c) => (
                            <div key={c.id}>
                              <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">{c.label}</div>
                              <div className="font-ui text-sm text-[#0A1929] mt-0.5 break-words">
                                {r[c.id] || <span className="text-slate-300">—</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {i.estado !== 'confirmado' && (
                        <button onClick={() => handleCambio(i.id, 'confirmado')}
                          disabled={enviando === i.id}
                          className="w-8 h-8 rounded-full bg-[#EEF5F1] text-[#2E7D65] hover:bg-[#2E7D65] hover:text-white flex items-center justify-center transition-all disabled:opacity-50"
                          title="Confirmar y enviar email">
                          <Check size={14} />
                        </button>
                      )}
                      {i.estado !== 'cancelado' && (
                        <button onClick={() => handleCambio(i.id, 'cancelado')}
                          disabled={enviando === i.id}
                          className="w-8 h-8 rounded-full bg-[#FFF4EE] text-[#C24323] hover:bg-[#C24323] hover:text-white flex items-center justify-center transition-all disabled:opacity-50"
                          title="Cancelar inscripción">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
