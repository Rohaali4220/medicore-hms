/**
 * PatientAdmissionFacade — FACADE pattern (Structural).
 *
 * Problem this solves:
 *   Admitting a patient is a multi-step workflow that touches four services:
 *     1) Register the patient (if walk-in).
 *     2) Find a free bed in a ward of the right department and mark it
 *        Occupied via BedLifecycle.
 *     3) Open an admission record in Admitted state.
 *     4) Open a starter bill with the room charge, through BillingService
 *        (which itself combines Decorator + Strategy).
 *   Spreading those four steps across every Front Desk screen would (a)
 *   invite bugs when any step is missed, (b) leak internal details to the
 *   UI, and (c) be hard to change later. The Facade exposes ONE call
 *   (`admit(input)`) that hides the four steps behind a simple interface.
 *
 * Owner: Roha Ali. Satisfies FR-F3.
 */
import { PatientRepository } from '../../repositories/index.js';
import { AppointmentRepository } from '../../repositories/index.js';
import { buildBill } from '../../services/BillingService.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import { AdmissionLifecycle, BedLifecycle } from '../state/lifecycles.js';
import bedsSeed from '../../data/beds.json';
import wardsSeed from '../../data/wards.json';

const BEDS_KEY = 'medicore.beds';
const ADMISSIONS_KEY = 'medicore.admissions';

function loadJson(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : [...fallback]; }
  catch { return [...fallback]; }
}

function saveJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* */ }
}

export const PatientAdmissionFacade = {
  /**
   * One-call admission pipeline.
   *
   * @param {object} input
   * @param {object|null} input.patient — existing patient record; null for walk-in
   * @param {object}      [input.walkIn]  — { name, dob, gender, contact, emergency }
   * @param {string}      input.departmentId
   * @param {object}      [input.billing] — { strategyName, strategyContext, roomRatePerNight }
   *
   * @returns {{ patient, bed, admission, bill }}
   */
  admit({ patient, walkIn, departmentId, billing = {} }) {
    // 1) Register walk-in if needed.
    const patientRecord =
      patient ?? PatientRepository.save({
        id: `u_pat_${Date.now().toString(36)}`,
        ...walkIn,
      });

    // 2) Find and occupy a bed.
    const beds  = loadJson(BEDS_KEY, bedsSeed);
    const wards = wardsSeed.filter((w) => w.departmentId === departmentId).map((w) => w.id);
    const freeBed = beds.find((b) => wards.includes(b.wardId) && b.status === 'Available');
    if (!freeBed) {
      const err = new Error(`No free bed in department ${departmentId}.`);
      err.code = 'NO_FREE_BED';
      throw err;
    }
    freeBed.status  = BedLifecycle.transition(freeBed.status, 'occupy');
    freeBed.patientId = patientRecord.id;
    saveJson(BEDS_KEY, beds);
    EventBus.emit(Topics.BED_STATUS_CHANGED, freeBed);

    // 3) Open an admission.
    const admissions = loadJson(ADMISSIONS_KEY, []);
    const admission = {
      id: `adm_${Date.now().toString(36)}`,
      patientId: patientRecord.id,
      bedId: freeBed.id,
      wardId: freeBed.wardId,
      departmentId,
      status: AdmissionLifecycle.transition('Registered', 'admit'),
      admittedAt: new Date().toISOString(),
    };
    admissions.push(admission);
    saveJson(ADMISSIONS_KEY, admissions);
    EventBus.emit(Topics.PATIENT_ADMITTED, admission);

    // 4) Open the starter bill (Decorator + Strategy inside BillingService).
    const bill = buildBill({
      patientId: patientRecord.id,
      consultation: null,
      roomCharge: {
        wardName: wardsSeed.find((w) => w.id === freeBed.wardId)?.name ?? 'Ward',
        nights: 1,
        ratePerNight: billing.roomRatePerNight ?? 5000,
      },
      serviceTaxPercent: 5,
      strategyName: billing.strategyName ?? 'cash',
      strategyContext: billing.strategyContext ?? {},
    });

    return { patient: patientRecord, bed: freeBed, admission, bill };
  },
};
