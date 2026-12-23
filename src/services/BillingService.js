/**
 * BillingService — one entry point the UI uses to turn raw charges into a
 * final bill. Combines the Decorator stack (charges) with the Strategy
 * selected for the patient (cash / insurance / gov-panel).
 *
 * Owner: Abdullah Safdar.
 */
import {
  BaseBill, WithConsultationFee, WithRoomCharge,
  WithLabTests, WithMedicines, WithServiceTax,
} from '../patterns/decorator/BillDecorators.js';
import {
  CashStrategy, InsuranceStrategy, GovernmentPanelStrategy,
} from '../patterns/strategy/BillingStrategies.js';
import { BillRepository } from '../repositories/index.js';

export const BillingStrategyFactory = {
  cash:       () => new CashStrategy(),
  insurance:  (ctx = {}) => new InsuranceStrategy({ copayPercent: ctx.copayPercent ?? 20, cap: ctx.cap ?? 20000 }),
  gov_panel:  (ctx = {}) => new GovernmentPanelStrategy({ discountPercent: ctx.discountPercent ?? 50 }),
};

export function buildBill({
  patientId,
  consultation,       // { doctorName, fee } | null
  roomCharge,         // { wardName, nights, ratePerNight } | null
  labTests = [],      // [{ name, price }]
  medicines = [],     // [{ name, price }]
  serviceTaxPercent = 0,
  strategyName = 'cash',
  strategyContext = {},
}) {
  let bill = new BaseBill({ patientId });
  if (consultation) bill = new WithConsultationFee(bill, consultation);
  if (labTests.length)  bill = new WithLabTests(bill, { tests: labTests });
  if (medicines.length) bill = new WithMedicines(bill, { items: medicines });
  if (roomCharge)   bill = new WithRoomCharge(bill, roomCharge);
  if (serviceTaxPercent > 0) bill = new WithServiceTax(bill, { percent: serviceTaxPercent });

  const { lines, subtotal } = bill.totals();
  const strategy = BillingStrategyFactory[strategyName](strategyContext);
  const applied  = strategy.apply(subtotal, strategyContext);

  const saved = BillRepository.save({
    id: `bill_${Date.now().toString(36)}`,
    patientId,
    lines,
    subtotal: Math.round(subtotal * 100) / 100,
    strategy: strategyName,
    patientShare: applied.patientShare,
    payerShare:   applied.payerShare,
    breakdown:    applied.breakdown,
    status: 'Pending',
    createdAt: new Date().toISOString(),
  });
  return saved;
}
