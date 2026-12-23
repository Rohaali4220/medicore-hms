# MediCore — Hospital Management System

**Course:** CS-414 Software Design and Architecture (Fall 2026)
**Instructor:** Mr. Asim Irshad
**Semester:** SE-V

A frontend-only hospital management system with six per-role portals: **Admin**, **Doctor**, **Patient**, **Pharmacy**, **Laboratory**, and **Front Desk**.

## Team

| Member | GitHub | Primary Portals | Architecture Share |
|--------|--------|-----------------|--------------------|
| Roha Ali | [@rohaali4220](https://github.com/rohaali4220) | Admin + Front Desk | Role Guards + Audit Log + **Proxy** |
| Abdul Raffay | [@f2024-1150-byte](https://github.com/f2024-1150-byte) | Doctor + Laboratory | Event Bus + **Observer** + **State** machines |
| Abdullah Safdar | [@abdullah1096](https://github.com/abdullah1096) | Patient + Insurance | Repository + **Strategy** + **Decorator** (billing) |
| Abdullah Bhatti | [@abd781-f](https://github.com/abd781-f) | Pharmacy + Dispense | Singleton DataStore + Demo Clock + **Factory** + **Chain of Responsibility** |

## Architecture

**Style:** Layered (N-Tier) with an Event Bus for cross-portal notifications.

```
┌───────────────────────────────────────────────────────┐
│  Presentation Layer                                   │
│  6 portal UIs, each behind a <RoleGuard>              │
└──────────────┬────────────────────────────────────────┘
               │
┌──────────────▼────────────────────────────────────────┐
│  Service / Controller Layer                           │
│  Scheduling, billing, prescription validation, …      │
└──────────────┬────────────────────────────────────────┘
               │
┌──────────────▼────────────────────────────────────────┐
│  Repository Layer                                     │
│  Patient / Appointment / Bill / … repositories        │
└──────────────┬────────────────────────────────────────┘
               │
┌──────────────▼────────────────────────────────────────┐
│  Data Layer                                           │
│  JSON seed files + localStorage                       │
└───────────────────────────────────────────────────────┘

  Event Bus — cross-cutting channel between portals
```

## Design Patterns

| # | Pattern | Family | Where it is used |
|---|---------|--------|------------------|
| 1 | Singleton | Creational | Central DataStore, SessionManager, AuditLogService |
| 2 | Factory | Creational | UserFactory creates Admin / Doctor / Patient / … |
| 3 | Observer | Behavioural | Appointment, prescription and lab result notices |
| 4 | State | Behavioural | Appointment, prescription, lab, bed, admission lifecycles |
| 5 | Strategy | Behavioural | Billing (cash/insurance/ward/private) |
| 6 | Chain of Responsibility | Behavioural | Dispense checks; discharge clearance |
| 7 | Decorator | Structural | Stacking charges onto a bill |
| 8 | **Proxy** | Structural | Role-based access + audit on medical records |
| 9 | Repository | Structural | Patient / Appointment / Bill repositories |
| 10 | Facade | Structural | `PatientAdmissionFacade` (registration + bed + bill) |

## Run

```bash
npm install
npm run dev        # opens http://localhost:5173
npm test           # unit tests (Vitest)
```

## Demo Credentials

See `src/data/users.json`. Example:

- Admin — `admin / admin123`
- Doctor — `drhassan / doctor123`
- Patient — `ali / patient123`
- Pharmacy — `pharma / pharma123`
- Lab — `labtech / lab123`
- Front Desk — `frontdesk / front123`

## Repository Layout

```
src/
├── components/auth/        ← RoleGuard (Roha)
├── services/               ← SessionManager, AuditLogService (Roha), EventBus (Raffay), DataStore (Bhatti)
├── patterns/
│   ├── proxy/              ← MedicalRecordProxy (Roha)
│   ├── observer/           ← (Raffay)
│   ├── state/              ← (Raffay)
│   ├── strategy/           ← (Safdar)
│   ├── decorator/          ← (Safdar)
│   ├── factory/            ← (Bhatti)
│   └── chain/              ← (Bhatti)
├── portals/
│   ├── admin/              ← Roha
│   ├── doctor/             ← Raffay
│   ├── patient/            ← Safdar
│   ├── pharmacy/           ← Bhatti
│   ├── lab/                ← Raffay
│   └── frontdesk/          ← Roha
└── data/                   ← JSON seed files
```

## Contribution Rules

- Each member commits from **their own GitHub account**.
- Branch naming: `feat/<portal>-<feature>`, e.g. `feat/doctor-appointments`.
- Open a PR into `main`; at least one teammate reviews.

## License

MIT — see [LICENSE](LICENSE).
