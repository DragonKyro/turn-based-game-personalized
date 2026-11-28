import { useState } from 'react';
import { signIn, signOut, useCloud } from '@/net/cloud';
import { create } from 'zustand';
import { Modal } from './bits';

export function CloudChip() {
  const { status, user, error } = useCloud();
  const [open, setOpen] = useState(false);
  const label = status === 'off' ? 'Cloud save: off' : status === 'connecting' ? 'Connecting…' : status === 'syncing' ? 'Syncing…' : status === 'error' ? 'Cloud error' : `Synced · ${user?.name ?? ''}`;
  return (
    <>
      <button className="btn small" onClick={() => setOpen(true)} title="Sync your chronicles through Google sign-in">
        ☁ {label}
      </button>
      {open && (
        <Modal onClose={() => setOpen(false)}>
          <h2 style={{ marginBottom: 8 }}>Cloud save</h2>
          <div className="col" style={{ minWidth: 'min(420px, 84vw)' }}>
            <div className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
              Sign in with Google to keep your three chronicles in sync between devices. A battle in progress stays on this device until you finish it.
            </div>
            {user ? (
              <>
                <div>
                  Signed in as <b>{user.name}</b> <span className="muted">{user.email}</span>
                </div>
                <button className="btn" onClick={() => void signOut()}>
                  Sign out
                </button>
              </>
            ) : (
              <button className="btn primary" onClick={() => void signIn()}>
                Sign in with Google
              </button>
            )}
            {error && <div style={{ color: '#ff9a8a', fontSize: 13 }}>{error}</div>}
          </div>
          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 12 }}>
            <button className="btn" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

/** Promise-based "which save?" prompt used when cloud and device disagree. */
interface ChoiceState {
  open: { local: string; remote: string; resolve: (v: 'local' | 'remote') => void } | null;
}
export const useSaveChoice = create<ChoiceState>(() => ({ open: null }));

export function askWhichSave(local: string, remote: string): Promise<'local' | 'remote'> {
  return new Promise((resolve) => useSaveChoice.setState({ open: { local, remote, resolve } }));
}

export function SaveChoiceHost() {
  const open = useSaveChoice((s) => s.open);
  if (!open) return null;
  const pick = (v: 'local' | 'remote') => {
    useSaveChoice.setState({ open: null });
    open.resolve(v);
  };
  return (
    <Modal>
      <h2 style={{ marginBottom: 8 }}>Two saves found</h2>
      <div className="muted" style={{ marginBottom: 12, fontSize: 14 }}>This Google account already has Oath of Thorns progress, and this device has different progress. Which do you want to keep?</div>
      <div className="col">
        <button className="btn" onClick={() => pick('remote')}>
          Keep the cloud save <span className="muted">— {open.remote}</span>
        </button>
        <button className="btn" onClick={() => pick('local')}>
          Keep this device's save <span className="muted">— {open.local}</span>
        </button>
      </div>
    </Modal>
  );
}
