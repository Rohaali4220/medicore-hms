/**
 * StateMachine — generic STATE pattern helper.
 *
 * Problem this solves:
 *   Five domain objects (Appointment, Prescription, Lab test, Admission, Bed)
 *   each have a strict lifecycle. Scattering `if (status === 'X' && action ===
 *   'Y')` across services would duplicate the rules and silently allow invalid
 *   transitions — for example, confirming a cancelled appointment.
 *
 *   This helper declares the ALLOWED transitions up front. Every `transition`
 *   call checks the current state, verifies the move is legal, optionally runs
 *   an onEnter hook, and returns the new state or throws.
 *
 * Owner: Abdul Raffay.
 */
export class StateMachine {
  /**
   * @param {object} opts
   * @param {string} opts.initial — the starting state
   * @param {object} opts.transitions — { fromState: { action: toState | { to, onEnter } } }
   */
  constructor({ initial, transitions }) {
    this.initial = initial;
    this.transitions = transitions;
  }

  can(current, action) {
    return !!this.transitions[current]?.[action];
  }

  nextStates(current) {
    return Object.keys(this.transitions[current] ?? {});
  }

  transition(current, action, ctx = {}) {
    const rule = this.transitions[current]?.[action];
    if (!rule) {
      const err = new Error(
        `Invalid transition: cannot "${action}" from "${current}". ` +
        `Allowed from here: [${this.nextStates(current).join(', ') || '—'}].`
      );
      err.code = 'INVALID_TRANSITION';
      throw err;
    }
    if (typeof rule === 'string') return rule;
    if (rule.onEnter) rule.onEnter(ctx);
    return rule.to;
  }
}
