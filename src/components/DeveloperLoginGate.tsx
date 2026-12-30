import React, { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';

const DEV_CREDENTIALS_SHA256 =
  '52bb23cf4653fc8e608e89a715c8bc6aab754f5581cb65fa497886a9e64943db';

const MAX_ATTEMPTS_BEFORE_COOLDOWN = 5;
const COOLDOWN_SECONDS = 10;

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

interface DeveloperLoginGateProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export const DeveloperLoginGate: React.FC<DeveloperLoginGateProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownLeft]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooldownLeft > 0 || isChecking) return;

    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser || !password) {
      setError('Ingresa tu usuario y contraseña para continuar.');
      return;
    }

    setIsChecking(true);
    setError(null);
    try {
      const digest = await sha256Hex(`${cleanUser}:${password}`);
      if (digest === DEV_CREDENTIALS_SHA256) {
        setFailedAttempts(0);
        setPassword('');
        onSuccess();
        return;
      }

      const nextFailed = failedAttempts + 1;
      setFailedAttempts(nextFailed);
      setPassword('');
      if (nextFailed >= MAX_ATTEMPTS_BEFORE_COOLDOWN) {
        setCooldownLeft(COOLDOWN_SECONDS);
        setFailedAttempts(0);
        setError(
          `Demasiados intentos fallidos. Espera ${COOLDOWN_SECONDS} segundos para volver a intentar.`
        );
      } else {
        setError(
          `Usuario o contraseña incorrectos (${MAX_ATTEMPTS_BEFORE_COOLDOWN - nextFailed} intentos restantes antes de pausa breve).`
        );
      }
    } catch {
      setError('No se pudo validar el acceso en este navegador.');
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
            Acceso restringido · Estudio de autoría
          </p>
          <h2 className="text-2xl font-bold text-stone-900">Portal del desarrollador</h2>
          <p className="text-xs text-stone-600">
            Inicia sesión para editar guiones, imágenes, videos narrados, cobertura visual y juegos personalizados.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="dev-username" className="text-xs font-semibold text-stone-700 block">
              Usuario
            </label>
            <input
              id="dev-username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={cooldownLeft > 0 || isChecking}
              placeholder="Ingresa tu usuario"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-700/30 focus:border-amber-700 disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="dev-password" className="text-xs font-semibold text-stone-700 block">
              Contraseña
            </label>
            <div className="relative">
              <input
                id="dev-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={cooldownLeft > 0 || isChecking}
                placeholder="Ingresa tu contraseña"
                className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-[#FAF9F6] border border-stone-200 rounded-xl text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-700/30 focus:border-amber-700 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="p-1.5 text-stone-500 hover:text-stone-900 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900 flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={cooldownLeft > 0 || isChecking}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {cooldownLeft > 0
                ? `Espera ${cooldownLeft}s...`
                : isChecking
                ? 'Verificando...'
                : 'Entrar al estudio'}
            </span>
          </button>
        </form>

        <div className="pt-4 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 font-semibold text-stone-600 hover:text-stone-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Volver a estudiante</span>
          </button>
          <span className="text-[11px] text-stone-400">Sesión en memoria local</span>
        </div>
      </div>
    </section>
  );
};
