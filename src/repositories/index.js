/**
 * Repository registry — one entry per domain table.
 *
 * Every portal reads and writes data through these, never through localStorage
 * directly. Moving to a backend later means changing BaseRepository, not any
 * of these callsites.
 *
 * Owner: Abdullah Safdar.
 */
import { BaseRepository } from './BaseRepository.js';

import patientsSeed       from '../data/patients.json';
import appointmentsSeed   from '../data/appointments.json';
import billsSeed          from '../data/bills.json';
import prescriptionsSeed  from '../data/prescriptions.json';
import labTestsSeed       from '../data/lab_tests.json';
import insuranceSeed      from '../data/insurance_claims.json';

export const PatientRepository      = new BaseRepository({ key: 'medicore.patients',        seed: patientsSeed });
export const AppointmentRepository  = new BaseRepository({ key: 'medicore.appointments',    seed: appointmentsSeed });
export const BillRepository         = new BaseRepository({ key: 'medicore.bills',           seed: billsSeed });
export const PrescriptionRepository = new BaseRepository({ key: 'medicore.prescriptions',   seed: prescriptionsSeed });
export const LabTestRepository      = new BaseRepository({ key: 'medicore.lab_tests',       seed: labTestsSeed });
export const InsuranceRepository    = new BaseRepository({ key: 'medicore.insurance_claims',seed: insuranceSeed });
