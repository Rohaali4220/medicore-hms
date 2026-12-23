/**
 * BillingStrategies — STRATEGY pattern.
 *
 * Problem this solves:
 *   Bills must support several pricing rules (cash vs. insurance, ward vs.
 *   private room, future student/loyalty discounts). An `if (paymentMode ===
 *   "insurance") ...` chain inside the Bill class would grow forever and
 *   force the Bill class to know about every rule. The Strategy pattern lifts
 *   each rule out as its own class with the same tiny API (`apply(amount,
 *   context)` returning `{ patientShare, payerShare, breakdown }`), so the
 *   Bill just plugs one in.
 *
 * Owner: Abdullah Safdar.
 */

/** Base strategy — patient pays everything. */
export class CashStrategy {
  apply(amount, _ctx) {
    return {
      patientShare: amount,
      payerShare:   0,
      breakdown: [{ label: 'Cash (patient pays)', amount }],
    };
  }
}

/**
 * Insurance strategy — insurer covers up to a cap, patient pays the co-pay
 * (percentage) plus whatever exceeds the cap.
 *
 * ctx: { copayPercent: 20, cap: 20000 }
 */
export class InsuranceStrategy {
  constructor({ copayPercent = 20, cap = Infinity } = {}) {
    this.copayPercent = copayPercent;
    this.cap = cap;
  }

  apply(amount, _ctx) {
    const coveredBase    = Math.min(amount, this.cap);
    const uncoveredExcess= Math.max(0, amount - this.cap);
    const insurerPays    = coveredBase * (1 - this.copayPercent / 100);
    const copay          = coveredBase * (this.copayPercent / 100);
    const patientShare   = Math.round((copay + uncoveredExcess) * 100) / 100;
    const payerShare     = Math.round(insurerPays * 100) / 100;
    return {
      patientShare,
      payerShare,
      breakdown: [
        { label: `Insurance covers ${100 - this.copayPercent}% up to Rs ${this.cap}`, amount: payerShare },
        { label: `Patient co-pay (${this.copayPercent}%)`,                            amount: Math.round(copay * 100) / 100 },
        uncoveredExcess > 0 && { label: 'Uncovered excess above cap', amount: Math.round(uncoveredExcess * 100) / 100 },
      ].filter(Boolean),
    };
  }
}

/** Government panel — flat discount off the total. */
export class GovernmentPanelStrategy {
  constructor({ discountPercent = 50 } = {}) { this.discountPercent = discountPercent; }

  apply(amount, _ctx) {
    const discount     = amount * (this.discountPercent / 100);
    const patientShare = Math.round((amount - discount) * 100) / 100;
    return {
      patientShare,
      payerShare: Math.round(discount * 100) / 100,
      breakdown: [
        { label: `Gov. panel discount (${this.discountPercent}%)`, amount: -Math.round(discount * 100) / 100 },
        { label: 'Patient share',                                  amount: patientShare },
      ],
    };
  }
}
