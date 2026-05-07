import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/* CRUD + realtime sobre pedidos e items_pedido.
   Trae cliente y items embebidos para evitar joins manuales en la UI. */
export function usePedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('pedidos')
      .select(`
        *,
        cliente:clientes(id, nombre, telefono, notas),
        items:items_pedido(*, producto:productos(*))
      `)
      .order('fecha', { ascending: false });
    if (!error) setPedidos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    // Refresca todo el listado ante cualquier cambio en pedidos o sus items.
    const ch = supabase
      .channel('pedidos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items_pedido' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const crear = async ({ cliente_id, items, nota, creado_por }) => {
    const { data: pedido, error: e1 } = await supabase
      .from('pedidos')
      .insert([{ cliente_id, nota, creado_por }])
      .select()
      .single();
    if (e1) throw e1;
    const rows = items.map((it) => ({
      pedido_id: pedido.id,
      producto_id: it.producto_id,
      cantidad: it.cantidad,
      precio_unitario: it.precio_unitario,
    }));
    const { error: e2 } = await supabase.from('items_pedido').insert(rows);
    if (e2) throw e2;
    await fetchAll(); // refresco inmediato sin esperar realtime
    return pedido;
  };

  const cambiarEstado = async (id, nuevoEstado) => {
    // Actualización optimista: el cambio se ve al instante en la UI
    setPedidos((prev) => prev.map((p) => p.id === id ? { ...p, estado: nuevoEstado } : p));
    const { error } = await supabase.from('pedidos').update({ estado: nuevoEstado }).eq('id', id);
    if (error) { fetchAll(); throw error; } // revierte si falla
  };

  return { pedidos, loading, crear, cambiarEstado, refetch: fetchAll };
}
