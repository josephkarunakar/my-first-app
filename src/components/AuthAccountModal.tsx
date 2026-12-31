import React, { useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Loader2,
  LogIn,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAutoPool } from '../store/AutoPoolContext';

interface AuthAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthAccountModal: React.FC<AuthAccountModalProps> = ({ isOpen, onClose }) => {
  const {
    authUser,
    cloudSynced,
    cloudStatusNote,
    signInWithGoogle,
    signOutUser,
    seedCloudData,
  } = useAutoPool();

  const [busy, setBusy] = useState<'login' | 'seed' | 'logout' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLogin = async () => {
    setBusy('login');
    setLocalError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Google sign-in was cancelled.');
    } finally {
      setBusy(null);
    }
  };

  const handleSeed = async () => {
    setBusy('seed');
    setLocalError(null);
    try {
      await seedCloudData();
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to sync sample data.');
    } finally {
      setBusy(null);
    }
  };

  const handleLogout = async () => {
    setBusy('logout');
    try {
      await signOutUser();
      onClose();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B192C]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#059669] flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 id="auth-modal-title" className="text-sm font-extrabold text-[#0B192C]">
                Cloud Account &amp; Role Access
              </h2>
              <p className="text-[11px] text-[#64748B]">Firebase Auth &amp; Firestore Live Sync</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-1.5 rounded-lg text-[#64748B] hover:bg-[#E2E8F0]/60 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {authUser ? (
            <>
              <div className="flex items-center gap-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName}
                    className="w-11 h-11 rounded-full object-cover border border-[#E2E8F0]"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#0B192C] text-white flex items-center justify-center text-sm font-extrabold shrink-0">
                    {authUser.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-extrabold text-[#0B192C] truncate">
                    {authUser.displayName}
                  </div>
                  <div className="text-xs text-[#64748B] truncate">{authUser.email}</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#ECFDF5] border border-[#A7F3D0] text-[10px] font-bold uppercase text-[#059669]">
                      Role: {authUser.role}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B]">
                      {cloudSynced ? 'Firestore Live' : 'Ready to Sync'}
                    </span>
                  </div>
                </div>
              </div>

              {cloudStatusNote && (
                <div className="flex items-center gap-2 text-xs text-[#065F46] bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-3.5 py-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                  <span>{cloudStatusNote}</span>
                </div>
              )}

              {authUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={busy !== null}
                  className="w-full h-11 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {busy === 'seed' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CloudUpload className="w-4 h-4" />
                  )}
                  Sync / Seed Sample Pools to Cloud Firestore
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={busy !== null}
                className="w-full h-10 bg-white border border-[#E2E8F0] hover:border-[#BA1A1A] hover:text-[#BA1A1A] text-[#0B192C] text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <div className="space-y-2 text-center">
                <h3 className="text-base font-extrabold text-[#0B192C]">
                  Sign in with Google
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Sync buyer pools, dealer bids, VIN/PDI checklists, wishlists, and notifications
                  in real time across devices using your Google account.
                </p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3.5 text-xs space-y-1.5 text-[#44474C]">
                <div className="font-bold text-[#0B192C]">Role-Based Access Rules</div>
                <p>
                  • Verified Operations Admin account unlocks full pool quoting, cloud seeding,
                  refund approvals, and cross-buyer VIN management.
                </p>
                <p>
                  • Buyer accounts can lock slots, save wishlists, view their own bookings/PDI
                  status, and receive live deal notifications.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogin}
                disabled={busy !== null}
                className="w-full h-11 bg-[#0B192C] hover:bg-[#162B47] text-white text-xs font-bold rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy === 'login' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                Continue with Google
              </button>

              <p className="text-[11px] text-[#64748B] text-center">
                You can also keep exploring in local preview mode without signing in.
              </p>
            </>
          )}

          {localError && (
            <p className="text-xs font-semibold text-[#BA1A1A] bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {localError}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
