/**
 * DispenseChecks — CHAIN OF RESPONSIBILITY pattern (Behavioural).
 *
 * Problem this solves:
 *   Before a prescription can be dispensed the pharmacy must run several
 *   checks IN ORDER:
 *     1) Allergies — does the patient have a known allergy to any item?
 *     2) Interactions — do items on this prescription interact?
 *     3) Stock — is each item in stock?
 *   A big `if / else if / else if` inside the dispense function would (a)
 *   mix the checks with business logic, (b) be hard to re-order, and (c)
 *   be hard to add a new check to. The Chain lets each check be its own tiny
 *   class with a single method; each decides "pass", "reject", or "pass to
 *   the next handler". Reordering or adding a check is a one-liner.
 *
 * Owner: Abdullah Bhatti.
 */
class Handler {
  setNext(next) { this.next = next; return next; }
  handle(ctx) {
    const result = this.check(ctx);
    if (result && !result.ok) return result;
    return this.next ? this.next.handle(ctx) : { ok: true };
  }
  check(_ctx) { return { ok: true }; }
}

export class AllergyCheck extends Handler {
  check({ prescription, patient }) {
    const allergies = (patient?.allergies ?? []).map((s) => s.toLowerCase());
    const hit = prescription.items.find((i) =>
      allergies.some((a) => (i.name || '').toLowerCase().includes(a))
    );
    return hit
      ? { ok: false, code: 'ALLERGY',     reason: `Patient has an allergy that matches "${hit.name}".` }
      : { ok: true };
  }
}

export class InteractionCheck extends Handler {
  constructor(interactionPairs = DEFAULT_INTERACTIONS) {
    super();
    this.pairs = interactionPairs.map(([a, b]) => [a.toLowerCase(), b.toLowerCase()]);
  }
  check({ prescription }) {
    const names = prescription.items.map((i) => (i.name || '').toLowerCase());
    for (const [a, b] of this.pairs) {
      if (names.some((n) => n.includes(a)) && names.some((n) => n.includes(b))) {
        return { ok: false, code: 'INTERACTION', reason: `Items contain ${a} and ${b}, which interact.` };
      }
    }
    return { ok: true };
  }
}

export class StockCheck extends Handler {
  constructor(stock /* { [medicineName]: qty } */) {
    super();
    this.stock = stock;
  }
  check({ prescription }) {
    for (const item of prescription.items) {
      const key = Object.keys(this.stock).find((k) =>
        (item.name || '').toLowerCase().includes(k.toLowerCase())
      );
      const available = key != null ? this.stock[key] : 0;
      if (available <= 0) {
        return { ok: false, code: 'OUT_OF_STOCK', reason: `Out of stock: ${item.name}.` };
      }
    }
    return { ok: true };
  }
}

/**
 * Compose any handlers into a chain and run them over a context.
 * Returns { ok: true } or { ok: false, code, reason }.
 */
export function runChain(handlers, ctx) {
  if (handlers.length === 0) return { ok: true };
  for (let i = 0; i < handlers.length - 1; i++) handlers[i].setNext(handlers[i + 1]);
  return handlers[0].handle(ctx);
}

// A tiny demo-only interaction table.
const DEFAULT_INTERACTIONS = [
  ['warfarin',   'aspirin'],
  ['metformin',  'dofetilide'],
  ['ibuprofen',  'enalapril'],
];
