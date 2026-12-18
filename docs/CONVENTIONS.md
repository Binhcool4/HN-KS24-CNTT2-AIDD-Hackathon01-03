# FitSlot Booking – Project Conventions

## 1. General & Naming
- All new files, classes, methods, variables, database tables, and columns must use meaningful English names.
- Follow existing Spring Boot package layout under `com.fitslot`:
  - `controller/` for REST endpoints (`/api/...`)
  - `service/` for business logic and validation
  - `repository/` for Spring Data JPA interfaces
  - `model/` for JPA entities and enums
  - `dto/` for request/response payloads
  - `exception/` for `ApiException` and `GlobalExceptionHandler`
- Frontend code lives in `fitslot-booking/frontend/src/` with API helpers in `src/api/bookingsApi.js` and UI in `src/App.jsx` and `src/styles.css`.

## 2. System & Domain Rules
- System current date `TODAY` is read from `fitslot.today` (`FITSLOT_TODAY=2026-12-22` in `.env`). Never hardcode `TODAY` in business logic; always use `getToday()`.
- Operating hours: `06:00` to `22:00`. Start time minutes must be `00` or `30`. End time = `startTime + trainer.sessionMinutes` must be `<= 22:00`.
- Time overlap rule: Two sessions `[startA, endA)` and `[startB, endB)` overlap iff `startA.isBefore(endB) && startB.isBefore(endA)`. Back-to-back sessions (`endA == startB`) do not overlap.
- Active slot-holding statuses: `BOOKED` and `CHECKED_IN`. `CANCELLED` (and `NO_SHOW`) do not hold trainer time slots.
- Currency & Rounding: All monetary values are integer VND. Round to the nearest 1,000 VND with half-up at 500 VND:
  - `(amount + 500) / 1000 * 1000` (e.g., `18500 -> 19000`, `18499 -> 18000`, `37000 -> 37000`).

## 3. Error Handling & API Contract
- All errors return JSON `{ "error": "<clear message>" }` via `ApiException` and `GlobalExceptionHandler`:
  - `400 Bad Request`: invalid input format, missing required fields, invalid enum/date/time, out-of-range `newDate`.
  - `404 Not Found`: booking or trainer ID does not exist.
  - `409 Conflict`: invalid state transition, trainer schedule conflict, deadline/limit violations.

## 4. Database & Git Hygiene
- Do NOT modify `fitslot-booking/database/init.sql` or `sample-agent.diff`.
- New tables (e.g., `reschedule_logs`) must be auto-created by JPA (`spring.jpa.hibernate.ddl-auto=update`) so the app works cleanly after `init.sql` is re-run.
- Never commit `.env`, `backend/build/`, `backend/.gradle/`, `frontend/node_modules/`, `frontend/dist/`, or `.idea/`.
- Verify changes by running `.\gradlew.bat bootRun` (or tests), real `curl.exe` / browser tests, and `npm run build` in `frontend/`.
