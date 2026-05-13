import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export function useClientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('clientes').select('*').order('nombre');
    setClientes(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('clientes-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clientes' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const crear = async ({ nombre, telefono, email, notas }) => {
    const { data, error } = await supabase
      .from('clientes')
      .insert([{ nombre, telefono, email, notas: notas || '' }])
      .select()
      .single();
    if (error) throw error;
    await fetchAll();
    return data;
  };

  const guardarNota = async (id, notas) => {
    setClientes((prev) => prev.map((c) => c.id === id ? { ...c, notas } : c));
    const { error } = await supabase.from('clientes').update({ notas }).eq('id', id);
    if (error) { fetchAll(); throw error; }
  };

  return { clientes, loading, crear, guardarNota, refetch: fetchAll };
}
