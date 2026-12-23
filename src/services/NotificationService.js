/**
 * NotificationService — stores per-user notifications and reacts to events.
 *
 * It subscribes to the EventBus as an OBSERVER of the domain events raised by
 * Doctor, Pharmacy, Lab and Front Desk portals, and translates each event
 * into one or more notification records for the users who need to see them.
 *
 * Satisfies:
 *   - FR-D7 (Doctor notifications: new/cancelled appts, lab results)
 *   - FR-L4 (Reporting a result notifies the doctor and the patient)
 *   - FR-P8 (Patient notifications for confirmations, cancellations,
 *            prescriptions, results)
 *
 * Owner: Abdul Raffay.
 */
import { EventBus, Topics } from './EventBus.js';

const STORAGE_KEY = 'medicore.notifications';

class NotificationServiceImpl {
  constructor() {
    if (NotificationServiceImpl._instance) return NotificationServiceImpl._instance;
    this._byUser = this._load();      // { userId -> Notification[] }
    this._wire();
    NotificationServiceImpl._instance = this;
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }

  _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this._byUser)); }
    catch { /* ignore */ }
  }

  _push(userId, note) {
    if (!userId) return;
    const entry = {
      id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      ts: new Date().toISOString(),
      read: false,
      ...note,
    };
    (this._byUser[userId] ||= []).push(entry);
    this._save();
  }

  /**
   * Wire observers to domain events. This is the OBSERVER pattern in action:
   * NotificationService is a subscriber that doesn't care who publishes.
   */
  _wire() {
    EventBus.on(Topics.APPOINTMENT_CREATED, (appt) => {
      this._push(appt.doctorId, { kind: 'info',    text: `New appointment on ${appt.date} ${appt.time}.`, link: `/doctor/appointments/${appt.id}` });
      this._push(appt.patientId,{ kind: 'success', text: `Your appointment is booked for ${appt.date} ${appt.time}.`, link: `/patient/appointments/${appt.id}` });
    });

    EventBus.on(Topics.APPOINTMENT_CANCELLED, (appt) => {
      this._push(appt.doctorId, { kind: 'warn', text: `Appointment on ${appt.date} ${appt.time} was cancelled.` });
      this._push(appt.patientId,{ kind: 'warn', text: `Your appointment on ${appt.date} ${appt.time} was cancelled.` });
    });

    EventBus.on(Topics.PRESCRIPTION_ISSUED, (rx) => {
      this._push(rx.patientId, { kind: 'info', text: `A new prescription was issued for you.`, link: `/patient/prescriptions/${rx.id}` });
      // Pharmacy: broadcast to the shared pharmacy inbox.
      this._push('pharmacy_inbox', { kind: 'info', text: `New prescription ${rx.id} in queue.`, link: `/pharmacy/queue/${rx.id}` });
    });

    EventBus.on(Topics.PRESCRIPTION_DISPENSED, (rx) => {
      this._push(rx.patientId, { kind: 'success', text: `Your prescription ${rx.id} has been dispensed.` });
      this._push(rx.doctorId,  { kind: 'info',    text: `Prescription ${rx.id} dispensed.` });
    });

    EventBus.on(Topics.LAB_ORDER_CREATED, (order) => {
      this._push('lab_inbox', { kind: 'info', text: `New test order ${order.id}.`, link: `/lab/queue/${order.id}` });
    });

    // FR-L4: reporting a result notifies the doctor and the patient.
    EventBus.on(Topics.LAB_RESULT_REPORTED, (result) => {
      if (result.abnormal) {
        this._push(result.doctorId,  { kind: 'warn',    text: `Abnormal lab result for ${result.testName} — ${result.patientName}.`, link: `/doctor/labs/${result.id}` });
        this._push(result.patientId, { kind: 'warn',    text: `Your ${result.testName} result is ready. Please review with your doctor.`, link: `/patient/labs/${result.id}` });
      } else {
        this._push(result.doctorId,  { kind: 'info',    text: `${result.testName} result ready for ${result.patientName}.`, link: `/doctor/labs/${result.id}` });
        this._push(result.patientId, { kind: 'success', text: `Your ${result.testName} result is ready.`, link: `/patient/labs/${result.id}` });
      }
    });
  }

  listFor(userId, { unreadOnly = false } = {}) {
    const all = this._byUser[userId] ?? [];
    return unreadOnly ? all.filter((n) => !n.read) : all;
  }

  markRead(userId, id) {
    const n = this._byUser[userId]?.find((x) => x.id === id);
    if (n) { n.read = true; this._save(); }
  }

  markAllRead(userId) {
    (this._byUser[userId] ?? []).forEach((n) => (n.read = true));
    this._save();
  }

  clearAll(userId) {
    delete this._byUser[userId];
    this._save();
  }
}

export const NotificationService = new NotificationServiceImpl();
