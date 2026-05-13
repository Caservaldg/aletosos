import { useState } from 'react';
import { AlertTriangle, Package, Edit2, Plus } from 'lucide-react';
import Card from '../ui/Card';
import Chip from '../ui/Chip';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import EditarProductoModal from './EditarProductoModal';
import NuevoProductoModal from './NuevoProductoModal';
import { money } from '../../lib/utils';

export default function InventarioView({ productos = [], ajustar, actualizarImagen, actualizar, eliminar, crear, socioId }) {
  const [editando, setEditando] = useState(null);
  const [nuevoOpen, setNuevoOpen] = useState(false);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 2"
        title="Inventario"
        action={<Button variant="primary" onClick={() => setNuevoOpen(true)}><Plus size={15} /> Nuevo producto</Button>}
      />

      {productos.length === 0 ? (
        <Card>
          <EmptyState
            icon={Package}
            title="Aún no hay productos cargados."
            hint="Cargalos desde la base de datos o pedile a tu socio que ejecute el seed inicial."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
          {productos.map((p) => {
            const bajo = p.cantidad < p.minimo;
            const pct = Math.min(100, (p.cantidad / Math.max(1, p.minimo * 2)) * 100);
            const margen = p.venta > 0 ? Math.round(((p.venta - p.costo) / p.venta) * 100) : 0;
            return (
              <Card key={p.id} className={`p-0 overflow-hidden ${bajo ? 'ring-[#F6C2B0]' : ''}`}>
                {/* Imagen del producto */}
                <div className="relative h-36 bg-slate-100">
                  {p.imagen_url ? (
                    <img
                      src={p.imagen_url}
                      alt={p.nombre}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.parentElement.classList.add('no-img'); e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-[#EEF3F8]">
                      <Package size={32} className="text-[#2B6A8F]/30" />
                    </div>
                  )}
                  <button
                    onClick={() => setEditando(p)}
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center hover:bg-white transition-all"
                    title="Editar producto"
                  >
                    <Edit2 size={13} className="text-[#0A1929]" />
                  </button>
                  {bajo && (
                    <div className="absolute bottom-2 left-2">
                      <Chip tone="spark"><AlertTriangle size={11} /> Stock bajo</Chip>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between mb-4 gap-2">
                    <div className="min-w-0">
                      <div className="font-display text-xl text-[#0A1929] truncate">{p.nombre}</div>
                      <div className="font-mono text-xs text-slate-500 mt-0.5">{p.codigo || p.id.slice(0, 8)}</div>
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-display text-4xl text-[#0A1929] tabular">{p.cantidad}</span>
                    <span className="font-ui text-sm text-slate-500">unidades · mín {p.minimo}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div
                      className={`h-full rounded-full transition-all ${bajo ? 'bg-[#E85D3C]' : 'bg-[#0F3E5C]'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-4 border-t border-[var(--line)]">
                    <div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Costo</div>
                      <div className="font-mono text-sm text-slate-700 tabular mt-0.5">{money(p.costo)}</div>
                    </div>
                    <div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Venta</div>
                      <div className="font-mono text-sm text-[#0A1929] tabular mt-0.5">{money(p.venta)}</div>
                    </div>
                    <div>
                      <div className="font-ui text-[10px] uppercase tracking-wider text-slate-500">Margen</div>
                      <div className="font-mono text-sm text-[#2E7D65] tabular mt-0.5">{margen}%</div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <EditarProductoModal
        producto={editando}
        onClose={() => setEditando(null)}
        onActualizar={actualizar}
        onAjustarStock={ajustar}
        onEliminar={eliminar}
        socioId={socioId}
      />

      <NuevoProductoModal
        open={nuevoOpen}
        onClose={() => setNuevoOpen(false)}
        onCrear={crear}
      />
    </div>
  );
}
