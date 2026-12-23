import { useState } from 'react';
import { DemoClock } from '../../services/DemoClock.js';

/**
 * DemoClockControl — a small admin panel to advance or reset the demo clock,
 * so time-based rules can be shown in seconds during a walkthrough.
 *
 * Owner: Abdullah Bhatti.
 */
export default function DemoClockControl() {
  const [now, setNow] = useState(() => DemoClock.now().toISOString());

  function bump(args) {
    DemoClock.advance(args);
    setNow(DemoClock.now().toISOString());
  }
  function reset() {
    DemoClock.reset();
    setNow(DemoClock.now().toISOString());
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 max-w-md">
      <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Demo clock</div>
      <div className="text-lg font-mono text-slate-800 mb-3">{now}</div>
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => bump({ minutes: 30 })}  className="px-2 py-1 border border-slate-300 rounded text-sm">+30 min</button>
        <button onClick={() => bump({ hours: 1 })}     className="px-2 py-1 border border-slate-300 rounded text-sm">+1 hr</button>
        <button onClick={() => bump({ days: 1 })}      className="px-2 py-1 border border-slate-300 rounded text-sm">+1 day</button>
      </div>
      <button onClick={reset} className="mt-3 text-sm text-red-600 hover:underline">Reset to real time</button>
    </div>
  );
}
