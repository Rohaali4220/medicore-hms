/**
 * DischargeChecks — second CHAIN OF RESPONSIBILITY (Behavioural).
 *
 * Problem this solves:
 *   Business rule: "A patient cannot be discharged until laboratory, pharmacy
 *   and billing have cleared." Three independent clearance checks, each run
 *   in order, each with its own reason to refuse. Instead of an `if/else`
 *   wall inside DischargeFlow.jsx, each clearance is a tiny handler; the
 *   chain stops at the first refusal and explains why.
 *
 * Owner: Roha Ali. Satisfies FR-F4.
 */
import { LabTestRepository, PrescriptionRepository, BillRepository } from '../../repositories/index.js';

class Handler {
  setNext(next) { this.next = next; return next; }
  handle(ctx) {
    const result = this.check(ctx);
    if (result && !result.ok) return result;
    return this.next ? this.next.handle(ctx) : { ok: true };
  }
  check(_ctx) { return { ok: true }; }
}

export class LabClearance extends Handler {
  check({ patientId }) {
    const pending = LabTestRepository.where(
      (t) => t.patientId === patientId && t.status !== 'Reported'
    );
    if (pending.length) {
      return { ok: false, code: 'LAB_PENDING', reason: `${pending.length} lab test(s) not yet reported.` };
    }
    return { ok: true };
  }
}

export class PharmacyClearance extends Handler {
  check({ patientId }) {
    const unfinished = PrescriptionRepository.where(
      (r) => r.patientId === patientId && r.status !== 'Dispensed' && r.status !== 'Cancelled'
    );
    if (unfinished.length) {
      return { ok: false, code: 'PHARMACY_PENDING', reason: `${unfinished.length} prescription(s) not yet dispensed.` };
    }
    return { ok: true };
  }
}

export class BillingClearance extends Handler {
  check({ patientId }) {
    const unpaid = BillRepository.where(
      (b) => b.patientId === patientId && b.status !== 'Paid'
    );
    if (unpaid.length) {
      return { ok: false, code: 'BILLING_PENDING', reason: `${unpaid.length} bill(s) still unpaid.` };
    }
    return { ok: true };
  }
}

export function runDischargeChain(patientId, overrides = []) {
  const chain = overrides.length ? overrides : [new LabClearance(), new PharmacyClearance(), new BillingClearance()];
  for (let i = 0; i < chain.length - 1; i++) chain[i].setNext(chain[i + 1]);
  return chain[0].handle({ patientId });
}
