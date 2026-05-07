import { useState } from 'react';
import { Mail, Lock, ArrowRight, User } from 'lucide-react';
import Logo from '../ui/Logo';
import Button from '../ui/Button';

export default function LoginScreen({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error } = await onSignIn(email, password);
        if (error) throw error;
      } else {
        if (!nombre.trim()) throw new Error('Contanos cómo te llamás');
        const { data, error } = await onSignUp(email, password, nombre.trim());
        if (error) throw error;
        if (!data?.session) {
          setInfo('Cuenta creada. Revisá tu mail para confirmar y luego iniciá sesión.');
          setMode('signin');
        }
      }
    } catch (err) {
      setError(err.message || 'No pudimos completar la acción.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[var(--cream)] flex items-center justify-center p-5">
      {/* Atmósfera: orbes profundos + grid sutil + grano */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full bg-[#0F3E5C] opacity-15 blur-3xl drift" />
        <div className="absolute -bottom-32 -left-32 w-[460px] h-[460px] rounded-full bg-[#2B6A8F] opacity-15 blur-3xl drift" style={{ animationDelay: '4s' }} />
        <div className="absolute inset-0 noise opacity-50" />
      </div>

      <div className="relative w-full max-w-md fade-up">
        {/* Encabezado editorial */}
        <div className="text-center mb-10">
          <div className="inline-flex justify-center mb-6">
            <Logo size="xl" />
          </div>
          <p className="font-display italic text-base text-[#2B6A8F] leading-snug max-w-sm mx-auto">
            "avivamos la chispa de la aleta que sos —<br />
            invitamos a descubrir el mundo, conectando<br />
            entorno y pasiones con productos que impulsan<br />
            aventuras reales."
          </p>
        </div>

        {/* Card del form */}
        <div className="bg-white rounded-3xl ring-1 ring-[var(--line)] p-7 shadow-sm relative overflow-hidden">
          {/* Marca de agua decorativa de la aleta */}
          <div className="absolute -top-8 -right-8 opacity-[0.04] pointer-events-none">
            <svg width="180" height="140" viewBox="0 0 40 30" fill="#0A1929" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 22 C 6 18, 12 12, 22 8 C 28 5, 34 6, 38 10 C 34 12, 30 14, 28 16 L 30 18 L 26 19 L 24 22 C 18 24, 8 25, 2 22 Z" />
              <path d="M22 8 L 26 2 L 24 11" />
            </svg>
          </div>

          <div className="relative">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-2xl text-[#0A1929]">
                {mode === 'signin' ? 'Volvé al timón' : 'Subí a bordo'}
              </h2>
            </div>
            <p className="font-ui text-sm text-slate-500 mb-6">
              {mode === 'signin'
                ? 'Ingresá con tu correo y clave de socio.'
                : 'Creá tu cuenta para empezar a navegar.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-3">
              {mode === 'signup' && (
                <div className="relative">
                  <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    autoComplete="name"
                    placeholder="Tu nombre"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    className="w-full pl-11 pr-4 py-3 font-ui text-sm rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              )}

              <div className="relative">
                <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="correo@ejemplo.co"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3 font-ui text-sm rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <div className="relative">
                <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  placeholder="contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-11 pr-4 py-3 font-ui text-sm rounded-full bg-[#FAFAF7] ring-1 ring-[var(--line)] focus:ring-[#2B6A8F] focus:bg-white focus:outline-none transition-all"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="w-full justify-center mt-2"
              >
                {loading
                  ? mode === 'signin' ? 'Entrando…' : 'Creando…'
                  : (
                    <>
                      {mode === 'signin' ? 'Entrar' : 'Crear cuenta'}
                      <ArrowRight size={15} />
                    </>
                  )}
              </Button>

              {error && (
                <p className="font-ui text-xs text-[#C24323] text-center mt-3 px-2">
                  {error}
                </p>
              )}
              {info && (
                <p className="font-ui text-xs text-[#2E7D65] text-center mt-3 px-2">
                  {info}
                </p>
              )}
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--line)] text-center">
              <button
                type="button"
                onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setInfo(''); }}
                className="font-ui text-sm text-slate-600 hover:text-[#0A1929] transition-colors"
              >
                {mode === 'signin'
                  ? <>¿Primera vez? <span className="text-[#0F3E5C] underline underline-offset-2">Crear cuenta</span></>
                  : <>¿Ya tenés cuenta? <span className="text-[#0F3E5C] underline underline-offset-2">Iniciar sesión</span></>}
              </button>
            </div>
          </div>
        </div>

        <p className="text-center font-ui text-[11px] text-slate-400 mt-6 tracking-wider uppercase">
          Aletosos · sistema operativo · v1
        </p>
      </div>
    </div>
  );
}
