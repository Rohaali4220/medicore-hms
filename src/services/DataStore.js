/**
 * DataStore — the app's central in-memory source of truth (Singleton).
 *
 * Why this exists (and why one):
 *   Six portals need to see the same data. Scattering caches across portals
 *   produces drift ("the Doctor's appointment list says 3, the Admin's says 4")
 *   and would not survive a tab reload. The DataStore collects every
 *   repository under one roof, exposes a single `get(name)` to the UI, and
 *   persists all changes through the repository layer. ONE instance means one
 *   version of the truth at a time.
 *
 * It wraps Safdar's repositories. Any portal that already uses the repositories
 * directly keeps working — this is a convenience facade plus the formal
 * Singleton anchor the test questions ask about.
 *
 * Owner: Abdullah Bhatti.
 */
import {
  PatientRepository, AppointmentRepository, BillRepository,
  PrescriptionRepository, LabTestRepository, InsuranceRepository,
} from '../repositories/index.js';

class DataStoreImpl {
  constructor() {
    if (DataStoreImpl._instance) return DataStoreImpl._instance;
    this._repos = {
      patients:      PatientRepository,
      appointments:  AppointmentRepository,
      bills:         BillRepository,
      prescriptions: PrescriptionRepository,
      labTests:      LabTestRepository,
      insurance:     InsuranceRepository,
    };
    DataStoreImpl._instance = this;
  }

  get(name) {
    const repo = this._repos[name];
    if (!repo) throw new Error(`DataStore: unknown repository "${name}"`);
    return repo;
  }

  snapshot() {
    return Object.fromEntries(
      Object.entries(this._repos).map(([k, r]) => [k, r.all()])
    );
  }
}

export const DataStore = new DataStoreImpl();
