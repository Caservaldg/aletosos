/* ============================================================================
   HOOKS · Aletosos
   Agrupados en un solo archivo por claridad. Dividir en archivos separados
   al crecer el proyecto (src/hooks/useAuth.js, etc).
   ============================================================================ */
import { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabase';

/* ----------------------------------------------------------------------------
   useAuth · autenticación con email + password
---------------------------------------------------------------------------- */
export function useAuth() {
  const [session, setSession] = useState(null);
  const [socio, setSocio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_e, s) => setSession(s)
    );
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user?.id) { setSocio(null); return; }
    supabase.from('socios').select('*').eq('id', session.user.id).single()
      .then(({ data }) => setSocio(data));
  }, [session?.user?.id]);

  const signIn  = (email, password) => supabase.auth.signInWithPassword({ email, password });
  const signOut = () => supabase.auth.signOut();

  return { session, socio, loading, signIn, signOut };
}

/* ----------------------------------------------------------------------------
   usePedidos · CRUD + realtime
---------------------------------------------------------------------------- */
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
      .select().single();
    if (e1) throw e1;
    const rows = items.map(it => ({
      pedido_id: pedido.id,
      producto_id: it.producto_id,
      cantidad: it.cantidad,
      precio_unitario: it.precio_unitario,
    }));
    const { error: e2 } = await supabase.from('items_pedido').insert(rows);
    if (e2) throw e2;
    return pedido;
  };

  const cambiarEstado = async (id, nuevoEstado) => {
    const { error } = await supabase.from('pedidos').update({ estado: nuevoEstado }).eq('id', id);
    if (error) throw error;
  };

  return { pedidos, loading, crear, cambiarEstado, refetch: fetchAll };
}

/* ----------------------------------------------------------------------------
   useStock · productos, movimientos, alerta stock bajo
---------------------------------------------------------------------------- */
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

  const ajustar = async (producto_id, delta, motivo, socio_id) => {
    // Trae cantidad actual
    const { data: prod } = await supabase.from('productos').select('cantidad').eq('id', producto_id).single();
    const nueva = (prod?.cantidad || 0) + delta;
    if (nueva < 0) throw new Error('Stock no puede ser negativo');
    await supabase.from('productos').update({ cantidad: nueva }).eq('id', producto_id);
    await supabase.from('movimientos_stock').insert([{
      producto_id,
      tipo: delta > 0 ? 'entrada' : 'salida',
      cantidad: Math.abs(delta),
      motivo,
      socio_id,
    }]);
  };

  const stockBajo = productos.filter(p => p.cantidad < p.minimo);

  return { productos, loading, ajustar, stockBajo, refetch: fetchAll };
}

/* ----------------------------------------------------------------------------
   useTareas
---------------------------------------------------------------------------- */
export function useTareas() {
  const [tareas, setTareas] = useState([]);

  const fetchAll = useCallback(async () => {
    const { data } = await supabase
      .from('tareas')
      .select('*, responsable_socio:socios!tareas_responsable_fkey(nombre)')
      .order('created_at', { ascending: false });
    setTareas(data || []);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('tareas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tareas' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const crear = async (tarea) => supabase.from('tareas').insert([tarea]);
  const actualizar = async (id, patch) => supabase.from('tareas').update(patch).eq('id', id);

  return { tareas, crear, actualizar, refetch: fetchAll };
}

/* ----------------------------------------------------------------------------
   useClientes · con nota libre
---------------------------------------------------------------------------- */
export function useClientes() {
  const [clientes, setClientes] = useState([]);

  const fetchAll = useCallback(async () => {
    const { data } = await supabase.from('clientes').select('*').order('nombre');
    setClientes(data || []);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const guardarNota = async (id, notas) => {
    const { error } = await supabase.from('clientes').update({ notas }).eq('id', id);
    if (error) throw error;
    fetchAll();
  };

  return { clientes, guardarNota, refetch: fetchAll };
}

/* ----------------------------------------------------------------------------
   useAlertas · badge realtime
---------------------------------------------------------------------------- */
export function useAlertas(socio_id) {
  const [alertas, setAlertas] = useState([]);

  const fetchAll = useCallback(async () => {
    let q = supabase.from('alertas').select('*').eq('leida', false).order('created_at', { ascending: false });
    if (socio_id) {
      // destinatario null (general) O destinatario = yo
      q = q.or(`destinatario.is.null,destinatario.eq.${socio_id}`);
    }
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

/* ----------------------------------------------------------------------------
   useFinanzas · resumen semanal + top productos
---------------------------------------------------------------------------- */
export function useFinanzas() {
  const [resumen, setResumen] = useState(null);
  const [topProductos, setTop] = useState([]);

  useEffect(() => {
    (async () => {
      const { data: r } = await supabase.from('v_resumen_semana').select('*').single();
      setResumen(r);
      const { data: t } = await supabase.from('v_top_productos').select('*').limit(5);
      setTop(t || []);
    })();
  }, []);

  return { resumen, topProductos };
}
