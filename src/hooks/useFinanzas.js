import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { serieSemanal } from '../lib/utils';

/* Resumen y top productos vienen de las vistas SQL.
   Transacciones se traen completas para construir la serie semanal en cliente. */
export function useFinanzas() {
  const [resumen, setResumen] = useState(null);
  const [topProductos, setTop] = useState([]);
  const [transacciones, setTransacciones] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [r, t, tx] = await Promise.all([
      supabase.from('v_resumen_semana').select('*').maybeSingle(),
      supabase.from('v_top_productos').select('*').limit(5),
      supabase
        .from('transacciones')
        .select('*')
        .order('fecha', { ascending: false })
        .limit(100),
    ]);
    setResumen(r.data || { ingresos: 0, egresos: 0, margen: 0 });
    setTop(t.data || []);
    setTransacciones(tx.data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('transacciones-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transacciones' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const semana = serieSemanal(transacciones);

  return { resumen, topProductos, transacciones, semana, loading, refetch: fetchAll };
}
