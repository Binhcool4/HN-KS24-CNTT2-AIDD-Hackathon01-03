# FitSlot Booking – Implementation Plan

## Step 1: Feature 4.1 (Sorting, Category Filter, Check-in)
- **Files**:
  - `BookingRepository.java`: Add `findAllByOrderBySessionDateAscStartTimeAscIdAsc()`.
  - `BookingService.java`: Update `listBookings(status, category)` and add `checkInBooking(id)`.
  - `BookingController.java`: Add `category` param to `GET /api/bookings`, add `POST /api/bookings/{id}/check-in`.
  - `bookingsApi.js`, `App.jsx`: Add category filter dropdown and Check-in button.
- **Verification**:
  - `GET /api/bookings` returns #18 (`2026-11-12`) first, ordered by date/time/id.
  - `GET /api/bookings?status=BOOKED&category=YOGA` filters correctly; `category=INVALID` returns `400`.
  - `POST /api/bookings/1/check-in` returns `200` (`CHECKED_IN`); `POST /api/bookings/2/check-in` (future) returns `409`; `POST /api/bookings/999/check-in` returns `404`.

## Step 2: Feature 4.2 (Reschedule & History)
- **Files**:
  - `RescheduleLog.java`, `RescheduleLogRepository.java`, `RescheduleBookingRequest.java`.
  - `BookingService.java`: Add `roundToThousand`, `reschedulePercent`, `getBookingDetail`, `rescheduleBooking`.
  - `BookingController.java`: Add `GET /api/bookings/{id}` and `POST /api/bookings/{id}/reschedule`.
  - `bookingsApi.js`, `App.jsx`: Add Reschedule form/modal and History display.
- **Verification**:
  - Reschedule #8 (`185,000`) to `2026-12-26 07:00` → `fee = 19000` (10% rounded).
  - Reschedule #5 (`220,000`) to `2026-12-23 10:00` → `409` (overlaps #4 `09:00-10:30`); to `10:30` → `200` (back-to-back allowed, `fee = 22000`).
  - Reschedule #9 (already 2 times) → `409`.
  - Reschedule #1 (today) → `409`; invalid date/time → `400`; #999 → `404`.
  - History persists in `reschedule_logs` across page reload.

## Step 3: Feature 4.3 (Cancellation, No-Show, Monthly Report)
- **Files**:
  - `BookingStatus.java`: Add `NO_SHOW`.
  - `CancelBookingRequest.java`, `MonthlyCategoryReport.java`.
  - `BookingService.java`: Add `cancelBooking`, `markNoShow`, `getMonthlyReport`.
  - `BookingController.java`, `ReportController.java`.
  - `bookingsApi.js`, `App.jsx`: Add Cancel buttons/modal (`MEMBER`/`GYM`), No-Show button, and Monthly Report section.
- **Verification**:
  - `MEMBER` cancel #4 (`220,000`, 1 day before) → `cancelFee = 66000`, `refundAmount = 154000`.
  - `MEMBER` cancel #1 (`185,000`, same day) → `cancelFee = 93000`, `refundAmount = 92000`.
  - `MEMBER` cancel #8 (`185,000`, 3 days before) → `cancelFee = 0`, `refundAmount = 185000`.
  - `GYM` cancel #9 (`150,000`, `rescheduleFee = 45000`) → `cancelFee = 0`, `refundAmount = 195000`.
  - `POST /api/bookings/14/no-show` → `NO_SHOW`, `cancelFee = 250000`, `refundAmount = 0`.
  - `GET /api/reports/monthly?month=2026-11` and `2026-12` match expected counts and revenue; `month=2026-13` → `400`.

## Step 4: Review `sample-agent.diff`, Real Tests, Build & Submission
- Analyze all 3 bugs in `sample-agent.diff` and document in `submission.md`.
- Reload `init.sql`, run real `curl.exe` & UI tests for 4.1, 4.2, 4.3, run `npm run build`, record outputs in `submission.md`.
- Verify `git status` is clean, `git diff --stat` is within scope, and all commits are pushed/ready.
