import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { enviarEmail, plantillaConfirmacion } from '../lib/email';

/* Campos por defecto para una salida nueva */
export const CAMPOS_DEFAULT = [
  { id: 'nombre',         tipo: 'text',     label: 'Nombre completo',                requerido: true  },
  { id: 'identificacion', tipo: 'text',     label: 'Número de identificación',       requerido: true  },
  { id: 'email',          tipo: 'email',    label: 'Correo electrónico',             requerido: true  },
  { id: 'telefono',       tipo: 'tel',      label: 'Teléfono / WhatsApp',            requerido: true  },
  { id: 'edad',           tipo: 'number',   label: 'Edad',                           requerido: true  },
  { id: 'profesion',      tipo: 'text',     label: 'Profesión / Ocupación',          requerido: false },
  { id: 'eps',            tipo: 'text',     label: 'EPS',                            requerido: true  },
  { id: 'alergias',       tipo: 'textarea', label: 'Alergias o condiciones médicas', requerido: false },
];

export function useSalidas() {
  const [salidas, setSalidas] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('salidas')
      .select('*, inscripciones(id, estado)')
      .order('fecha', { ascending: true });
    setSalidas(data || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
    const ch = supabase
      .channel('salidas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'salidas' }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inscripciones' }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll]);

  const crear = async (datos, socio_id) => {
    const { data, error } = await supabase
      .from('salidas')
      .insert([{ ...datos, socio_id, campos: datos.campos || CAMPOS_DEFAULT }])
      .select()
      .single();
    if (error) throw error;
    await fetchAll();
    return data;
  };

  const actualizar = async (id, datos) => {
    const { error } = await supabase.from('salidas').update(datos).eq('id', id);
    if (error) throw error;
    await fetchAll();
  };

  const eliminar = async (id) => {
    const { error } = await supabase.from('salidas').delete().eq('id', id);
    if (error) throw error;
    await fetchAll();
  };

  return { salidas, loading, crear, actualizar, eliminar, refetch: fetchAll };
}

/* Hook separado para gestionar inscripciones de una salida */
export function useInscripciones(salidaId) {
  const [inscripciones, setInscripciones] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    if (!salidaId) return;
    setLoading(true);
    const { data } = await supabase
      .from('inscripciones')
      .select('*')
      .eq('salida_id', salidaId)
      .order('fecha_creacion', { ascending: false });
    setInscripciones(data || []);
    setLoading(false);
  }, [salidaId]);

  useEffect(() => {
    fetchAll();
    if (!salidaId) return;
    const ch = supabase
      .channel(`inscripciones-${salidaId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'inscripciones',
        filter: `salida_id=eq.${salidaId}`,
      }, fetchAll)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [fetchAll, salidaId]);

  const cambiarEstado = async (id, nuevoEstado, salida) => {
    setInscripciones((prev) => prev.map((i) => i.id === id ? { ...i, estado: nuevoEstado } : i));
    const { error } = await supabase.from('inscripciones').update({ estado: nuevoEstado }).eq('id', id);
    if (error) { fetchAll(); throw error; }

    // Si se confirma, mandar mail
    if (nuevoEstado === 'confirmado' && salida) {
      const insc = inscripciones.find((i) => i.id === id);
      const email = insc?.respuestas?.email;
      const nombre = insc?.respuestas?.nombre || 'aleta';
      if (email) {
        await enviarEmail({
          to: email,
          subject: `Confirmación · ${salida.nombre}`,
          html: plantillaConfirmacion({ nombre, salida }),
        });
      }
    }
  };

  return { inscripciones, loading, cambiarEstado, refetch: fetchAll };
}
