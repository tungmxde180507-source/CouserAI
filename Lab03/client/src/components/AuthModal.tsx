import { useState, type FormEvent } from 'react';
import type { AuthUser, UserRole } from '../types';
import { authApi } from '../api/client';
import { CloseIcon } from './Icons';

interface Props {
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: AuthUser, token: string) => void;
}

export function AuthModal({ initialMode = 'login', onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'register') {
        const res = await authApi.register({ email, name, password, role });
        onSuccess(res.user, res.token);
      } else {
        const res = await authApi.login({ email, password });
        onSuccess(res.user, res.token);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="auth-modal-title">{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close auth modal">
            <CloseIcon />
          </button>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Full Name</label>
              <input
                id="auth-name"
                className="input"
                value={name}
                placeholder="e.g. Mai Xuân Tùng"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">University Email</label>
            <input
              id="auth-email"
              type="email"
              className="input"
              value={email}
              placeholder="tungmx@fpt.edu.vn"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="input"
              value={password}
              placeholder="At least 6 characters"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-role">Account Role</label>
              <select
                id="auth-role"
                className="select"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="STUDENT">Student / Lecturer</option>
                <option value="STAFF">Facility Technician (Staff)</option>
              </select>
            </div>
          )}

          <div className="modal-footer">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setError(null);
                setMode((m) => (m === 'login' ? 'register' : 'login'));
              }}
            >
              {mode === 'login' ? 'Need an account? Sign Up' : 'Have an account? Sign In'}
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
