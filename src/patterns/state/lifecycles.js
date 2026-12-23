/**
 * Domain lifecycles — each one defines the legal transitions for one of
 * MediCore's cross-portal workflows (see Section 11 of the proposal).
 *
 * Owner: Abdul Raffay (appointment, prescription, lab, bed, admission).
 */
import { StateMachine } from './StateMachine.js';

// 1) Appointment — Patient, Doctor, Admin
export const AppointmentLifecycle = new StateMachine({
  initial: 'Pending',
  transitions: {
    Pending:    { confirm: 'Confirmed',  cancel: 'Cancelled' },
    Confirmed:  { complete: 'Completed', cancel: 'Cancelled', mark_no_show: 'NoShow' },
    Completed:  { },
    Cancelled:  { },
    NoShow:     { },
  },
});

// 2) Prescription — Doctor, Pharmacy, Patient
export const PrescriptionLifecycle = new StateMachine({
  initial: 'Issued',
  transitions: {
    Issued:          { dispense_partly: 'PartlyDispensed', dispense_full: 'Dispensed', cancel: 'Cancelled' },
    PartlyDispensed: { dispense_full:   'Dispensed',       cancel: 'Cancelled' },
    Dispensed:       { },
    Cancelled:       { },
  },
});

// 3) Lab test — Doctor, Laboratory, Patient
export const LabTestLifecycle = new StateMachine({
  initial: 'Ordered',
  transitions: {
    Ordered:    { collect: 'Collected' },
    Collected:  { process: 'Processing' },
    Processing: { report:  'Reported' },
    Reported:   { },
  },
});

// 4) Admission — Front Desk, Doctor
export const AdmissionLifecycle = new StateMachine({
  initial: 'Registered',
  transitions: {
    Registered:     { admit:    'Admitted' },
    Admitted:       { treat:    'UnderTreatment' },
    UnderTreatment: { clear:    'Cleared' },
    Cleared:        { discharge:'Discharged' },
    Discharged:     { },
  },
});

// 5) Bed — Admin, Front Desk
export const BedLifecycle = new StateMachine({
  initial: 'Available',
  transitions: {
    Available:          { occupy:  'Occupied',          mark_maintenance: 'UnderMaintenance' },
    Occupied:           { release: 'Available' },
    UnderMaintenance:   { restore: 'Available' },
  },
});
