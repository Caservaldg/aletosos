import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

/* Lista de socios — para asignar tareas, mostrar avatares, etc. */
export function useSocios() {
  const [socios, setSocios] = useState([]);

  useEffect(() => {
    let cancel = false;
    supabase
      .from('socios')
      .select('id, nombre, color_hex')
      .order('nombre')
      .then(({ data }) => { if (!cancel) setSocios(data || []); });
    return () => { cancel = true; };
  }, []);

  return { socios };
}
