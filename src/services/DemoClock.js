/**
 * DemoClock — an advanceable in-memory clock (Singleton).
 *
 * Why this exists:
 *   Several business rules are time-driven: appointments mark No-Show after
 *   their slot passes, bills become Overdue, prescriptions expire. Demoing
 *   those rules on wall-clock time would mean waiting hours. The DemoClock
 *   lets the Admin advance time in minutes/hours/days so every rule can be
 *   demonstrated in seconds. It persists across reload in localStorage.
 *
 * The clock emits `clock.tick` so any listener (bill overdue-marker, lab
 * reminder, etc.) can react when time jumps.
 *
 * Owner: Abdullah Bhatti.
 */
import { EventBus } from './EventBus.js';

const STORAGE_KEY = 'medicore.demo_clock_offset_ms';

class DemoClockImpl {
  constructor() {
    if (DemoClockImpl._instance) return DemoClockImpl._instance;
    this._offsetMs = this._loadOffset();
    DemoClockImpl._instance = this;
  }

  _loadOffset() {
    try { return parseInt(localStorage.getItem(STORAGE_KEY) ?? '0', 10) || 0; }
    catch { return 0; }
  }

  _saveOffset() {
    try { localStorage.setItem(STORAGE_KEY, String(this._offsetMs)); } catch { /* */ }
  }

  /** The clock's current moment. */
  now() {
    return new Date(Date.now() + this._offsetMs);
  }

  /** ISO date (yyyy-mm-dd) in the clock's current moment. */
  today() {
    return this.now().toISOString().slice(0, 10);
  }

  /** Advance by a signed amount. Emits one `clock.tick` event. */
  advance({ minutes = 0, hours = 0, days = 0 } = {}) {
    const deltaMs = ((days * 24 + hours) * 60 + minutes) * 60 * 1000;
    this._offsetMs += deltaMs;
    this._saveOffset();
    EventBus.emit('clock.tick', { deltaMs, now: this.now().toISOString() });
    return this.now();
  }

  /** Reset back to real time. */
  reset() {
    this._offsetMs = 0;
    this._saveOffset();
    EventBus.emit('clock.tick', { deltaMs: 0, now: this.now().toISOString(), reset: true });
    return this.now();
  }

  offsetMs() { return this._offsetMs; }
}

export const DemoClock = new DemoClockImpl();
