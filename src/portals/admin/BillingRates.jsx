import { useState } from 'react';

/** Billing Rates — FR-A6 (configure rates). Owner: Roha Ali. */
const KEY = 'medicore.billing_rates';
const DEFAULTS = {
  consultationDefault: 2000,
  generalWardPerNight: 5000,
  privateWardPerNight: 12000,
  labTestDefault: 1500,
  serviceTaxPercent: 5,
};

function load() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : { ...DEFAULTS }; }
  catch { return { ...DEFAULTS }; }
}

export default function BillingRates() {
  const [rates, setRates] = useState(load);
  const [saved, setSaved] = useState(false);

  function change(k, v) { setRates({ ...rates, [k]: parseFloat(v) || 0 }); setSaved(false); }
  function onSave(e) {
    e.preventDefault();
    try { localStorage.setItem(KEY, JSON.stringify(rates)); setSaved(true); } catch { /* */ }
  }
  function reset() { setRates({ ...DEFAULTS }); setSaved(false); }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Billing Rates</h1>
      <p className="text-slate-600 mb-6 text-sm">
        These rates feed the Decorator stack used by BillingService. The Strategy
        the patient chose (cash / insurance / gov panel) applies on top.
      </p>

      <form onSubmit={onSave} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        {[
          ['consultationDefault', 'Default consultation fee (Rs)'],
          ['generalWardPerNight', 'General ward per night (Rs)'],
          ['privateWardPerNight', 'Private ward per night (Rs)'],
          ['labTestDefault',      'Default lab test (Rs)'],
          ['serviceTaxPercent',   'Service tax (%)'],
        ].map(([k, label]) => (
          <div key={k} className="flex justify-between items-center gap-3">
            <label className="text-sm text-slate-700">{label}</label>
            <input type="number" className="px-3 py-1.5 border border-slate-300 rounded w-32 text-right"
              value={rates[k]} onChange={(e) => change(k, e.target.value)} />
          </div>
        ))}
        <div className="pt-3 flex gap-2">
          <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded">Save</button>
          <button type="button" onClick={reset} className="px-4 py-2 border border-slate-300 rounded">Reset</button>
        </div>
        {saved && <p className="text-green-700 text-sm">Saved.</p>}
      </form>
    </div>
  );
}
