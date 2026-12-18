# FitSlot Booking – Business Specification

## 1. Scope & Out of Scope
### In Scope
- Fix booking list ordering and add class category filtering + check-in (Section 4.1).
- Reschedule booking with fee calculation and persistent history in MySQL + UI (Section 4.2).
- Cancel booking with time-based penalty/refund, self-decided no-show rule, and monthly revenue report (Section 4.3).

### Out of Scope (Do Not Implement)
- User authentication, login, or role-based access control.
- CRUD management for trainers or member profiles.
- Online payment gateway integration or email/SMS notifications.
- Modifying `FITSLOT_TODAY=2026-12-22`, `database/init.sql`, or `sample-agent.diff`.

---

## 2. Feature 4.1: List Ordering, Category Filter & Check-in
### 2.1 Booking List Ordering & Filtering
- **Endpoint**: `GET /api/bookings?status={status}&category={category}`
- **Ordering**: Always sorted by `sessionDate ASC`, then `startTime ASC`, then `id ASC` (even when `status` and/or `category` filters are applied).
- **Category Filter**: Optional `category` query parameter (`YOGA`, `BOXING`, `FITNESS`), combinable with `status`.
  - Invalid `category` value → `400 Bad Request` (`{ "error": "Invalid category filter" }`).
- **UI**: Add category dropdown next to status dropdown.

### 2.2 Check-in
- **Endpoint**: `POST /api/bookings/{id}/check-in`
- **Rules & Edge Cases**:
  - Booking ID not found → `404 Not Found`.
  - Booking status is not `BOOKED` (`CHECKED_IN`, `CANCELLED`, `NO_SHOW`) → `409 Conflict`.
  - `booking.sessionDate != TODAY` (past or future date) → `409 Conflict`.
  - Valid → set `status = CHECKED_IN`, save, return `200 OK` with `{ "booking": ... }`.
- **UI**: Add a `Check-in` button on booking rows (and disable/hide or show clear feedback when not eligible).

---

## 3. Feature 4.2: Reschedule & History
- **Endpoints**:
  - `GET /api/bookings/{id}` → returns `{ "booking": ..., "history": [...] }`.
  - `POST /api/bookings/{id}/reschedule` with body `{ "newDate": "YYYY-MM-DD", "newStartTime": "HH:mm" }`.
- **Validation & Edge Cases**:
  1. Booking ID not found → `404 Not Found`.
  2. Status is not `BOOKED` → `409 Conflict`.
  3. Current `booking.sessionDate <= TODAY` (today or in the past) → `409 Conflict`.
  4. `booking.rescheduleCount >= 2` → `409 Conflict`.
  5. `newDate`: must match `YYYY-MM-DD`, be a real calendar date, `newDate > TODAY`, and `newDate <= booking.sessionDate + 7 days` → otherwise `400 Bad Request`.
  6. `newStartTime`: must match `HH:mm`, minute `00` or `30`, `>= 06:00`, and `newStartTime + trainer.sessionMinutes <= 22:00` → otherwise `400 Bad Request`.
  7. `newDate == booking.sessionDate && newStartTime == booking.startTime` → `400 Bad Request`.
  8. Trainer conflict: check trainer's bookings on `newDate` with status in `[BOOKED, CHECKED_IN]`, excluding `booking.id`. If any overlaps `[newStartTime, newStartTime + sessionMinutes)` → `409 Conflict`. (`CANCELLED` bookings do NOT block; back-to-back sessions do NOT conflict.)
- **Fee Calculation**:
  - Based on `newStartTime` and `booking.price`:
    - `< 12:00`: `10%`
    - `12:00` to `< 17:00`: `20%`
    - `>= 17:00`: `30%`
  - Round to nearest 1,000 VND (`>= 500` rounds up).
- **Persistence & Response**:
  - Update `sessionDate`, `startTime`, increment `rescheduleCount`, add `fee` to `rescheduleFee`.
  - Insert row into `reschedule_logs` (`booking_id`, `old_date`, `old_start_time`, `new_date`, `new_start_time`, `fee`, `created_at = TODAY`).
  - Return `200 OK` with `{ "booking": ..., "fee": fee, "history": [...] }`.
- **UI**: Reschedule modal/inline form and a History viewer per booking that persists across page reloads.

---

## 4. Feature 4.3: Cancellation, No-Show Decision & Monthly Report
### 4.1 Cancellation
- **Endpoint**: `POST /api/bookings/{id}/cancel` with body `{ "cancelledBy": "MEMBER" | "GYM" }`
- **Rules & Edge Cases**:
  - Booking ID not found → `404 Not Found`.
  - Status is not `BOOKED` → `409 Conflict`.
  - `cancelledBy` missing or not in `{MEMBER, GYM}` → `400 Bad Request`.
  - `daysBefore = ChronoUnit.DAYS.between(TODAY, booking.sessionDate)`:
    - If `cancelledBy == MEMBER`:
      - `daysBefore >= 3`: penalty `0%`
      - `daysBefore == 1 || daysBefore == 2`: penalty `30%`
      - `daysBefore == 0`: penalty `50%`
      - (If `daysBefore < 0`, see No-Show rule below: past `BOOKED` sessions cannot be cancelled normally → `409 Conflict`.)
      - `cancelFee = roundToNearestThousand(price * percent / 100)`
      - `refundAmount = price - cancelFee` (reschedule fees are NOT refunded)
    - If `cancelledBy == GYM`:
      - `cancelFee = 0`
      - `refundAmount = price + rescheduleFee`
  - Set `status = CANCELLED`, `cancelledBy`, `cancelledDate = TODAY`, `cancelFee`, `refundAmount`.
  - Return `200 OK` with `{ "booking": ... }`.
  - After `CANCELLED`, `check-in` or `reschedule` on that booking → `409 Conflict`.

### 4.2 Self-Decided Rule: Member No-Show (Học viên vắng mặt)
- **Câu hỏi**: Khi một buổi tập đã qua ngày tập (`sessionDate < TODAY`), vẫn ở trạng thái `BOOKED` và chưa check-in (học viên vắng mặt, VD buổi #14 ngày `2026-12-19`), hệ thống xử lý thế nào: có tính phí không, tính bao nhiêu, chuyển sang trạng thái nào, và xử lý bằng thao tác nào?
- **Quyết định**:
  - **Trạng thái**: Chuyển buổi từ `BOOKED` sang `NO_SHOW` (thêm `NO_SHOW` vào enum `BookingStatus`).
  - **Phí & hoàn tiền**: Phạt **100% giá buổi** (`cancelFee = booking.price`, `refundAmount = 0`, phí đổi lịch đã trả không hoàn), `cancelledBy = null`, `cancelledDate = null`.
  - **Thao tác & điều kiện**: Endpoint `POST /api/bookings/{id}/no-show` và nút **Vắng mặt** trên giao diện. Chỉ cho phép khi `status == BOOKED` và `sessionDate < TODAY`; nếu không tồn tại → `404`, nếu sai trạng thái hoặc `sessionDate >= TODAY` → `409`. Sau khi chuyển sang `NO_SHOW`, không thể check-in, đổi lịch hay huỷ (`409`).
  - **Lý do**: Học viên không đến tập và không báo huỷ trước khiến HLV đã giữ khung giờ và mất cơ hội nhận học viên khác; phòng tập thu 100% phí buổi và tách riêng trạng thái `NO_SHOW` để không nhầm với buổi đã tập (`CHECKED_IN`) hay buổi đã huỷ (`CANCELLED`).
- **Ca kiểm**:
  - Buổi #14 (`Cao Minh Tri`, `2026-12-19`, `19:00`, `price = 250000`, `status = BOOKED`).
  - Gọi `POST /api/bookings/14/no-show` (với `TODAY = 2026-12-22`) → `200 OK`, `status = NO_SHOW`, `cancelFee = 250000`, `refundAmount = 0`.
  - Gọi tiếp `POST /api/bookings/14/check-in` hoặc `POST /api/bookings/14/cancel` → `409 Conflict`.

### 4.3 Monthly Report
- **Endpoint**: `GET /api/reports/monthly?month=YYYY-MM`
- **Rules & Edge Cases**:
  - `month` missing or invalid format (not `YYYY-MM` or invalid month like `2026-13`) → `400 Bad Request`.
  - Filter bookings where `sessionDate` is in the given `YearMonth`.
  - Group by all 3 categories (`YOGA`, `BOXING`, `FITNESS`), always returning all 3 (0s if no sessions).
  - For each category:
    - `checkedInCount`: count of `CHECKED_IN` sessions
    - `cancelledCount`: count of `CANCELLED` sessions
    - `revenue`: sum of `(price + rescheduleFee - refundAmount)` for `CHECKED_IN` and `CANCELLED` sessions (`BOOKED` and `NO_SHOW` excluded).
- **UI**: Month picker + summary table showing the 3 categories and totals.
