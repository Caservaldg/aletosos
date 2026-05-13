import { useState } from 'react';
import { Plus, Clock, CheckCircle2, CheckSquare } from 'lucide-react';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import Card from '../ui/Card';
import TareaCard from './TareaCard';
import NuevaTareaModal from './NuevaTareaModal';
import { ESTADOS_TAREA } from '../../lib/utils';

export default function TareasView({ tareas = [], socios = [], onCrear, onCambiarEstado, socioId }) {
  const [abrir, setAbrir] = useState(false);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 3"
        title="Tareas"
        action={
          <Button variant="primary" onClick={() => setAbrir(true)}>
            <Plus size={15} /> Nueva tarea
          </Button>
        }
      />

      {tareas.length === 0 ? (
        <Card>
          <EmptyState
            icon={CheckSquare}
            title="Sin tareas todavía."
            hint="Las tareas son el pulso del taller. Empezá por la más urgente."
            action={
              <Button variant="primary" onClick={() => setAbrir(true)}>
                <Plus size={15} /> Crear primera tarea
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {ESTADOS_TAREA.map((estado) => {
            const lista = tareas.filter((t) => t.estado === estado);
            return (
              <div key={estado}>
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    {estado === 'Pendiente' && <Clock size={15} className="text-slate-500" />}
                    {estado === 'En progreso' && <div className="w-3.5 h-3.5 rounded-full border-2 border-[#0F3E5C]" />}
                    {estado === 'Completada' && <CheckCircle2 size={15} className="text-[#2E7D65]" />}
                    <span className="font-ui text-sm font-semibold text-[#0A1929]">{estado}</span>
                    <span className="font-mono text-xs text-slate-500">{lista.length}</span>
                  </div>
                  <button
                    onClick={() => setAbrir(true)}
                    className="text-slate-400 hover:text-[#0A1929]"
                    title="Nueva tarea"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <div className="space-y-2 bg-slate-50/50 rounded-2xl p-2 min-h-[200px]">
                  {lista.length === 0 ? (
                    <p className="font-display italic text-sm text-slate-400 text-center py-8">
                      vacío
                    </p>
                  ) : (
                    lista.map((t) => <TareaCard key={t.id} t={t} onCambiarEstado={onCambiarEstado} />)
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <NuevaTareaModal
        open={abrir}
        onClose={() => setAbrir(false)}
        onSubmit={onCrear}
        socios={socios}
        creadoPor={socioId}
      />
    </div>
  );
}
