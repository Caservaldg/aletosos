import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useTareas() {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('tareas')
      .select('*, responsable_socio:socios!tareas_responsable_fkey(id, nombre)')
      .order('created_at', { ascending: false });
    setTareas(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('tareas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tareas' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const crear = async (tarea) => {
    const { error } = await supabase.from('tareas').insert([tarea]);
    if (error) throw error;
    await fetchAll();
  };
  const actualizar = async (id, patch) => {
    // Optimista: el cambio se ve al instante
    setTareas((prev) => prev.map((t) => t.id === id ? { ...t, ...patch } : t));
    const { error } = await supabase.from('tareas').update(patch).eq('id', id);
    if (error) { fetchAll(); throw error; }
  };
  const cambiarEstado = (id, estado) => actualizar(id, { estado });

  return { tareas, loading, crear, actualizar, cambiarEstado, refetch: fetchAll };
}
