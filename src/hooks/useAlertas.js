import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/* Alertas no leídas, filtradas por destinatario o globales (destinatario null). */
export function useAlertas(socio_id) {
  const [alertas, setAlertas] = useState([]);

  const fetchAll = useCallback(async () => {
    let q = supabase
      .from('alertas')
      .select('*')
      .eq('leida', false)
      .order('created_at', { ascending: false });
    if (socio_id) q = q.or(`destinatario.is.null,destinatario.eq.${socio_id}`);
    const { data } = await q;
    setAlertas(data || []);
  }, [socio_id]);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('alertas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alertas' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const marcarLeida = async (id) => {
    await supabase.from('alertas').update({ leida: true }).eq('id', id);
  };

  return { alertas, count: alertas.length, marcarLeida, refetch: fetchAll };
}
