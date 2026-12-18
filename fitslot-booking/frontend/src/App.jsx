import { useEffect, useState } from "react";
import {
  cancelBooking,
  checkInBooking,
  createBooking,
  fetchBookingDetail,
  fetchBookings,
  fetchHealth,
  fetchMonthlyReport,
  fetchTrainers,
  markNoShow,
  rescheduleBooking,
} from "./api/bookingsApi";

const INITIAL_FORM = {
  trainerId: "1",
  memberName: "",
  sessionDate: "2026-12-24",
  startTime: "09:00",
};

const STATUS_LABELS = {
  BOOKED: "Đã đặt",
  CHECKED_IN: "Đã đến tập",
  CANCELLED: "Đã huỷ",
  NO_SHOW: "Vắng mặt",
};

const CATEGORY_LABELS = {
  YOGA: "Yoga",
  BOXING: "Boxing",
  FITNESS: "Thể hình",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

export default function App() {
  const [today, setToday] = useState("...");
  const [trainers, setTrainers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", category: "" });
  const [banner, setBanner] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [reportMonth, setReportMonth] = useState("2026-12");
  const [report, setReport] = useState(null);

  async function refreshReport(month = reportMonth) {
    try {
      const data = await fetchMonthlyReport(month);
      setReport(data);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, bookingsData] = await Promise.all([fetchHealth(), fetchBookings(nextFilters)]);
      setToday(healthData.today);
      setBookings(bookingsData.bookings);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
    refreshReport();
    fetchTrainers()
      .then((data) => setTrainers(data.trainers))
      .catch((err) => setBanner({ type: "err", text: err.message }));
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createBooking({ ...form, trainerId: Number(form.trainerId) });
      setBanner({ type: "ok", text: `Đã đặt buổi #${data.booking.id}` });
      setForm(INITIAL_FORM);
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  async function handleCheckIn(id) {
    try {
      await checkInBooking(id);
      setBanner({ type: "ok", text: `Đã check-in buổi #${id}` });
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function openReschedule(booking) {
    setRescheduleTarget({
      booking,
      newDate: booking.sessionDate,
      newStartTime: booking.startTime,
    });
  }

  async function handleRescheduleSubmit(event) {
    event.preventDefault();
    if (!rescheduleTarget) return;
    try {
      const data = await rescheduleBooking(rescheduleTarget.booking.id, {
        newDate: rescheduleTarget.newDate,
        newStartTime: rescheduleTarget.newStartTime,
      });
      setBanner({
        type: "ok",
        text: `Đã đổi lịch buổi #${data.booking.id}. Phí đổi lịch: ${money(data.fee)}`,
      });
      setRescheduleTarget(null);
      setHistoryData({ booking: data.booking, history: data.history });
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleViewHistory(id) {
    try {
      const data = await fetchBookingDetail(id);
      setHistoryData(data);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleCancelSubmit(event) {
    event.preventDefault();
    if (!cancelTarget) return;
    try {
      const data = await cancelBooking(cancelTarget.booking.id, cancelTarget.cancelledBy);
      setBanner({
        type: "ok",
        text: `Đã huỷ buổi #${data.booking.id} (${data.booking.cancelledBy}). Phí phạt: ${money(data.booking.cancelFee)}, Hoàn tiền: ${money(data.booking.refundAmount)}`,
      });
      setCancelTarget(null);
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleNoShow(id) {
    try {
      const data = await markNoShow(id);
      setBanner({
        type: "ok",
        text: `Đã đánh dấu vắng mặt buổi #${data.booking.id}. Phí phạt: ${money(data.booking.cancelFee)}`,
      });
      await Promise.all([refreshList(), refreshReport()]);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>FitSlot</h1>
      <div className="meta">Quản lý đặt buổi tập với huấn luyện viên · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Đặt buổi tập</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.trainerId} onChange={(e) => setForm({ ...form, trainerId: e.target.value })}>
            {trainers.map((trainer) => (
              <option key={trainer.id} value={trainer.id}>
                {trainer.name} - {CATEGORY_LABELS[trainer.category]} ({money(trainer.sessionPrice)}, {trainer.sessionMinutes} phút)
              </option>
            ))}
          </select>
          <input
            placeholder="Tên học viên"
            value={form.memberName}
            onChange={(e) => setForm({ ...form, memberName: e.target.value })}
          />
          <span />
          <label>
            Ngày tập <input type="date" value={form.sessionDate} onChange={(e) => setForm({ ...form, sessionDate: e.target.value })} />
          </label>
          <label>
            Giờ bắt đầu <input type="time" step="1800" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </label>
          <button type="submit">Đặt buổi</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-row">
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <select value={filters.category} onChange={(e) => changeFilter("category", e.target.value)}>
            <option value="">Tất cả loại lớp</option>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Huấn luyện viên</th><th>Loại</th><th>Học viên</th><th>Ngày</th><th>Giờ</th><th>Giá buổi</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
                <td>{booking.trainer?.name}</td>
                <td>{CATEGORY_LABELS[booking.trainer?.category]}</td>
                <td>{booking.memberName}</td>
                <td>{booking.sessionDate}</td>
                <td>{booking.startTime} - {booking.endTime}</td>
                <td>{money(booking.price)}</td>
                <td>{STATUS_LABELS[booking.status] || booking.status}</td>
                <td>
                  {booking.status === "BOOKED" && booking.sessionDate === today && (
                    <button type="button" onClick={() => handleCheckIn(booking.id)}>Check-in</button>
                  )}{" "}
                  {booking.status === "BOOKED" && booking.sessionDate > today && booking.rescheduleCount < 2 && (
                    <button type="button" className="secondary" onClick={() => openReschedule(booking)}>Đổi lịch</button>
                  )}{" "}
                  {booking.status === "BOOKED" && booking.sessionDate >= today && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => setCancelTarget({ booking, cancelledBy: "MEMBER" })}
                    >
                      Huỷ
                    </button>
                  )}{" "}
                  {booking.status === "BOOKED" && booking.sessionDate < today && (
                    <button type="button" className="secondary" onClick={() => handleNoShow(booking.id)}>
                      Vắng mặt
                    </button>
                  )}{" "}
                  <button type="button" className="secondary" onClick={() => handleViewHistory(booking.id)}>
                    Lịch sử{booking.rescheduleCount > 0 ? ` (${booking.rescheduleCount})` : ""}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rescheduleTarget && (
        <div className="card">
          <h3>Đổi lịch buổi #{rescheduleTarget.booking.id} ({rescheduleTarget.booking.memberName})</h3>
          <form className="form-grid" onSubmit={handleRescheduleSubmit}>
            <label>
              Ngày mới{" "}
              <input
                type="date"
                value={rescheduleTarget.newDate}
                onChange={(e) => setRescheduleTarget({ ...rescheduleTarget, newDate: e.target.value })}
              />
            </label>
            <label>
              Giờ mới{" "}
              <input
                type="time"
                step="1800"
                value={rescheduleTarget.newStartTime}
                onChange={(e) => setRescheduleTarget({ ...rescheduleTarget, newStartTime: e.target.value })}
              />
            </label>
            <div>
              <button type="submit">Xác nhận đổi lịch</button>{" "}
              <button type="button" className="secondary" onClick={() => setRescheduleTarget(null)}>Đóng</button>
            </div>
          </form>
        </div>
      )}

      {cancelTarget && (
        <div className="card">
          <h3>Huỷ buổi #{cancelTarget.booking.id} ({cancelTarget.booking.memberName})</h3>
          <form className="form-grid" onSubmit={handleCancelSubmit}>
            <label>
              Bên huỷ{" "}
              <select
                value={cancelTarget.cancelledBy}
                onChange={(e) => setCancelTarget({ ...cancelTarget, cancelledBy: e.target.value })}
              >
                <option value="MEMBER">MEMBER (Học viên huỷ)</option>
                <option value="GYM">GYM (Phòng tập huỷ)</option>
              </select>
            </label>
            <div />
            <div>
              <button type="submit">Xác nhận huỷ</button>{" "}
              <button type="button" className="secondary" onClick={() => setCancelTarget(null)}>Đóng</button>
            </div>
          </form>
        </div>
      )}

      {historyData && (
        <div className="card">
          <div className="filter-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0 }}>
              Lịch sử đổi lịch buổi #{historyData.booking.id} ({historyData.booking.memberName}) · Tổng phí đổi: {money(historyData.booking.rescheduleFee)}
            </h3>
            <button type="button" className="secondary" onClick={() => setHistoryData(null)}>Đóng</button>
          </div>
          {historyData.history.length === 0 ? (
            <p>Buổi tập này chưa có lịch sử đổi lịch.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Lần</th><th>Ngày & giờ cũ</th><th>Ngày & giờ mới</th><th>Phí đổi</th><th>Ngày thực hiện</th>
                </tr>
              </thead>
              <tbody>
                {historyData.history.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>{item.oldDate} {item.oldStartTime}</td>
                    <td>{item.newDate} {item.newStartTime}</td>
                    <td>{money(item.fee)}</td>
                    <td>{item.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="card">
        <div className="filter-row" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>Báo cáo theo tháng</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              type="month"
              value={reportMonth}
              onChange={(e) => {
                setReportMonth(e.target.value);
                refreshReport(e.target.value);
              }}
            />
            <button type="button" onClick={() => refreshReport()}>Xem báo cáo</button>
          </div>
        </div>
        {report && (
          <table>
            <thead>
              <tr>
                <th>Loại lớp</th><th>Số buổi đã tập</th><th>Số buổi bị huỷ</th><th>Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {report.categories.map((row) => (
                <tr key={row.category}>
                  <td>{CATEGORY_LABELS[row.category] || row.category}</td>
                  <td>{row.checkedInCount}</td>
                  <td>{row.cancelledCount}</td>
                  <td>{money(row.revenue)}</td>
                </tr>
              ))}
              <tr style={{ fontWeight: "bold", background: "#f8fafc" }}>
                <td>Tổng cộng</td>
                <td>{report.totalCheckedIn}</td>
                <td>{report.totalCancelled}</td>
                <td>{money(report.totalRevenue)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
