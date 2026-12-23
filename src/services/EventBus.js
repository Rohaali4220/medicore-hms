/**
 * EventBus — cross-cutting publish/subscribe channel.
 *
 * Satisfies the scope rule:
 *   "An event bus makes one open tab update another, so an action in one
 *    portal is visible in the others without a refresh."
 *
 * Implementation:
 *   - In-process pub/sub via a Map of topic -> Set<listener>.
 *   - Cross-tab mirror via the browser's `storage` event: every publish writes
 *     a short-lived key to localStorage so other tabs receive it; the key is
 *     cleared immediately afterwards.
 *
 * This is the backbone that the Observer pattern (notifications) runs on.
 * Owner: Abdul Raffay.
 */
const CROSS_TAB_KEY = 'medicore.bus_ping';

class EventBusImpl {
  constructor() {
    if (EventBusImpl._instance) return EventBusImpl._instance;
    this._topics = new Map();
    this._wireCrossTab();
    EventBusImpl._instance = this;
  }

  _wireCrossTab() {
    if (typeof window === 'undefined') return;
    window.addEventListener('storage', (e) => {
      if (e.key !== CROSS_TAB_KEY || !e.newValue) return;
      try {
        const { topic, payload } = JSON.parse(e.newValue);
        this._deliver(topic, payload, { fromOtherTab: true });
      } catch { /* ignore malformed */ }
    });
  }

  on(topic, listener) {
    if (!this._topics.has(topic)) this._topics.set(topic, new Set());
    this._topics.get(topic).add(listener);
    return () => this.off(topic, listener);
  }

  off(topic, listener) {
    this._topics.get(topic)?.delete(listener);
  }

  emit(topic, payload) {
    this._deliver(topic, payload, { fromOtherTab: false });
    try {
      // Mirror to other tabs; clear immediately so storage doesn't grow.
      localStorage.setItem(CROSS_TAB_KEY, JSON.stringify({ topic, payload, t: Date.now() }));
      localStorage.removeItem(CROSS_TAB_KEY);
    } catch { /* storage disabled */ }
  }

  _deliver(topic, payload, meta) {
    const set = this._topics.get(topic);
    if (!set) return;
    for (const listener of set) {
      try { listener(payload, meta); }
      catch (err) { console.error(`[EventBus] listener for "${topic}" threw`, err); }
    }
  }
}

export const EventBus = new EventBusImpl();

/**
 * Canonical topics used across portals. Keep this list as the single source
 * of truth to avoid typos and to make Observers discoverable.
 */
export const Topics = {
  APPOINTMENT_CREATED:   'appointment.created',    // Patient -> Doctor
  APPOINTMENT_CANCELLED: 'appointment.cancelled',  // Patient/Doctor -> everyone
  APPOINTMENT_UPDATED:   'appointment.updated',
  PRESCRIPTION_ISSUED:   'prescription.issued',    // Doctor -> Pharmacy, Patient
  PRESCRIPTION_DISPENSED:'prescription.dispensed', // Pharmacy -> Patient
  LAB_ORDER_CREATED:     'lab.order_created',      // Doctor -> Lab
  LAB_RESULT_REPORTED:   'lab.result_reported',    // Lab -> Doctor, Patient   (FR-L4)
  BED_STATUS_CHANGED:    'bed.status_changed',     // Admin/Front Desk -> Admin
  PATIENT_ADMITTED:      'patient.admitted',       // Front Desk -> Doctor, Admin
  PATIENT_DISCHARGED:    'patient.discharged',
};
