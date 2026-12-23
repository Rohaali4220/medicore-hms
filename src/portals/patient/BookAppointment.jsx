import { useMemo, useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { EventBus, Topics } from '../../services/EventBus.js';
import { AppointmentRepository } from '../../repositories/index.js';
import doctorsSeed from '../../data/doctors.json';

/**
 * BookAppointment — FR-P3.
 *
 * Shows free slots for the chosen doctor and date. Booking saves via the
 * Repository (so Admin, Doctor and Patient all see the same record) and
 * emits `appointment.created` so the doctor is notified via NotificationService
 * (Observer).
 *
 * Owner: Abdullah Safdar.
 */
export default function BookAppointment() {
  const patient = SessionManager.getUser();
  const [doctorId, setDoctorId] = useState(doctorsSeed[0]?.id ?? '');
  const [date, setDate] = useState(todayISO());
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState(null);

  const slots = useMemo(() => computeFreeSlots(doctorId, date), [doctorId, date]);

  function onBook() {
    if (!slot) return;
    const appt = {
      id: `appt_${Date.now().toString(36)}`,
      patientId: patient?.id,
      doctorId,
      date,
      time: slot,
      status: 'Pending',
      notes: '',
    };
    AppointmentRepository.save(appt);
    EventBus.emit(Topics.APPOINTMENT_CREATED, appt);
    setBooked(appt);
  }

  if (booked) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Appointment Booked</h1>
        <p className="text-slate-600 mb-6">
          Confirmed for <b>{booked.date}</b> at <b>{booked.time}</b>. Your doctor has been notified.
        </p>
        <button onClick={() => { setBooked(null); setSlot(null); }}
          className="px-4 py-2 bg-brand-600 text-white rounded">Book another</button>
      </div>
    );
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Book an Appointment</h1>

      <label className="block text-sm font-medium text-slate-700 mb-1">Doctor</label>
      <select className="w-full mb-4 px-3 py-2 border border-slate-300 rounded-md"
        value={doctorId} onChange={(e) => { setDoctorId(e.target.value); setSlot(null); }}>
        {doctorsSeed.map((d) => (
          <option key={d.id} value={d.id}>{d.name} — {d.specialization} (Rs {d.fee})</option>
        ))}
      </select>

      <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
      <input type="date" value={date} onChange={(e) => { setDate(e.target.value); setSlot(null); }}
        className="w-full mb-6 px-3 py-2 border border-slate-300 rounded-md" />

      <div className="text-sm font-medium text-slate-700 mb-2">Available slots</div>
      {slots.length === 0 && <p className="text-sm text-slate-500">No free slots on this date.</p>}
      <div className="grid grid-cols-3 gap-2 mb-6">
        {slots.map((s) => (
          <button key={s} type="button"
            onClick={() => setSlot(s)}
            className={`px-3 py-2 border rounded text-sm ${
              slot === s
                ? 'bg-brand-600 text-white border-brand-700'
                : 'bg-white border-slate-300 hover:border-brand-400'
            }`}>
            {s}
          </button>
        ))}
      </div>

      <button onClick={onBook} disabled={!slot}
        className="px-4 py-2 bg-brand-600 text-white font-semibold rounded-md hover:bg-brand-700 disabled:opacity-50">
        Book
      </button>
    </div>
  );
}

function todayISO() { return new Date().toISOString().slice(0, 10); }

function computeFreeSlots(doctorId, date) {
  if (!doctorId || !date) return [];
  const all = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
               '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
  const taken = new Set(
    AppointmentRepository.where((a) => a.doctorId === doctorId && a.date === date && a.status !== 'Cancelled')
      .map((a) => a.time)
  );
  return all.filter((t) => !taken.has(t));
}
