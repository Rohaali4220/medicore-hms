/**
 * SessionManager — Singleton
 *
 * Holds the currently signed-in user for the whole app.
 * Only one session can exist at a time; every portal reads from the same source.
 *
 * NOTE: the full Singleton DataStore is Abdullah Bhatti's deliverable. This is the
 * minimum session surface Roha's RoleGuard and MedicalRecordProxy depend on; Bhatti
 * can extend or replace the backing store in his commits without breaking this API.
 */
const STORAGE_KEY = 'medicore.session';

class SessionManagerImpl {
  constructor() {
    if (SessionManagerImpl._instance) return SessionManagerImpl._instance;
    this._user = this._load();
    SessionManagerImpl._instance = this;
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  _save() {
    try {
      if (this._user) localStorage.setItem(STORAGE_KEY, JSON.stringify(this._user));
      else localStorage.removeItem(STORAGE_KEY);
    } catch { /* storage full or disabled */ }
  }

  signIn(user) {
    // user = { id, name, role: 'admin' | 'doctor' | 'patient' | 'pharmacy' | 'lab' | 'frontdesk' }
    this._user = user;
    this._save();
  }

  signOut() {
    this._user = null;
    this._save();
  }

  getUser() {
    return this._user;
  }

  getRole() {
    return this._user?.role ?? null;
  }

  isSignedIn() {
    return !!this._user;
  }
}

export const SessionManager = new SessionManagerImpl();
