/**
 * AuditLogService — writes every medical-record read/change to an audit log.
 *
 * Satisfies:
 *   - FR-A8 (Admin can view the audit log)
 *   - Business Rule: "Every record view is written to the audit log."
 *
 * Owner: Roha Ali.
 * Used by: MedicalRecordProxy (Proxy pattern) and by any admin action that
 * touches rates, doctors, or departments.
 */
const STORAGE_KEY = 'medicore.audit_log';

class AuditLogServiceImpl {
  constructor() {
    if (AuditLogServiceImpl._instance) return AuditLogServiceImpl._instance;
    this._entries = this._load();
    AuditLogServiceImpl._instance = this;
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this._entries)); }
    catch { /* ignore */ }
  }

  /**
   * Record an audit event.
   * @param {object} evt
   * @param {string} evt.actorId   — user id performing the action
   * @param {string} evt.actorRole — role at the time of the action
   * @param {string} evt.action    — e.g. "READ_RECORD", "UPDATE_DEPARTMENT"
   * @param {string} evt.target    — id/path of the thing touched
   * @param {string} [evt.reason]  — free text (used by emergency access)
   * @param {boolean}[evt.denied]  — true when the attempt was blocked
   */
  record({ actorId, actorRole, action, target, reason = null, denied = false }) {
    const entry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      actorId,
      actorRole,
      action,
      target,
      reason,
      denied,
    };
    this._entries.push(entry);
    this._save();
    return entry;
  }

  all({ limit = 200 } = {}) {
    return this._entries.slice(-limit).reverse();
  }

  filter({ actorId, action, targetPrefix } = {}) {
    return this._entries.filter((e) =>
      (actorId     == null || e.actorId === actorId) &&
      (action      == null || e.action === action) &&
      (targetPrefix== null || (e.target && e.target.startsWith(targetPrefix)))
    );
  }

  clear() {
    this._entries = [];
    this._save();
  }
}

export const AuditLogService = new AuditLogServiceImpl();
