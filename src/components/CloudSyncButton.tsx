import React, { useEffect, useRef, useState } from 'react';
import { Cloud, CloudOff, Loader2, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useFirebase } from './FirebaseProvider';

interface CloudSyncButtonProps {
  isCloudConnected: boolean;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  onSyncNow: () => Promise<void>;
}

export const CloudSyncButton: React.FC<CloudSyncButtonProps> = ({
  isCloudConnected,
  isSyncing,
  lastSyncedAt,
  syncError,
  onSyncNow,
}) => {
  const { user, isAdmin, isSigningIn, authError, signInWithGoogle, signOutUser } = useFirebase();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (ev: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(ev.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onClickOutside);
    return () => window.removeEventListener('mousedown', onClickOutside);
  }, [open]);

  if (!user) {
    return (
      <div className="relative" ref={rootRef}>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          disabled={isSigningIn}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-stone-200 bg-white text-stone-700 hover:border-amber-600 hover:text-amber-900 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
        >
          {isSigningIn ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LogIn className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">Conectar nube</span>
        </button>
        {authError && (
          <div className="absolute right-0 mt-2 w-64 p-2.5 text-[11px] text-red-800 bg-red-50 border border-red-200 rounded-xl shadow-md z-50">
            {authError}
          </div>
        )}
      </div>
    );
  }

  const formattedTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
          syncError
            ? 'border-red-200 bg-red-50 text-red-800'
            : isCloudConnected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
              : 'border-stone-200 bg-white text-stone-700'
        }`}
      >
        {isSyncing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : syncError ? (
          <CloudOff className="w-3.5 h-3.5" />
        ) : (
          <Cloud className="w-3.5 h-3.5" />
        )}
        <span className="hidden sm:inline max-w-[120px] truncate">
          {user.displayName?.split(' ')[0] || 'Nube'}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-white border border-stone-200 rounded-2xl shadow-lg p-3 space-y-2.5 z-50">
          <div className="flex items-center gap-2.5 border-b border-stone-100 pb-2.5">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Usuario'}
                className="w-8 h-8 rounded-full border border-stone-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold text-stone-900 truncate">
                {user.displayName || 'Usuario'}
              </div>
              <div className="text-[10.5px] text-stone-500 truncate">{user.email}</div>
            </div>
          </div>

          <div className="text-[11px] text-stone-600 flex items-center justify-between gap-2">
            <span>{isAdmin ? 'Rol nube: Admin' : 'Rol nube: Estudiante'}</span>
            {formattedTime && <span className="font-mono text-[10px] text-stone-400">{formattedTime}</span>}
          </div>

          {syncError && (
            <div className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-2 py-1.5">
              {syncError}
            </div>
          )}

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={isSyncing}
              onClick={() => void onSyncNow()}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg bg-amber-700 text-white hover:bg-amber-800 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>Sincronizar</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                void signOutUser();
              }}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
