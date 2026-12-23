import { useMemo, useState } from 'react';
import { EventBus, Topics } from '../../services/EventBus.js';
import { PrescriptionLifecycle } from '../../patterns/state/lifecycles.js';
import { AllergyCheck, InteractionCheck, StockCheck, runChain } from '../../patterns/chain/DispenseChecks.js';
import { PrescriptionRepository, PatientRepository } from '../../repositories/index.js';
import medicinesSeed from '../../data/medicines.json';

/**
 * DispenseQueue — FR-M2, FR-M3, FR-M4, FR-M5.
 *
 * Shows every "dispensable" prescription. Clicking Dispense runs the CHAIN OF
 * RESPONSIBILITY (allergy → interactions → stock). If any check fails, the
 * dispense is refused with the exact reason and nothing in the chain after
 * that check runs. If every check passes, the PrescriptionLifecycle state
 * machine moves the prescription to Dispensed and the EventBus notifies the
 * patient and the doctor.
 *
 * Owner: Abdullah Bhatti.
 */
export default function DispenseQueue() {
  const [queue, setQueue] = useState(() =>
    PrescriptionRepository.where((r) => r.status === 'Issued' || r.status === 'PartlyDispensed')
  );
  const [stock, setStock] = useState(() => buildStockMap(medicinesSeed));
  const [log, setLog] = useState([]);  // feedback for recent dispense attempts

  function dispense(rx) {
    const patient = PatientRepository.byId(rx.patientId);
    const result = runChain(
      [new AllergyCheck(), new InteractionCheck(), new StockCheck(stock)],
      { prescription: rx, patient }
    );

    if (!result.ok) {
      setLog((xs) => [{ rxId: rx.id, ok: false, code: result.code, reason: result.reason, at: new Date().toISOString() }, ...xs]);
      return;
    }

    // Decrement stock for each item dispensed.
    const newStock = { ...stock };
    for (const item of rx.items) {
      const key = Object.keys(newStock).find((k) =>
        (item.name || '').toLowerCase().includes(k.toLowerCase())
      );
      if (key != null) newStock[key] = Math.max(0, newStock[key] - 1);
    }
    setStock(newStock);

    const nextStatus = PrescriptionLifecycle.transition(rx.status, 'dispense_full');
    const updated = { ...rx, status: nextStatus, dispensedAt: new Date().toISOString() };
    PrescriptionRepository.save(updated);
    EventBus.emit(Topics.PRESCRIPTION_DISPENSED, updated);

    setQueue((xs) => xs.filter((x) => x.id !== rx.id));
    setLog((xs) => [{ rxId: rx.id, ok: true, at: updated.dispensedAt }, ...xs]);
  }

  const lowStock = useMemo(
    () => Object.entries(stock).filter(([, qty]) => qty <= 5),
    [stock]
  );

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Dispense Queue</h1>
        {lowStock.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded text-sm">
            <b>Low stock:</b> {lowStock.map(([k, q]) => `${k} (${q})`).join(', ')}
          </div>
        )}
      </div>

      {queue.length === 0 && <p className="text-slate-500">Queue is empty.</p>}

      <div className="space-y-3">
        {queue.map((rx) => (
          <div key={rx.id} className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium text-slate-800">Prescription {rx.id}</div>
                <div className="text-sm text-slate-500">
                  Patient: {PatientRepository.byId(rx.patientId)?.name ?? rx.patientId}
                </div>
                <ul className="text-sm text-slate-700 mt-2 list-disc pl-5">
                  {rx.items.map((it, i) => (
                    <li key={i}>{it.name} · {it.dosage} · {it.duration}</li>
                  ))}
                </ul>
              </div>
              <button onClick={() => dispense(rx)}
                className="px-3 py-1.5 text-sm bg-brand-600 text-white rounded hover:bg-brand-700">
                Dispense
              </button>
            </div>
          </div>
        ))}
      </div>

      {log.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-700 mb-2">Recent attempts</h2>
          <ul className="space-y-1">
            {log.slice(0, 10).map((entry, i) => (
              <li key={i} className={`text-sm ${entry.ok ? 'text-green-700' : 'text-red-700'}`}>
                [{new Date(entry.at).toLocaleTimeString()}] {entry.rxId}
                {entry.ok ? ' — dispensed ✓' : ` — refused: ${entry.code} — ${entry.reason}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function buildStockMap(medicines) {
  // key the stock by a short name token so the StockCheck can match prescription items loosely.
  const map = {};
  for (const m of medicines) {
    const token = (m.name.split(' ')[0] || m.name).toLowerCase();
    map[token] = m.stock;
  }
  return map;
}
