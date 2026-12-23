import { useState } from 'react';
import { AuditLogService } from '../../services/AuditLogService.js';

/**
 * Admin Audit Log Viewer — FR-A8.
 *
 * Shows every entry the MedicalRecordProxy (and other admin actions) wrote
 * to the AuditLogService. Highlights role-based access, emergency reads, and
 * denied attempts.
 *
 * Owner: Roha Ali.
 */
export default function AuditLogView() {
  const [filter, setFilter] = useState('');
  const [tick, setTick] = useState(0); // force re-read

  const entries = AuditLogService.all({ limit: 500 })
    .filter((e) => !filter.trim() || JSON.stringify(e).toLowerCase().includes(filter.toLowerCase()));

  const tone = (e) => e.denied
    ? 'border-red-200 bg-red-50 text-red-800'
    : e.action.startsWith('EMERGENCY')
      ? 'border-amber-200 bg-amber-50 text-amber-800'
      : 'border-slate-200 bg-white';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Audit Log</h1>
        <div className="flex gap-2">
          <input
            placeholder="Filter by actor, action, or target"
            className="px-3 py-1.5 border border-slate-300 rounded text-sm w-72"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <button onClick={() => setTick(tick + 1)}
            className="px-3 py-1.5 bg-brand-50 text-brand-700 border border-brand-200 rounded text-sm">
            Refresh
          </button>
        </div>
      </div>

      {entries.length === 0 && (
        <p className="text-slate-500">
          No audit entries yet. Sign in as a user and open a medical record to
          see the Proxy write an entry here.
        </p>
      )}

      <div className="space-y-1.5">
        {entries.map((e) => (
          <div key={e.id} className={`p-3 border rounded text-sm ${tone(e)}`}>
            <div className="flex justify-between gap-4">
              <div>
                <code className="font-semibold">{e.action}</code>
                {' '}by <b>{e.actorRole}</b> ({e.actorId})
                {' '}→ <code>{e.target}</code>
              </div>
              <div className="text-xs opacity-70 whitespace-nowrap">{new Date(e.timestamp).toLocaleString()}</div>
            </div>
            {e.reason && <div className="text-xs mt-1 opacity-80">Reason: {e.reason}</div>}
            {e.denied && <div className="text-xs mt-1 font-semibold">⨯ Access denied.</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
