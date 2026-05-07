import { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

/* Autenticación email + password.
   Soporta signIn, signUp (auto-crea perfil en `socios`) y signOut.
   Expone `socio` con el perfil ya cargado de la tabla `socios`. */
export function useAuth() {
  const [session, setSession] = useState(null);
  const [socio, setSocio] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  // Carga el perfil del socio cuando hay sesión.
  // Si no existe (primer login después de signUp), lo crea con el nombre de los metadatos.
  useEffect(() => {
    if (!session?.user?.id) { setSocio(null); return; }
    let cancel = false;

    (async () => {
      const { data } = await supabase
        .from('socios')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      if (cancel) return;

      if (data) {
        setSocio(data);
      } else {
        // primer login → crear perfil con el nombre que vino en signUp metadata
        const nombre =
          session.user.user_metadata?.nombre ||
          session.user.email?.split('@')[0] ||
          'Aleta';
        const { data: nuevo } = await supabase
          .from('socios')
          .insert([{ id: session.user.id, nombre }])
          .select()
          .single();
        if (!cancel) setSocio(nuevo);
      }
    })();

    return () => { cancel = true; };
  }, [session?.user?.id]);

  const signIn  = (email, password) => supabase.auth.signInWithPassword({ email, password });
  const signUp  = (email, password, nombre) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre } },
    });
  const signOut = () => supabase.auth.signOut();

  return { session, socio, loading, signIn, signUp, signOut };
}
