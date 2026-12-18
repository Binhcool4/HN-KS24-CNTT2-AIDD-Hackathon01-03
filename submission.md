# PHIẾU NỘP BÀI – HACKATHON 01

- **Mã đề:** 03
- **Họ và tên:** Triệu Quốc Bình
- **Lớp:** KS24-CNTT2
- **Link repository GitHub:** https://github.com/Binhcool4/HN-KS24-CNTT2-AIDD-Hackathon01-03
- **Hệ điều hành:** (Windows / macOS) Windows
- **Phiên bản Java, Node.js:** Java 17, Node 20

---

## 1. Tài liệu chuẩn bị trước khi giao việc cho agent (mục 4.5)

Ghi đường dẫn các tệp quy ước dự án, đặc tả và kế hoạch trong repository (giảng viên chấm trực tiếp trên các tệp này). Ghi rõ tệp và mục chứa quyết định của bạn về trường hợp học viên vắng mặt (mục 4.3):

```text
- Quy ước dự án: docs/CONVENTIONS.md
- Đặc tả nghiệp vụ (gồm trường hợp biên, phạm vi không làm): docs/SPEC.md
- Kế hoạch thực hiện & cách kiểm: docs/PLAN.md
- Quyết định trường hợp học viên vắng mặt (mục 4.3): docs/SPEC.md, mục "4.2 Self-Decided Rule: Member No-Show (Học viên vắng mặt)"
```

---

## 2. Bằng chứng chạy thật – mục 4.1 (Thứ tự danh sách, lọc theo loại lớp, check-in)

Ghi đầu vào và kết quả chạy thật: ca thành công và ca lỗi (VD: thứ tự danh sách sau khi sửa, lọc loại lớp, loại sai, check-in đúng ngày, check-in khác ngày, check-in buổi không tồn tại).

```shell
curl.exe -s "http://localhost:8080/api/bookings" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.bookings.slice(0,3).map(b=>b.id+':'+b.sessionDate+' '+b.startTime+' '+b.trainer.category+' '+b.status).join('\n'))"
curl.exe -s "http://localhost:8080/api/bookings?status=BOOKED&category=YOGA" | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.bookings.map(b=>b.id+':'+b.sessionDate+' '+b.startTime+' '+b.trainer.category+' '+b.status).join('\n'))"
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/bookings?category=INVALID"
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/1/check-in"
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/2/check-in"
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/999/check-in"
```

```text
=== 4.1.1 GET /api/bookings (first 3) ===
18:2026-11-12 08:00 YOGA CHECKED_IN
17:2026-11-20 18:00 FITNESS CANCELLED
16:2026-11-28 09:00 BOXING CHECKED_IN

=== 4.1.2 GET /api/bookings?status=BOOKED&category=YOGA ===
1:2026-12-22 07:00 YOGA BOOKED
8:2026-12-25 19:00 YOGA BOOKED
9:2026-12-27 08:00 YOGA BOOKED
21:2026-12-30 12:00 YOGA BOOKED

=== 4.1.3 GET /api/bookings?category=INVALID ===
{"error":"Invalid category filter"}
HTTP 400

=== 4.1.4 POST /api/bookings/1/check-in (valid) ===
{"booking":{"id":1,"trainer":{"id":1,"name":"Nguyen Thu Ha","category":"YOGA","sessionPrice":185000,"sessionMinutes":60},"memberName":"Nguyen Minh Anh","sessionDate":"2026-12-22","startTime":"07:00","price":185000,"status":"CHECKED_IN","rescheduleCount":0,"rescheduleFee":0,"cancelFee":0,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,"endTime":"08:00"}}
HTTP 200

=== 4.1.5 POST /api/bookings/2/check-in (wrong date) ===
{"error":"Check-in is only allowed on the session date"}
HTTP 409

=== 4.1.6 POST /api/bookings/999/check-in (not found) ===
{"error":"Booking not found"}
HTTP 404
```

---

## 3. Bằng chứng chạy thật – mục 4.2 (Đổi lịch và lịch sử)

Ghi các ca: đổi sang từng khung giờ (có ca làm tròn phí), trùng giờ HLV, buổi nối tiếp đúng giờ kết thúc, đổi lần 3, ngày hoặc giờ mới sai, buổi hôm nay, xem lịch sử.

```shell
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/8/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\",\"newStartTime\":\"07:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/8/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\",\"newStartTime\":\"12:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/8/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\",\"newStartTime\":\"17:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/5/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-23\",\"newStartTime\":\"10:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/5/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-23\",\"newStartTime\":\"10:30\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/7/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-26\",\"newStartTime\":\"18:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/3/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-23\",\"newStartTime\":\"09:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/2/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2027-01-01\",\"newStartTime\":\"09:00\"}'
curl.exe -s "http://localhost:8080/api/bookings/8"
```

```text
=== 4.2.1 Reschedule #8 to 2026-12-26 07:00 (10% rounded -> 19000) ===
{"history":[{"id":1,"bookingId":8,"oldDate":"2026-12-25","oldStartTime":"19:00","newDate":"2026-12-26","newStartTime":"07:00","fee":19000,"createdAt":"2026-12-22"}],"fee":19000,"booking":{"id":8,"sessionDate":"2026-12-26","startTime":"07:00","price":185000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":19000,...}}
HTTP 200

=== 4.2.2 Reschedule #8 to 2026-12-26 12:00 (20% -> 37000) ===
{"history":[...],"fee":37000,"booking":{"id":8,"sessionDate":"2026-12-26","startTime":"12:00","price":185000,"status":"BOOKED","rescheduleCount":2,"rescheduleFee":56000,...}}
HTTP 200

=== 4.2.3 Reschedule #8 3rd time (409) ===
{"error":"Maximum reschedule limit (2) reached"}
HTTP 409

=== 4.2.4 Reschedule #5 to 2026-12-23 10:00 (overlap #4 -> 409) ===
{"error":"The trainer already has a session at the new time"}
HTTP 409

=== 4.2.5 Reschedule #5 to 2026-12-23 10:30 (back-to-back -> 200) ===
{"history":[{"id":3,"bookingId":5,"oldDate":"2026-12-26","oldStartTime":"17:00","newDate":"2026-12-23","newStartTime":"10:30","fee":22000,"createdAt":"2026-12-22"}],"fee":22000,"booking":{"id":5,"sessionDate":"2026-12-23","startTime":"10:30","price":220000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":22000,...}}
HTTP 200

=== 4.2.6 Reschedule #7 to 2026-12-26 18:00 (cancelled #6 ignored, 30% -> 53000) ===
{"history":[{"id":4,"bookingId":7,"oldDate":"2026-12-28","oldStartTime":"07:00","newDate":"2026-12-26","newStartTime":"18:00","fee":53000,"createdAt":"2026-12-22"}],"fee":53000,"booking":{"id":7,"sessionDate":"2026-12-26","startTime":"18:00","price":175000,"status":"BOOKED","rescheduleCount":1,"rescheduleFee":53000,...}}
HTTP 200

=== 4.2.7 Reschedule #3 (today -> 409) ===
{"error":"Reschedule at least 1 day before the session"}
HTTP 409

=== 4.2.8 Reschedule #2 > 7 days (400) ===
{"error":"newDate is at most 7 days after the current session date"}
HTTP 400

=== 4.2.9 GET /api/bookings/8 (history) ===
{"booking":{"id":8,"rescheduleCount":2,"rescheduleFee":56000,...},"history":[{"id":1,"bookingId":8,"oldDate":"2026-12-25","oldStartTime":"19:00","newDate":"2026-12-26","newStartTime":"07:00","fee":19000,"createdAt":"2026-12-22"},{"id":2,"bookingId":8,"oldDate":"2026-12-26","oldStartTime":"07:00","newDate":"2026-12-26","newStartTime":"12:00","fee":37000,"createdAt":"2026-12-22"}]}
```

---

## 4. Bằng chứng chạy thật – mục 4.3 (Huỷ buổi và báo cáo)

Ghi các ca: MEMBER huỷ báo trước 1–2 ngày, huỷ đúng ngày tập, báo trước từ 3 ngày, GYM huỷ buổi đã đổi lịch, bên huỷ sai, huỷ buổi đã check-in, học viên vắng mặt (theo quyết định của bạn), báo cáo một tháng, báo cáo sai tham số.

```shell
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/4/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"MEMBER\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/3/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"MEMBER\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/21/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"MEMBER\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/9/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"GYM\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/2/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"TRAINER\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/1/cancel" -H "Content-Type: application/json" -d '{\"cancelledBy\":\"MEMBER\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/4/reschedule" -H "Content-Type: application/json" -d '{\"newDate\":\"2026-12-25\",\"newStartTime\":\"09:00\"}'
curl.exe -s -w "\nHTTP %{http_code}\n" -X POST "http://localhost:8080/api/bookings/14/no-show"
curl.exe -s "http://localhost:8080/api/reports/monthly?month=2026-11"
curl.exe -s -w "\nHTTP %{http_code}\n" "http://localhost:8080/api/reports/monthly?month=2026-13"
```

```text
=== 4.3.1 MEMBER cancel #4 (1 day before -> fee 66000, refund 154000) ===
{"booking":{"id":4,"price":220000,"status":"CANCELLED","cancelFee":66000,"refundAmount":154000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22",...}}
HTTP 200

=== 4.3.2 MEMBER cancel #3 (same day -> fee 150000, refund 150000) ===
{"booking":{"id":3,"price":300000,"status":"CANCELLED","cancelFee":150000,"refundAmount":150000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22",...}}
HTTP 200

=== 4.3.3 MEMBER cancel #21 (>=3 days -> fee 0, refund 185000) ===
{"booking":{"id":21,"price":185000,"status":"CANCELLED","cancelFee":0,"refundAmount":185000,"cancelledBy":"MEMBER","cancelledDate":"2026-12-22",...}}
HTTP 200

=== 4.3.4 GYM cancel #9 (fee 0, refund 150000+45000=195000) ===
{"booking":{"id":9,"price":150000,"status":"CANCELLED","rescheduleCount":2,"rescheduleFee":45000,"cancelFee":0,"refundAmount":195000,"cancelledBy":"GYM","cancelledDate":"2026-12-22",...}}
HTTP 200

=== 4.3.5 Invalid cancelledBy on #2 (400) ===
{"error":"cancelledBy must be MEMBER or GYM"}
HTTP 400

=== 4.3.6 Cancel CHECKED_IN #1 (409) ===
{"error":"Only BOOKED sessions can be cancelled"}
HTTP 409

=== 4.3.7 Reschedule CANCELLED #4 (409) ===
{"error":"Only BOOKED sessions can be rescheduled"}
HTTP 409

=== 4.3.8 No-show #14 (NO_SHOW, fee 250000, refund 0) ===
{"booking":{"id":14,"sessionDate":"2026-12-19","price":250000,"status":"NO_SHOW","cancelFee":250000,"refundAmount":0,"cancelledBy":null,"cancelledDate":null,...}}
HTTP 200

=== 4.3.9 Monthly report 2026-11 ===
{"totalRevenue":520000,"categories":[{"category":"YOGA","checkedInCount":1,"cancelledCount":0,"revenue":150000},{"category":"BOXING","checkedInCount":1,"cancelledCount":0,"revenue":220000},{"category":"FITNESS","checkedInCount":0,"cancelledCount":1,"revenue":150000}],"totalCancelled":1,"month":"2026-11","totalCheckedIn":2}

=== 4.3.10 Monthly report invalid 2026-13 (400) ===
{"error":"month is not a valid calendar month"}
HTTP 400
```

---

## 5. Phản biện mã agent – mục 4.4 (`sample-agent.diff`)

| STT | Đoạn mã lỗi | Hậu quả khi chạy thật (ví dụ bằng dữ liệu mẫu) | Cách sửa đúng |
|---|---|---|---|
| 1 | `BookingService.checkInBooking`: `Booking booking = bookingRepository.findById(bookingId).orElse(null); if (booking == null \|\| booking.getStatus() != BookingStatus.BOOKED) { throw new ApiException(HttpStatus.CONFLICT, ...); }` | Gộp trường hợp không tìm thấy (`booking == null`) vào kiểm tra trạng thái nên trả về `409 Conflict` thay vì `404 Not Found`. VD: gọi `POST /api/bookings/999/check-in` (buổi không tồn tại) bị trả về HTTP 409 thay vì HTTP 404. | Dùng `Booking booking = findBooking(bookingId);` để ném `404 Not Found` khi không có buổi, sau đó mới kiểm tra `booking.getStatus() != BookingStatus.BOOKED` để ném `409 Conflict`. |
| 2 | `BookingService.rescheduleBooking`: `bookingRepository.findByTrainerIdAndSessionDate(trainer.getId(), newDate)` (không lọc theo `ACTIVE_STATUSES`) | Tính cả các buổi đã huỷ (`CANCELLED`) khi kiểm tra trùng giờ HLV. VD: trong `init.sql`, HLV #6 có buổi #6 (`2026-12-26 18:00`) đã `CANCELLED`; khi đổi lịch buổi #7 sang `2026-12-26 18:00`, hệ thống chặn nhầm với lỗi `409 Conflict` dù buổi `CANCELLED` không giữ giờ. | Dùng `bookingRepository.findByTrainerIdAndSessionDateAndStatusIn(trainer.getId(), newDate, ACTIVE_STATUSES)` để chỉ kiểm tra các buổi `BOOKED` và `CHECKED_IN`. |
| 3 | `BookingService.rescheduleBooking`: `int fee = Math.round(booking.getPrice() * percent / 100 / 1000) * 1000;` | Phép chia số nguyên `int / int` cắt cụt phần lẻ dưới 1.000đ trước khi `Math.round`. VD: đổi lịch buổi #8 (giá `185.000`) sang `07:00` (10%): `185000 * 10 / 100 / 1000 = 18`, nên `fee = 18.000` thay vì làm tròn lên `19.000`đ theo quy tắc từ 500đ trở lên. | Dùng công thức làm tròn nửa lên tại 500đ: `long scaled = (long) booking.getPrice() * percent; int fee = (int) (((scaled + 50_000L) / 100_000L) * 1000L);`. |

---

## 6. Git, phạm vi sửa và build (mục 4.5)

Dán kết quả `git log --oneline`, `git diff --stat <commit đầu> HEAD`, `git status` và `npm run build` (trong `frontend/`). Ghi 1–2 câu nhận xét: có tệp nào bị sửa ngoài phạm vi không.

```text
$ git log --oneline
3b2fa78 feat: implement booking cancellation, no-show, and monthly report
dace46f feat: implement booking reschedule with fee and history
99f19db feat: implement booking sorting, category filter, and check-in
9b7e50a docs: add conventions, business spec, and implementation plan
317b1aa chore: initial starter-kit

$ git diff --stat 317b1aa HEAD
 docs/CONVENTIONS.md                                |  32 +++
 docs/PLAN.md                                       |  45 ++++
 docs/SPEC.md                                       | 107 ++++++++
 .../com/fitslot/controller/BookingController.java  |  40 ++-
 .../com/fitslot/controller/ReportController.java   |  23 ++
 .../java/com/fitslot/dto/CancelBookingRequest.java |   8 +
 .../com/fitslot/dto/MonthlyCategoryReport.java     |  22 ++
 .../com/fitslot/dto/RescheduleBookingRequest.java  |  12 +
 .../main/java/com/fitslot/model/BookingStatus.java |   3 +-
 .../main/java/com/fitslot/model/RescheduleLog.java |  61 +++++
 .../com/fitslot/repository/BookingRepository.java  |   4 +-
 .../repository/RescheduleLogRepository.java        |   9 +
 .../java/com/fitslot/service/BookingService.java   | 236 +++++++++++++++++-
 fitslot-booking/frontend/src/App.jsx               | 269 ++++++++++++++++++++-
 fitslot-booking/frontend/src/api/bookingsApi.js    |  41 +++-
 15 files changed, 901 insertions(+), 11 deletions(-)

$ npm run build (in fitslot-booking/frontend)
> fitslot-frontend@1.0.0 build
> vite build
vite v5.4.21 building for production...
✓ 32 modules transformed.
dist/index.html                   0.41 kB │ gzip:  0.28 kB
dist/assets/index-D5ARogeF.css    0.97 kB │ gzip:  0.47 kB
dist/assets/index-BlX5r1-4.js   153.00 kB │ gzip: 48.75 kB
✓ built in 472ms

Nhận xét phạm vi sửa: Không có tệp nào bị sửa ngoài phạm vi yêu cầu; init.sql, sample-agent.diff và .env không bị sửa hay commit; các thư mục build/node_modules/.gradle đều được gitignore.
```
