import { useEffect, useState } from 'react';
import { Plus, Truck } from 'lucide-react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import SectionTitle from '../ui/SectionTitle';
import EmptyState from '../ui/EmptyState';
import { fechaCorta } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

export default function ProveedoresView() {
  const [proveedores, setProveedores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancel = false;
    supabase
      .from('proveedores')
      .select('*')
      .order('nombre')
      .then(({ data }) => {
        if (!cancel) {
          setProveedores(data || []);
          setLoading(false);
        }
      });
    return () => { cancel = true; };
  }, []);

  return (
    <div className="fade-up space-y-6">
      <SectionTitle
        eyebrow="Módulo 5"
        title="Proveedores"
        action={
          <Button variant="primary" disabled title="Próximamente">
            <Plus size={15} /> Nuevo proveedor
          </Button>
        }
      />
      <Card className="overflow-hidden">
        {loading ? (
          <div className="py-16 text-center font-display italic text-slate-400">Cargando…</div>
        ) : proveedores.length === 0 ? (
          <EmptyState
            icon={Truck}
            title="Sin proveedores cargados."
            hint="Pronto vas a poder agregarlos desde aquí. Por ahora podés cargarlos directo en la base."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--line)] bg-slate-50/50">
                  {['Proveedor', 'Contacto', 'Productos', 'Precio', 'Lead time', 'Última compra'].map((h) => (
                    <th key={h} className="text-left font-ui text-[11px] uppercase tracking-[0.15em] text-slate-500 px-5 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {proveedores.map((v) => (
                  <tr key={v.id} className="border-b border-[var(--line)] last:border-0 hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-4 font-display text-lg text-[#0A1929]">{v.nombre}</td>
                    <td className="px-5 py-4 font-ui text-sm text-slate-600">{v.contacto || '—'}</td>
                    <td className="px-5 py-4 font-ui text-sm text-slate-600">{v.productos_str || '—'}</td>
                    <td className="px-5 py-4 font-mono text-sm text-[#0A1929] tabular">
                      {v.precio_min || v.precio_max ? `$${v.precio_min ?? '?'}–$${v.precio_max ?? '?'}` : '—'}
                    </td>
                    <td className="px-5 py-4 font-mono text-sm text-slate-600 tabular">
                      {v.lead_dias ? `${v.lead_dias} días` : '—'}
                    </td>
                    <td className="px-5 py-4 font-ui text-sm text-slate-500">
                      {v.ultima_compra ? fechaCorta(v.ultima_compra) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
