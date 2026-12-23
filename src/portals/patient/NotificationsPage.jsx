import { useState } from 'react';
import { SessionManager } from '../../services/SessionManager.js';
import { NotificationService } from '../../services/NotificationService.js';

/**
 * NotificationsPage — FR-P8.
 *
 * Shows every notification for the signed-in patient. The wiring that pushes
 * them here lives in Raffay's NotificationService (Observer on the EventBus).
 *
 * Owner: Abdullah Safdar.
 */
export default function NotificationsPage() {
  const patient = SessionManager.getUser();
  const [items, setItems] = useState(
    () => NotificationService.listFor(patient?.id).slice().reverse()
  );

  function markAll() {
    NotificationService.markAllRead(patient?.id);
    setItems(NotificationService.listFor(patient?.id).slice().reverse());
  }

  const tone = {
    success: 'bg-green-50 border-green-200 text-green-800',
    info:    'bg-blue-50 border-blue-200 text-blue-800',
    warn:    'bg-amber-50 border-amber-200 text-amber-800',
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Notifications</h1>
        {items.length > 0 && (
          <button onClick={markAll} className="text-sm text-brand-600 hover:underline">
            Mark all as read
          </button>
        )}
      </div>
      {items.length === 0 && <p className="text-slate-500">No notifications yet.</p>}
      <div className="space-y-2">
        {items.map((n) => (
          <div key={n.id} className={`p-3 rounded-lg border ${tone[n.kind] ?? tone.info} ${n.read ? 'opacity-70' : ''}`}>
            <div className="text-sm">{n.text}</div>
            <div className="text-xs mt-1 opacity-70">{new Date(n.ts).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
