/**
 * Smoke tests for the core patterns. Run with `npm test`.
 *
 * Each test shows the pattern doing the one thing the written test will ask
 * about: State refusing an illegal transition, Strategy swapping without
 * touching the Bill class, Decorator stacking without a subclass explosion,
 * Chain of Responsibility stopping at the first failure.
 */
import { describe, it, expect } from 'vitest';

import { AppointmentLifecycle, PrescriptionLifecycle, LabTestLifecycle } from '../patterns/state/lifecycles.js';
import { CashStrategy, InsuranceStrategy, GovernmentPanelStrategy } from '../patterns/strategy/BillingStrategies.js';
import { BaseBill, WithConsultationFee, WithLabTests, WithMedicines, WithServiceTax } from '../patterns/decorator/BillDecorators.js';
import { AllergyCheck, StockCheck, runChain } from '../patterns/chain/DispenseChecks.js';
import { UserFactory } from '../patterns/factory/UserFactory.js';

// ---------------------------------------------------------------------------
describe('STATE — lifecycles refuse illegal transitions', () => {
  it('cannot complete a cancelled appointment', () => {
    expect(() => AppointmentLifecycle.transition('Cancelled', 'complete'))
      .toThrow(/Invalid transition/);
  });
  it('legal path: Pending → Confirmed → Completed', () => {
    const s1 = AppointmentLifecycle.transition('Pending',   'confirm');
    const s2 = AppointmentLifecycle.transition(s1,          'complete');
    expect(s1).toBe('Confirmed');
    expect(s2).toBe('Completed');
  });
  it('prescription can go Issued → Dispensed, not Issued → Completed', () => {
    expect(AppointmentLifecycle.nextStates('Issued')).toEqual([]); // wrong lifecycle on purpose
    expect(PrescriptionLifecycle.transition('Issued', 'dispense_full')).toBe('Dispensed');
    expect(() => PrescriptionLifecycle.transition('Issued', 'complete')).toThrow();
  });
  it('lab test must step through Ordered → Collected → Processing → Reported', () => {
    let s = 'Ordered';
    for (const act of ['collect', 'process', 'report']) s = LabTestLifecycle.transition(s, act);
    expect(s).toBe('Reported');
    expect(() => LabTestLifecycle.transition('Ordered', 'report')).toThrow();
  });
});

// ---------------------------------------------------------------------------
describe('STRATEGY — billing rules swap without touching Bill', () => {
  const amount = 10000;
  it('CashStrategy puts everything on the patient', () => {
    const r = new CashStrategy().apply(amount);
    expect(r.patientShare).toBe(10000);
    expect(r.payerShare).toBe(0);
  });
  it('InsuranceStrategy applies copay + cap', () => {
    const r = new InsuranceStrategy({ copayPercent: 20, cap: 20000 }).apply(amount);
    expect(r.payerShare).toBe(8000);
    expect(r.patientShare).toBe(2000);
  });
  it('GovernmentPanelStrategy applies a flat discount', () => {
    const r = new GovernmentPanelStrategy({ discountPercent: 50 }).apply(amount);
    expect(r.patientShare).toBe(5000);
  });
});

// ---------------------------------------------------------------------------
describe('DECORATOR — charges stack without subclass explosion', () => {
  it('composes consultation + lab + medicines + service tax', () => {
    let bill = new BaseBill({ patientId: 'p1' });
    bill = new WithConsultationFee(bill, { doctorName: 'Dr. Khan', fee: 2000 });
    bill = new WithLabTests(bill, { tests: [{ name: 'Hb', price: 500 }, { name: 'Creatinine', price: 800 }] });
    bill = new WithMedicines(bill, { items: [{ name: 'Atorvastatin', price: 400 }] });
    bill = new WithServiceTax(bill, { percent: 5 });
    const { lines, subtotal } = bill.totals();
    expect(lines).toHaveLength(5);                        // 1 + 2 + 1 + 1
    expect(subtotal).toBeCloseTo(2000 + 500 + 800 + 400 + (2000 + 500 + 800 + 400) * 0.05);
  });
});

// ---------------------------------------------------------------------------
describe('CHAIN OF RESPONSIBILITY — dispense checks stop at first failure', () => {
  const allergic = { allergies: ['Amoxicillin'] };
  const clean    = { allergies: [] };
  const rxBad    = { items: [{ name: 'Amoxicillin 500 mg' }] };
  const rxGood   = { items: [{ name: 'Atorvastatin 10 mg' }] };
  const stock    = { atorvastatin: 10, amoxicillin: 0 };

  it('AllergyCheck refuses first, StockCheck never runs', () => {
    const r = runChain(
      [new AllergyCheck(), new StockCheck(stock)],
      { prescription: rxBad, patient: allergic }
    );
    expect(r.ok).toBe(false);
    expect(r.code).toBe('ALLERGY');
  });
  it('StockCheck refuses when the item is out of stock', () => {
    const r = runChain(
      [new AllergyCheck(), new StockCheck({ ...stock, atorvastatin: 0 })],
      { prescription: rxGood, patient: clean }
    );
    expect(r.ok).toBe(false);
    expect(r.code).toBe('OUT_OF_STOCK');
  });
  it('clean prescription passes', () => {
    const r = runChain(
      [new AllergyCheck(), new StockCheck(stock)],
      { prescription: rxGood, patient: clean }
    );
    expect(r.ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------
describe('FACTORY — UserFactory returns the right role object', () => {
  it('admin user has defaultLanding /admin/dashboard', () => {
    const u = UserFactory.create({ id: 'a', role: 'admin', name: 'A' });
    expect(u.isAdmin()).toBe(true);
    expect(u.defaultLanding()).toBe('/admin/dashboard');
  });
  it('doctor user exposes consultationFee()', () => {
    const u = UserFactory.create({ id: 'd', role: 'doctor', fee: 3000 });
    expect(u.consultationFee()).toBe(3000);
  });
  it('unknown role throws', () => {
    expect(() => UserFactory.create({ role: 'alien' })).toThrow();
  });
});
