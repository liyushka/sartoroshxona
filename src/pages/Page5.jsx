import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";

const COPY = {
  ru: {
    kicker: "Онлайн-бронирование",
    title: "Запись в IboBarberShop",
    subtitle: "Выберите барбера, услугу, дату и свободное время. Длительность услуги учитывается автоматически.",
    stepMaster: "1. Барбер",
    stepService: "2. Услуга",
    stepDate: "3. Дата",
    stepTime: "4. Свободное время",
    stepClient: "5. Ваши данные",
    selectMaster: "Выберите мастера",
    selectService: "Выберите услугу",
    clientName: "Имя",
    clientNamePh: "Например, Тимур Алиев",
    clientPhone: "Телефон",
    clientPhonePh: "+998 90 123 45 67",
    comment: "Комментарий (необязательно)",
    commentPh: "Пожелания к стрижке или бороде...",
    submit: "Подтвердить запись",
    submitting: "Сохраняем...",
    min: "мин",
    sum: "сум",
    noSlots: "На выбранную дату нет свободных слотов или у мастера выходной.",
    loadingSlots: "Проверяем свободные слоты...",
    errRequired: "Выберите мастера, услугу, дату, время и укажите имя и телефон.",
    errPast: "Нельзя записаться на прошедшее время.",
    errServer: "Не удалось оформить запись. Попробуйте другое время.",
    confirmedTitle: "Запись подтверждена!",
    confirmedText: "Запись сохранена в Supabase.",
    tgSent: "Уведомление отправлено в Telegram.",
    tgWarn: "Запись сохранена, но Telegram-уведомление не отправлено.",
    newBooking: "Создать ещё одну запись",
    masterLabel: "Мастер",
    serviceLabel: "Услуга",
    dateLabel: "Дата",
    timeLabel: "Время",
    priceLabel: "Стоимость",
    idLabel: "ID записи",
  },
  uz: {
    kicker: "Onlayn navbat",
    title: "IboBarberShop'ga yozilish",
    subtitle: "Usta, xizmat, sana va bo'sh vaqtni tanlang. Xizmat davomiyligi avtomatik hisoblanadi.",
    stepMaster: "1. Usta",
    stepService: "2. Xizmat",
    stepDate: "3. Sana",
    stepTime: "4. Bo'sh vaqt",
    stepClient: "5. Ma'lumotlaringiz",
    selectMaster: "Ustani tanlang",
    selectService: "Xizmatni tanlang",
    clientName: "Ism",
    clientNamePh: "Masalan, Timur Aliyev",
    clientPhone: "Telefon",
    clientPhonePh: "+998 90 123 45 67",
    comment: "Izoh (ixtiyoriy)",
    commentPh: "Soch yoki soqol bo'yicha izoh...",
    submit: "Yozuvni tasdiqlash",
    submitting: "Saqlanmoqda...",
    min: "daq",
    sum: "so'm",
    noSlots: "Tanlangan kunda bo'sh vaqt yo'q yoki usta dam olmoqda.",
    loadingSlots: "Bo'sh vaqtlar tekshirilmoqda...",
    errRequired: "Usta, xizmat, sana, vaqt, ism va telefonni kiriting.",
    errPast: "O'tgan vaqtga yozilish mumkin emas.",
    errServer: "Yozuvni yaratib bo'lmadi. Boshqa vaqt tanlang.",
    confirmedTitle: "Yozuv tasdiqlandi!",
    confirmedText: "Yozuv Supabase bazasiga saqlandi.",
    tgSent: "Xabar Telegram'ga yuborildi.",
    tgWarn: "Yozuv saqlandi, ammo Telegram xabari yuborilmadi.",
    newBooking: "Yangi yozuv yaratish",
    masterLabel: "Usta",
    serviceLabel: "Xizmat",
    dateLabel: "Sana",
    timeLabel: "Vaqt",
    priceLabel: "Narx",
    idLabel: "Yozuv ID",
  },
  en: {
    kicker: "Online Booking",
    title: "Book at IboBarberShop",
    subtitle: "Pick a barber, service, date, and open slot. Service duration is calculated automatically.",
    stepMaster: "1. Barber",
    stepService: "2. Service",
    stepDate: "3. Date",
    stepTime: "4. Available Time",
    stepClient: "5. Your Details",
    selectMaster: "Select a barber",
    selectService: "Select a service",
    clientName: "Name",
    clientNamePh: "e.g. Timur Aliyev",
    clientPhone: "Phone",
    clientPhonePh: "+998 90 123 45 67",
    comment: "Comment (optional)",
    commentPh: "Any notes on cut or beard...",
    submit: "Confirm Booking",
    submitting: "Saving...",
    min: "min",
    sum: "UZS",
    noSlots: "No available slots on this date or barber is off.",
    loadingSlots: "Checking available slots...",
    errRequired: "Please select a barber, service, date, time, and enter name & phone.",
    errPast: "Cannot book a past date or time.",
    errServer: "Could not create booking. Try another slot.",
    confirmedTitle: "Booking Confirmed!",
    confirmedText: "Saved to Supabase.",
    tgSent: "Telegram notification sent.",
    tgWarn: "Booking saved, but Telegram notification failed.",
    newBooking: "Book Another Slot",
    masterLabel: "Barber",
    serviceLabel: "Service",
    dateLabel: "Date",
    timeLabel: "Time",
    priceLabel: "Price",
    idLabel: "Booking ID",
  },
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function isSlotInPast(dateStr, timeStr) {
  if (!dateStr || !timeStr) return false;
  const now = new Date();
  const [hh, mm] = timeStr.split(":").map(Number);
  const [yy, mo, dd] = dateStr.split("-").map(Number);
  const candidate = new Date(yy, mo - 1, dd, hh || 0, mm || 0, 0, 0);
  return candidate.getTime() <= now.getTime();
}

export default function Page5() {
  const { supabase, lang, getAvailableSlots, createBooking } = useApp();
  const c = COPY[lang] || COPY.ru;
  const [searchParams] = useSearchParams();

  const [masters, setMasters] = useState([]);
  const [services, setServices] = useState([]);
  const [masterId, setMasterId] = useState(searchParams.get("masterId") || "");
  const [serviceId, setServiceId] = useState(searchParams.get("serviceId") || "");
  const [date, setDate] = useState(searchParams.get("date") || todayIso());
  const [selectedTime, setSelectedTime] = useState(searchParams.get("time") || "");
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadCatalog() {
      const [mRes, sRes] = await Promise.all([
        supabase.from("masters").select("*").eq("is_active", true).order("id", { ascending: true }),
        supabase.from("services").select("*").eq("is_active", true).order("id", { ascending: true }),
      ]);

      if (!active) return;

      const mList = Array.isArray(mRes.data) ? mRes.data : [];
      const sList = Array.isArray(sRes.data) ? sRes.data : [];
      setMasters(mList);
      setServices(sList);

      if (!masterId && mList.length > 0) setMasterId(String(mList[0].id));
      if (!serviceId && sList.length > 0) setServiceId(String(sList[0].id));
    }

    loadCatalog();
    return () => {
      active = false;
    };
  }, [supabase]);

  const currentService = services.find((s) => String(s.id) === String(serviceId));
  const currentMaster = masters.find((m) => String(m.id) === String(masterId));

  useEffect(() => {
    if (!masterId || !date || !currentService) {
      setSlots([]);
      return;
    }

    let active = true;
    async function fetchSlots() {
      setSlotsLoading(true);
      setError("");
      try {
        const res = await getAvailableSlots({
          masterId,
          date,
          durationMinutes: Number(currentService.duration_minutes || 30),
        });
        if (!active) return;
        const rawSlots = Array.isArray(res.slots) ? res.slots : [];
        const validSlots = rawSlots.filter((t) => !isSlotInPast(date, t));
        setSlots(validSlots);
        if (selectedTime && !validSlots.includes(selectedTime)) {
          setSelectedTime("");
        }
      } catch {
        if (active) setSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    }

    fetchSlots();
    return () => {
      active = false;
    };
  }, [masterId, date, currentService, getAvailableSlots]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (
      !masterId ||
      !serviceId ||
      !date ||
      !selectedTime ||
      !clientName.trim() ||
      !clientPhone.trim()
    ) {
      setError(c.errRequired);
      return;
    }

    if (isSlotInPast(date, selectedTime)) {
      setError(c.errPast);
      return;
    }

    setSubmitting(true);
    try {
      const result = await createBooking({
        master_id: masterId,
        service_id: serviceId,
        booking_date: date,
        start_time: selectedTime,
        client_name: clientName,
        client_phone: clientPhone,
        comment,
      });

      if (result.error || !result.booking) {
        setError(result.error || c.errServer);
        return;
      }

      setConfirmedBooking(result.booking);
      setSelectedTime("");
      setComment("");
    } catch {
      setError(c.errServer);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedBooking) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 680 }}>
          <div className="confirm-box">
            <div className="alert alert-success" style={{ marginBottom: 14 }}>
              <strong>{c.confirmedTitle}</strong> {c.confirmedText}
            </div>
            <div
              className={`alert ${confirmedBooking.telegram_sent ? "alert-info" : "alert-error"}`}
              style={{ marginBottom: 18 }}
            >
              {confirmedBooking.telegram_sent ? c.tgSent : c.tgWarn}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 22 }}>
              <div>
                <strong>{c.idLabel}:</strong> #{confirmedBooking.id || "—"}
              </div>
              <div>
                <strong>{c.masterLabel}:</strong>{" "}
                {currentMaster?.name || confirmedBooking.master_name || "—"}
              </div>
              <div>
                <strong>{c.serviceLabel}:</strong>{" "}
                {currentService?.name || confirmedBooking.service_name || "—"}
              </div>
              <div>
                <strong>{c.dateLabel}:</strong> {confirmedBooking.booking_date || date}
              </div>
              <div>
                <strong>{c.timeLabel}:</strong> {confirmedBooking.start_time || selectedTime}
              </div>
              <div>
                <strong>{c.priceLabel}:</strong>{" "}
                {Number(confirmedBooking.total_price ?? currentService?.price ?? 0).toLocaleString()}{" "}
                {c.sum}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setConfirmedBooking(null)}
            >
              {c.newBooking}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 860 }}>
        <div className="section-header">
          <div>
            <p className="section-kicker">{c.kicker}</p>
            <h1 className="section-title">{c.title}</h1>
            <p className="section-subtitle">{c.subtitle}</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="surface-card" style={{ padding: 24 }}>
          <div className="form-grid" style={{ marginBottom: 24 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="bk-master">
                {c.stepMaster}
              </label>
              <select
                id="bk-master"
                className="form-control"
                value={masterId}
                onChange={(e) => {
                  setMasterId(e.target.value);
                  setSelectedTime("");
                }}
              >
                <option value="">{c.selectMaster}</option>
                {masters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.specialization || "Barber"}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bk-service">
                {c.stepService}
              </label>
              <select
                id="bk-service"
                className="form-control"
                value={serviceId}
                onChange={(e) => {
                  setServiceId(e.target.value);
                  setSelectedTime("");
                }}
              >
                <option value="">{c.selectService}</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.duration_minutes || 30} {c.min} •{" "}
                    {Number(s.price || 0).toLocaleString()} {c.sum})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="bk-date">
                {c.stepDate}
              </label>
              <input
                id="bk-date"
                type="date"
                className="form-control"
                style={{ maxWidth: 260 }}
                min={todayIso()}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setSelectedTime("");
                }}
              />
            </div>

            <div className="form-group full">
              <span className="form-label">{c.stepTime}</span>
              {slotsLoading ? (
                <p className="card-meta">{c.loadingSlots}</p>
              ) : slots.length === 0 ? (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  {c.noSlots}
                </div>
              ) : (
                <div className="slots-grid">
                  {slots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={`slot-btn ${selectedTime === slot ? "active" : ""}`}
                      onClick={() => setSelectedTime(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bk-name">
                {c.clientName}
              </label>
              <input
                id="bk-name"
                type="text"
                className="form-control"
                placeholder={c.clientNamePh}
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bk-phone">
                {c.clientPhone}
              </label>
              <input
                id="bk-phone"
                type="tel"
                className="form-control"
                placeholder={c.clientPhonePh}
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
              />
            </div>

            <div className="form-group full">
              <label className="form-label" htmlFor="bk-comment">
                {c.comment}
              </label>
              <textarea
                id="bk-comment"
                rows={3}
                className="form-control"
                placeholder={c.commentPh}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? c.submitting : c.submit}
          </button>
        </form>
      </div>
    </section>
  );
}