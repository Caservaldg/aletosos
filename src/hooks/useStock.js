import { useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '../lib/supabase';

/* Productos activos con realtime + ajuste manual de stock. */
export function useStock() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('productos')
      .select('*')
      .eq('activo', true)
      .order('nombre');
    setProductos(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('productos-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'productos' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  // Ajusta stock con un delta (positivo = entrada, negativo = salida).
  const ajustar = async (producto_id, delta, motivo, socio_id) => {
    const prod = productos.find((p) => p.id === producto_id);
    const anterior = prod?.cantidad || 0;
    const nueva = anterior + delta;
    if (nueva < 0) throw new Error('Stock no puede ser negativo');
    // Actualización optimista
    setProductos((prev) => prev.map((p) => p.id === producto_id ? { ...p, cantidad: nueva } : p));
    const { error } = await supabase.from('productos').update({ cantidad: nueva }).eq('id', producto_id);
    if (error) { fetchAll(); throw error; }
    // Auditoría — envuelto en try/catch para que no rompa si la tabla tiene otro nombre
    try {
      await supabase.from('stock_auditoria').insert([{
        producto_id, cantidad_anterior: anterior, cantidad_nueva: nueva,
        razon: motivo, realizado_por: socio_id,
      }]);
    } catch (_) { /* silencioso */ }
  };

  // Actualiza imagen_url de un producto
  const actualizarImagen = async (producto_id, imagen_url) => {
    setProductos((prev) => prev.map((p) => p.id === producto_id ? { ...p, imagen_url } : p));
    const { error } = await supabase.from('productos').update({ imagen_url }).eq('id', producto_id);
    if (error) { fetchAll(); throw error; }
  };

  // Actualiza cualquier campo de un producto (nombre, codigo, costo, venta, minimo…)
  const actualizar = async (producto_id, patch) => {
    setProductos((prev) => prev.map((p) => p.id === producto_id ? { ...p, ...patch } : p));
    const { error } = await supabase.from('productos').update(patch).eq('id', producto_id);
    if (error) { fetchAll(); throw error; }
  };

  // Eliminar (marca como inactivo en lugar de borrar para preservar historial)
  const eliminar = async (producto_id) => {
    setProductos((prev) => prev.filter((p) => p.id !== producto_id));
    const { error } = await supabase.from('productos').update({ activo: false }).eq('id', producto_id);
    if (error) { fetchAll(); throw error; }
  };

  // Crea un producto nuevo
  const crear = async ({ codigo, nombre, descripcion, cantidad, minimo, costo, venta, imagen_url }) => {
    const { data, error } = await supabase
      .from('productos')
      .insert([{ codigo, nombre, descripcion, cantidad, minimo, costo, venta, imagen_url: imagen_url || null }])
      .select()
      .single();
    if (error) throw error;
    await fetchAll();
    return data;
  };

  const stockBajo = useMemo(
    () => productos.filter((p) => p.cantidad < p.minimo),
    [productos]
  );

  return { productos, loading, ajustar, actualizarImagen, actualizar, eliminar, crear, stockBajo, refetch: fetchAll };
}
