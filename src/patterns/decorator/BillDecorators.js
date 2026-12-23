/**
 * Bill + BillDecorators — DECORATOR pattern (Structural).
 *
 * Problem this solves:
 *   A bill grows by stacking charges on top of each other: consultation + lab
 *   tests + medicines + room charges + taxes. Making a subclass for every
 *   combination (`LabPlusMedicinesBill`, `ConsultationPlusRoomBill`, …) would
 *   explode. The Decorator pattern wraps a "base" bill with one decorator per
 *   extra charge; each decorator contributes its own line and total, and the
 *   wrapped object still satisfies the same `totals()` interface so any
 *   billing Strategy can still be applied to the final amount.
 *
 * Owner: Abdullah Safdar.
 */

/** Base — a bill shell with no charges. */
export class BaseBill {
  constructor({ patientId }) {
    this.patientId = patientId;
    this.lines = [];
  }
  totals() {
    const subtotal = this.lines.reduce((s, l) => s + l.amount, 0);
    return { lines: [...this.lines], subtotal };
  }
}

/** Shared decorator skeleton. Each concrete decorator just adds one line. */
class BillDecorator {
  constructor(inner) { this.inner = inner; }
  get patientId() { return this.inner.patientId; }
  _add(label, amount) {
    // Walk through nested decorators to the innermost BaseBill.
    let node = this.inner;
    while (node && !node.lines && node.inner) node = node.inner;
    (node.lines ||= []).push({ label, amount });
    return this;
  }
  totals() { return this.inner.totals(); }
}

export class WithConsultationFee extends BillDecorator {
  constructor(inner, { doctorName, fee }) {
    super(inner);
    this._add(`Consultation — ${doctorName}`, fee);
  }
}

export class WithRoomCharge extends BillDecorator {
  constructor(inner, { wardName, nights, ratePerNight }) {
    super(inner);
    this._add(`Room (${wardName}) × ${nights} nights`, nights * ratePerNight);
  }
}

export class WithLabTests extends BillDecorator {
  constructor(inner, { tests /* [{name, price}] */ }) {
    super(inner);
    for (const t of tests) this._add(`Lab — ${t.name}`, t.price);
  }
}

export class WithMedicines extends BillDecorator {
  constructor(inner, { items /* [{name, price}] */ }) {
    super(inner);
    for (const m of items) this._add(`Medicine — ${m.name}`, m.price);
  }
}

export class WithServiceTax extends BillDecorator {
  constructor(inner, { percent = 5 } = {}) {
    super(inner);
    const subtotal = inner.totals().subtotal;
    this._add(`Service tax (${percent}%)`, Math.round((subtotal * percent / 100) * 100) / 100);
  }
}
