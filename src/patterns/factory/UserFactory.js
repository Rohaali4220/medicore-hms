/**
 * UserFactory — FACTORY pattern (Creational).
 *
 * Problem this solves:
 *   Six different user roles land on the app after sign-in. Writing
 *   `new Admin(...)` / `new Doctor(...)` / `new Patient(...)` at every call
 *   site would (a) spread knowledge of every role's shape across the code
 *   and (b) make adding a seventh role (e.g. "Billing Officer") a search-
 *   and-replace job. The Factory centralises creation: callers pass a role
 *   name and the raw record, the factory returns the right "user object"
 *   with the methods appropriate for that role.
 *
 * Owner: Abdullah Bhatti.
 */
class BaseUser {
  constructor(record) {
    Object.assign(this, record);
  }
  isAdmin()      { return this.role === 'admin'; }
  isDoctor()     { return this.role === 'doctor'; }
  isPatient()    { return this.role === 'patient'; }
  isPharmacy()   { return this.role === 'pharmacy'; }
  isLab()        { return this.role === 'lab'; }
  isFrontDesk()  { return this.role === 'frontdesk'; }
  defaultLanding() { return '/'; }
}

class AdminUser     extends BaseUser { defaultLanding() { return '/admin/dashboard'; } }
class DoctorUser    extends BaseUser { defaultLanding() { return '/doctor/schedule'; }
  consultationFee() { return this.fee ?? 0; } }
class PatientUser   extends BaseUser { defaultLanding() { return '/patient/home'; } }
class PharmacyUser  extends BaseUser { defaultLanding() { return '/pharmacy/queue'; } }
class LabUser       extends BaseUser { defaultLanding() { return '/lab/queue'; } }
class FrontDeskUser extends BaseUser { defaultLanding() { return '/frontdesk/queue'; } }

const REGISTRY = {
  admin:     AdminUser,
  doctor:    DoctorUser,
  patient:   PatientUser,
  pharmacy:  PharmacyUser,
  lab:       LabUser,
  frontdesk: FrontDeskUser,
};

export const UserFactory = {
  /**
   * @param {object} record — raw user record (as stored in users.json or returned by auth)
   * @returns {BaseUser} the matching user object
   */
  create(record) {
    if (!record || !record.role) throw new Error('UserFactory: record.role is required');
    const Ctor = REGISTRY[record.role];
    if (!Ctor) throw new Error(`UserFactory: unknown role "${record.role}"`);
    return new Ctor(record);
  },

  /** Register a new role at runtime (e.g. "billing officer") without touching this file. */
  register(role, Ctor) {
    REGISTRY[role] = Ctor;
  },
};

// Named exports so the classes can be sub-classed by later work.
export { BaseUser, AdminUser, DoctorUser, PatientUser, PharmacyUser, LabUser, FrontDeskUser };
