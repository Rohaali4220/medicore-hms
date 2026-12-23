# Observer pattern — MediCore

## Where it lives in the code

The Observer pattern in MediCore is wired through the **EventBus** at
`src/services/EventBus.js`.

- **Publishers** are the services that announce something happened
  (`AppointmentService.create` emits `appointment.created`, `LabService.report`
  emits `lab.result_reported`, etc.).
- **Subscribers** are anything that reacts. The main built-in subscriber is
  `src/services/NotificationService.js`, which translates every event into the
  right notifications for the right users (FR-D7, FR-L4, FR-P8).

## Why not just call `NotificationService.push(...)` directly?

That would couple every domain service to every consumer of its events. Three
problems:

1. **New reactions mean new edits in old services.** When Bhatti adds a
   low-stock alert that also wants to listen to `prescription.dispensed`,
   he'd have to edit `PrescriptionService`.
2. **Testing becomes painful.** A test of `AppointmentService.create` would
   have to stub notifications, the pharmacy inbox, the admin dashboard, …
3. **Cross-tab updates break.** The Scope rule says an action in one portal
   must be visible in another open tab. A direct call runs only in the tab
   that made it; publishing through the bus mirrors to other tabs via a
   `storage` event.

## Rule for teammates

If your portal needs to react to something that happens in another portal,
**subscribe via `EventBus.on(topic, listener)`** — don't reach into the other
portal's service.

If your portal causes something that another portal should know about,
**emit the canonical topic from `Topics`** — add a new one there if needed.
