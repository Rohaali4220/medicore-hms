/**
 * MedicalRecordProxy — PROXY design pattern (Structural).
 *
 * Problem this solves:
 *   Six portals share one Medical Record store. Every portal must check "is this
 *   role allowed to read/write THIS record?" and the Admin must be able to audit
 *   every access later. Scattering that check inside every service method would
 *   (a) duplicate the role rules in six places and (b) couple business logic to
 *   access control. The Proxy wraps the real MedicalRecordService, intercepts
 *   every read/write, checks the SessionManager's role against a role map, calls
 *   AuditLogService on every outcome (allowed OR denied), then forwards the call.
 *
 * Owner: Roha Ali. Satisfies:
 *   - Business Rule: "Medical records are visible only to authorised roles;
 *                     emergency access is allowed but logged and reviewed."
 *   - Business Rule: "Every record view is written to the audit log."
 *   - FR-A4 (admin viewing a record is logged).
 *   - FR-A8 (audit log).
 *
 * The real MedicalRecordService lives in src/services/MedicalRecordService.js
 * and is added by Abdul Raffay (Doctor/Lab) and Abdullah Safdar (Patient) as
 * they build their portals. This Proxy does NOT depend on its concrete shape;
 * it forwards whatever methods are called.
 */
import { SessionManager } from '../../services/SessionManager.js';
import { AuditLogService } from '../../services/AuditLogService.js';

const DEFAULT_PERMISSIONS = {
  read:  ['admin', 'doctor', 'patient', 'pharmacy', 'lab', 'frontdesk'],
  write: ['admin', 'doctor'],
};

export function createMedicalRecordProxy(realService, {
  permissions = DEFAULT_PERMISSIONS,
  allowEmergency = true,
} = {}) {
  function check(action, targetId, { emergencyReason = null } = {}) {
    const user = SessionManager.getUser();
    const role = SessionManager.getRole();
    const base = {
      actorId: user?.id ?? 'anonymous',
      actorRole: role ?? 'anonymous',
      target: `medical_record/${targetId}`,
    };

    const roles = permissions[action] ?? [];
    const permitted = role && roles.includes(role);

    // Emergency access: any signed-in staff can read with a stated reason,
    // but the access is loudly recorded for later review.
    if (!permitted && action === 'read' && allowEmergency && emergencyReason && role) {
      AuditLogService.record({
        ...base,
        action: `EMERGENCY_READ_RECORD`,
        reason: emergencyReason,
      });
      return;
    }

    AuditLogService.record({
      ...base,
      action: `${action.toUpperCase()}_RECORD`,
      reason: emergencyReason,
      denied: !permitted,
    });

    if (!permitted) {
      const err = new Error(`Access denied: role "${role ?? 'anonymous'}" may not ${action} medical records.`);
      err.code = 'ACCESS_DENIED';
      throw err;
    }
  }

  return {
    read(id, opts) {
      check('read', id, opts);
      return realService.read(id);
    },
    write(id, data) {
      check('write', id);
      return realService.write(id, data);
    },
    // Forward anything else untouched (list, search, …) but still log the attempt
    // as a generic access so admins see WHO looked at WHAT.
    __forward(method, id, ...rest) {
      check('read', id);
      return realService[method](id, ...rest);
    },
  };
}
