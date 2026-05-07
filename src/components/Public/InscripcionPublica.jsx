import { useEffect, useState } from 'react';
import { Calendar, MapPin, Users, Sparkles, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import Logo from '../ui/Logo';
import { fechaLarga, money } from '../../lib/utils';

const field = 'w-full px-4 py-3.5 font-ui text-[15px] rounded-xl bg-white ring-1 ring-[#E2E2DC] focus:ring-2 focus:ring-[#2B6A8F] focus:outline-none transition-all placeholder:text-slate-400';

export default function InscripcionPublica({ salidaId }) {
  const [salida, setSalida] = useState(null);
  const [loading, setLoading] = useState(true);
  const [respuestas, setRespuestas] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');
  const [conteoConfirmados, setConteoConfirmados] = useState(0);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from('salidas')
        .select('*, inscripciones(estado)')
        .eq('id', salidaId)
        .eq('activa', true)
        .single();
      if (error || !data) {
        setError('No encontramos esta salida. Puede que esté pausada o que el link no sea válido.');
      } else {
        setSalida(data);
        setConteoConfirmados(data.inscripciones?.filter((i) => i.estado === 'confirmado').length || 0);
      }
      setLoading(false);
    })();
  }, [salidaId]);

  const set = (id, v) => setRespuestas((r) => ({ ...r, [id]: v }));

  const validar = () => {
    for (const c of salida.campos) {
      if (c.requerido && !respuestas[c.id]) {
        return `Falta completar: ${c.label}`;
      }
      if (c.tipo === 'email' && respuestas[c.id] && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(respuestas[c.id])) {
        return `El email no parece válido.`;
      }
    }
    return null;
  };

  const enviar = async () => {
    const err = validar();
    if (err) { setError(err); return; }
    setEnviando(true); setError('');
    const { error } = await supabase.from('inscripciones').insert([{
      salida_id: salida.id,
      respuestas,
    }]);
    if (error) {
      setError('No pudimos guardar tu inscripción. Intentá de nuevo.');
      setEnviando(false);
    } else {
      setEnviado(true);
      setEnviando(false);
    }
  };

  /* ---------- Estados de carga / error / éxito ---------- */
  if (loading) {
    return (
      <Pantalla>
        <div className="text-center">
          <Logo size="lg" />
          <div className="font-display italic text-[#2B6A8F] mt-3">cargando…</div>
        </div>
      </Pantalla>
    );
  }

  if (error && !salida) {
    return (
      <Pantalla>
        <div className="max-w-md text-center fade-up">
          <Logo size="lg" />
          <div className="mt-8 p-6 rounded-2xl bg-white ring-1 ring-[#E2E2DC]">
            <div className="font-display italic text-2xl text-[#0A1929] leading-tight">
              Esta corriente no nos lleva a ninguna parte…
            </div>
            <p className="font-ui text-sm text-slate-500 mt-3">{error}</p>
          </div>
        </div>
      </Pantalla>
    );
  }

  if (enviado) {
    return (
      <Pantalla>
        <div className="max-w-lg w-full fade-up">
          <div className="bg-white rounded-3xl shadow-2xl shadow-[#0A1929]/10 overflow-hidden">
            {/* Banda superior con olas */}
            <div className="relative h-32 bg-gradient-to-br from-[#0F3E5C] via-[#2B6A8F] to-[#5A8CAE] overflow-hidden">
              <div className="absolute inset-0 aurora-deep opacity-50" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-white/95 flex items-center justify-center">
                  <Check size={28} className="text-[#2E7D65]" strokeWidth={3} />
                </div>
              </div>
              <Olas />
            </div>
            <div className="p-8 text-center">
              <div className="font-ui text-[10px] uppercase tracking-[0.25em] text-[#5A8CAE]">
                Inscripción recibida
              </div>
              <h1 className="font-display italic text-3xl text-[#0A1929] mt-2 leading-tight">
                Ya tenés un pie en el agua.
              </h1>
              <p className="font-ui text-[15px] text-slate-600 mt-4 leading-relaxed">
                Tu inscripción a <strong className="font-display italic">{salida.nombre}</strong> quedó registrada.
                Te llega un correo cuando confirmemos tu cupo.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 font-display italic text-[#2B6A8F] text-sm">
                <Sparkles size={14} /> avivamos la chispa de la aleta que sos
              </div>
            </div>
          </div>
        </div>
      </Pantalla>
    );
  }

  /* ---------- Formulario ---------- */
  const lleno = salida.cupo && conteoConfirmados >= salida.cupo;

  return (
    <Pantalla>
      <div className="w-full max-w-2xl fade-up">

        <div className="bg-white rounded-3xl shadow-2xl shadow-[#0A1929]/10 overflow-hidden">

          {/* Hero con olas */}
          <div className="relative h-44 bg-gradient-to-br from-[#0F3E5C] via-[#2B6A8F] to-[#5A8CAE] overflow-hidden">
            {salida.imagen_url ? (
              <img src={salida.imagen_url} alt={salida.nombre} className="absolute inset-0 w-full h-full object-cover opacity-80"
                onError={(e) => { e.target.style.display = 'none'; }} />
            ) : (
              <div className="absolute inset-0 aurora-deep opacity-60 drift" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#0A1929]/10 via-transparent to-[#0A1929]/40" />
            <div className="relative h-full p-7 flex flex-col justify-end text-white">
              <div className="font-ui text-[10px] uppercase tracking-[0.28em] text-white/70 mb-1">
                Aletosos · expedición
              </div>
              <h1 className="font-display text-3xl md:text-4xl leading-tight italic">{salida.nombre}</h1>
            </div>
            <Olas />
          </div>

          {/* Detalles */}
          <div className="px-7 pt-6 pb-2">
            <div className="flex flex-wrap gap-x-5 gap-y-2 font-ui text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={14} className="text-[#2B6A8F]" />
                {fechaLarga(salida.fecha)}{salida.hora ? ` · ${salida.hora}` : ''}
              </span>
              {salida.lugar && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-[#2B6A8F]" /> {salida.lugar}
                </span>
              )}
              {salida.cupo && (
                <span className="inline-flex items-center gap-1.5">
                  <Users size={14} className="text-[#2B6A8F]" />
                  {conteoConfirmados}/{salida.cupo} cupos
                </span>
              )}
              {salida.precio > 0 && (
                <span className="font-mono tabular text-[#0A1929] font-medium">
                  {money(salida.precio)}
                </span>
              )}
            </div>
            {salida.descripcion && (
              <p className="font-ui text-[15px] text-slate-700 leading-relaxed mt-4 pb-2 border-b border-[var(--line)]">
                {salida.descripcion}
              </p>
            )}
          </div>

          {/* Formulario */}
          {lleno ? (
            <div className="p-8 text-center">
              <div className="font-display italic text-2xl text-[#0A1929]">El cupo se completó.</div>
              <p className="font-ui text-sm text-slate-500 mt-2">Escribinos por WhatsApp para anotarte en la lista de espera.</p>
            </div>
          ) : (
            <>
              <div className="px-7 py-5 space-y-4">
                <div className="font-ui text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  Tus datos
                </div>
                {salida.campos.map((c) => (
                  <Campo key={c.id} campo={c} value={respuestas[c.id]} onChange={(v) => set(c.id, v)} />
                ))}
                {error && (
                  <div className="p-3 rounded-xl bg-[#FFF4EE] ring-1 ring-[#F6C2B0]">
                    <p className="font-ui text-sm text-[#C24323]">{error}</p>
                  </div>
                )}
              </div>

              <div className="px-7 py-5 bg-[#FAFAF7] border-t border-[var(--line)]">
                <button
                  onClick={enviar}
                  disabled={enviando}
                  className="w-full px-6 py-4 rounded-xl bg-[#0A1929] hover:bg-[#0F3E5C] text-white font-ui font-medium text-[15px] transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {enviando ? 'Enviando…' : (
                    <>Quiero inscribirme <Sparkles size={15} /></>
                  )}
                </button>
                <p className="text-center font-display italic text-xs text-slate-400 mt-3">
                  · te confirmamos por correo en breve ·
                </p>
              </div>
            </>
          )}
        </div>

        {/* Pie editorial */}
        <div className="text-center mt-8">
          <Logo size="sm" />
          <div className="font-display italic text-[#2B6A8F] text-sm mt-2">
            avivamos la chispa de la aleta que sos
          </div>
        </div>
      </div>
    </Pantalla>
  );
}

/* ---------- Pantalla base con fondo ---------- */
function Pantalla({ children }) {
  return (
    <div className="min-h-screen bg-[var(--cream)] relative overflow-hidden flex items-center justify-center px-4 py-10">
      <div className="absolute inset-0 aurora-deep opacity-30 pointer-events-none" />
      <div className="absolute inset-0 noise pointer-events-none opacity-40" />
      {/* burbujas decorativas */}
      <div className="absolute top-10 left-8 w-2 h-2 rounded-full bg-[#5A8CAE]/30 animate-pulse" />
      <div className="absolute bottom-20 right-16 w-3 h-3 rounded-full bg-[#2B6A8F]/20 animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/3 right-10 w-1.5 h-1.5 rounded-full bg-[#0F3E5C]/30 animate-pulse" style={{ animationDelay: '2s' }} />
      <div className="relative w-full flex items-center justify-center">{children}</div>
    </div>
  );
}

/* ---------- SVG de olas ---------- */
function Olas() {
  return (
    <svg className="absolute bottom-0 left-0 right-0 w-full h-8" viewBox="0 0 1200 60" preserveAspectRatio="none">
      <path d="M0,30 Q300,0 600,30 T1200,30 L1200,60 L0,60 Z" fill="white" opacity="0.95" />
      <path d="M0,40 Q300,15 600,40 T1200,40 L1200,60 L0,60 Z" fill="white" />
    </svg>
  );
}

/* ---------- Renderizado de cada campo según tipo ---------- */
function Campo({ campo, value, onChange }) {
  const opciones = (campo.opciones || '').split(',').map((s) => s.trim()).filter(Boolean);
  const placeholder = campo.requerido ? '' : 'opcional';

  if (campo.tipo === 'textarea') {
    return (
      <Wrapper campo={campo}>
        <textarea value={value || ''} onChange={(e) => onChange(e.target.value)}
          rows={3} placeholder={placeholder} className={field + ' resize-none'} />
      </Wrapper>
    );
  }
  if (campo.tipo === 'select') {
    return (
      <Wrapper campo={campo}>
        <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={field}>
          <option value="">Elegir…</option>
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </Wrapper>
    );
  }
  if (campo.tipo === 'checkbox') {
    return (
      <label className="flex items-start gap-3 p-3 rounded-xl bg-[#FAFAF7] ring-1 ring-[var(--line)] cursor-pointer hover:bg-white transition-all">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)}
          className="mt-1" />
        <span className="font-ui text-sm text-[#0A1929] flex-1">
          {campo.label} {campo.requerido && <span className="text-[#E85D3C]">*</span>}
        </span>
      </label>
    );
  }
  return (
    <Wrapper campo={campo}>
      <input type={campo.tipo} value={value || ''} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} className={field} />
    </Wrapper>
  );
}

function Wrapper({ campo, children }) {
  return (
    <div>
      <label className="block font-ui text-[12px] text-[#0A1929] mb-1.5 font-medium">
        {campo.label} {campo.requerido && <span className="text-[#E85D3C]">*</span>}
      </label>
      {children}
    </div>
  );
}
