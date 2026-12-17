import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=80";

const COPY = {
  ru: {
    back: "Назад к мастерам",
    bookBtn: "Записаться к мастеру",
    exp: "Опыт работы",
    yrs: "лет",
    spec: "Специализация",
    rating: "Рейтинг",
    reviewsWord: "отзывов",
    avail: "Доступен для записи",
    busy: "Временно недоступен",
    servicesTitle: "Услуги и цены",
    min: "мин",
    sum: "сум",
    scheduleTitle: "График работы",
    dayOff: "Выходной",
    slotsTitle: "Свободные часы на дату",
    noSlots: "На выбранную дату нет свободных слотов или выходной.",
    reviewsTitle: "Отзывы клиентов",
    noReviews: "Отзывов пока нет.",
    notFound: "Мастер не найден.",
    loading: "Загружаем профиль мастера...",
    days: ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"],
  },
  uz: {
    back: "Ustalarga qaytish",
    bookBtn: "Ustaga yozilish",
    exp: "Ish tajribasi",
    yrs: "yil",
    spec: "Mutaxassislik",
    rating: "Reyting",
    reviewsWord: "sharh",
    avail: "Yozilish mumkin",
    busy: "Vaqtincha mavjud emas",
    servicesTitle: "Xizmatlar va narxlar",
    min: "daq",
    sum: "so'm",
    scheduleTitle: "Haftalik jadval",
    dayOff: "Dam olish kuni",
    slotsTitle: "Tanlangan sana uchun bo'sh vaqtlar",
    noSlots: "Tanlangan kunda bo'sh vaqt yo'q yoki dam olish kuni.",
    reviewsTitle: "Mijozlar sharhlari",
    noReviews: "Hozircha sharhlar yo'q.",
    notFound: "Usta topilmadi.",
    loading: "Usta profili yuklanmoqda...",
    days: ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"],
  },
  en: {
    back: "Back to Barbers",
    bookBtn: "Book With Barber",
    exp: "Experience",
    yrs: "years",
    spec: "Specialization",
    rating: "Rating",
    reviewsWord: "reviews",
    avail: "Available",
    busy: "Unavailable",
    servicesTitle: "Services & Prices",
    min: "min",
    sum: "UZS",
    scheduleTitle: "Weekly Schedule",
    dayOff: "Day Off",
    slotsTitle: "Available Slots for Date",
    noSlots: "No available slots on this date or day off.",
    reviewsTitle: "Client Reviews",
    noReviews: "No reviews yet.",
    notFound: "Barber not found.",
    loading: "Loading barber profile...",
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
};

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export default function Page4() {
  const { id } = useParams();
  const { supabase, lang, isFavorite, toggleFavorite, getAvailableSlots } = useApp();
  const c = COPY[lang] || COPY.ru;

  const [master, setMaster] = useState(null);
  const [services, setServices] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedDate, setSelectedDate] = useState(todayIso());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      setLoading(true);
      setError("");

      const [mRes, sRes, schRes, rRes] = await Promise.all([
        supabase.from("masters").select("*").eq("id", id).single(),
        supabase.from("services").select("*").eq("is_active", true).order("id", { ascending: true }),
        supabase.from("master_schedules").select("*").eq("master_id", id),
        supabase.from("reviews").select("*").eq("master_id", id).order("id", { ascending: false }),
      ]);

      if (!active) return;

      if (mRes.error || !mRes.data) {
        setError(mRes.error?.message || c.notFound);
        setLoading(false);
        return;
      }

      setMaster(mRes.data);
      setServices(Array.isArray(sRes.data) ? sRes.data : []);
      setSchedules(Array.isArray(schRes.data) ? schRes.data : []);
      setReviews(Array.isArray(rRes.data) ? rRes.data : []);
      setLoading(false);
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [supabase, id, c.notFound]);

  useEffect(() => {
    if (!id || !selectedDate) return;
    let active = true;

    async function loadSlots() {
      setSlotsLoading(true);
      try {
        const duration = Number(services[0]?.duration_minutes || 30);
        const res = await getAvailableSlots({
          masterId: id,
          date: selectedDate,
          durationMinutes: duration,
        });
        if (active) {
          setSlots(Array.isArray(res.slots) ? res.slots : []);
        }
      } catch {
        if (active) setSlots([]);
      } finally {
        if (active) setSlotsLoading(false);
      }
    }

    loadSlots();
    return () => {
      active = false;
    };
  }, [id, selectedDate, services, getAvailableSlots]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <div className="empty-state">{c.loading}</div>
        </div>
      </section>
    );
  }

  if (error || !master) {
    return (
      <section className="section">
        <div className="container">
          <div className="alert alert-error">{error || c.notFound}</div>
          <Link to="/masters" className="btn btn-outline">
            {c.back}
          </Link>
        </div>
      </section>
    );
  }

  const fav = isFavorite(master.id);

  return (
    <section className="section">
      <div className="container">
        <div
          style={{
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <Link to="/masters" className="btn btn-outline btn-sm">
            ← {c.back}
          </Link>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => toggleFavorite(master.id)}
            >
              {fav ? "★" : "☆"}
            </button>
            <Link
              to={`/booking?masterId=${encodeURIComponent(master.id)}`}
              className="btn btn-primary btn-sm"
            >
              {c.bookBtn}
            </Link>
          </div>
        </div>

        <div className="hero-grid" style={{ marginBottom: 40 }}>
          <div className="hero-photo-box">
            <img
              src={master.avatar_url || master.photo_url || FALLBACK_IMG}
              alt={master.name}
            />
          </div>

          <div className="surface-card" style={{ padding: 24 }}>
            <div className="card-top-row" style={{ marginBottom: 12 }}>
              <h1 className="section-title" style={{ fontSize: "2rem" }}>
                {master.name}
              </h1>
              <span
                className={`badge ${
                  master.is_active !== false ? "badge-available" : "badge-busy"
                }`}
              >
                {master.is_active !== false ? c.avail : c.busy}
              </span>
            </div>

            {master.bio && (
              <p className="card-desc" style={{ marginBottom: 16, fontSize: "1rem" }}>
                {master.bio}
              </p>
            )}

            <div className="grid-2" style={{ gap: 12, marginBottom: 20 }}>
              <div className="stat-box" style={{ padding: 14 }}>
                <div className="card-meta">{c.spec}</div>
                <div className="card-title">{master.specialization || "Barber"}</div>
              </div>
              <div className="stat-box" style={{ padding: 14 }}>
                <div className="card-meta">{c.exp}</div>
                <div className="card-title">
                  {master.experience_years || 1} {c.yrs}
                </div>
              </div>
              <div className="stat-box" style={{ padding: 14 }}>
                <div className="card-meta">{c.rating}</div>
                <div className="card-title">
                  ★ {Number(master.rating || 5).toFixed(1)} ({master.reviews_count || reviews.length}{" "}
                  {c.reviewsWord})
                </div>
              </div>
            </div>

            <Link to={`/booking?masterId=${encodeURIComponent(master.id)}`} className="btn btn-primary">
              {c.bookBtn}
            </Link>
          </div>
        </div>

        <div className="grid-2" style={{ marginBottom: 36 }}>
          <div className="surface-card" style={{ padding: 24 }}>
            <h2 className="card-title" style={{ marginBottom: 14 }}>
              {c.servicesTitle}
            </h2>
            {services.length === 0 ? (
              <p className="card-meta">{c.noSlots}</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {services.map((srv) => (
                  <div
                    key={srv.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      paddingBottom: 10,
                      borderBottom: "1px solid var(--border-color)",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{srv.name}</div>
                      <div className="card-meta">
                        {srv.duration_minutes || 30} {c.min}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="badge badge-gold">
                        {Number(srv.price || 0).toLocaleString()} {c.sum}
                      </span>
                      <Link
                        to={`/booking?masterId=${encodeURIComponent(
                          master.id
                        )}&serviceId=${encodeURIComponent(srv.id)}`}
                        className="btn btn-outline btn-sm"
                      >
                        →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="surface-card" style={{ padding: 24 }}>
            <h2 className="card-title" style={{ marginBottom: 14 }}>
              {c.scheduleTitle}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
              {c.days.map((dayName, idx) => {
                const row = schedules.find(
                  (r) => Number(r.day_of_week ?? r.weekday ?? -1) === idx
                );
                const isDayOff = !row || row.is_day_off === true || row.is_working === false;
                const start = row?.start_time || row?.work_start || "09:00";
                const end = row?.end_time || row?.work_end || "21:00";

                return (
                  <div
                    key={dayName}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "6px 0",
                      borderBottom: "1px solid var(--border-color)",
                      fontSize: "0.9rem",
                    }}
                  >
                    <span>{dayName}</span>
                    <span className={isDayOff ? "card-meta" : ""}>
                      {isDayOff ? c.dayOff : `${start.slice(0, 5)} — ${end.slice(0, 5)}`}
                    </span>
                  </div>
                );
              })}
            </div>

            <h3 className="card-title" style={{ marginBottom: 10, fontSize: "1rem" }}>
              {c.slotsTitle}
            </h3>
            <input
              type="date"
              className="form-control"
              min={todayIso()}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              style={{ marginBottom: 12 }}
            />

            {slotsLoading ? (
              <p className="card-meta">{c.loading}</p>
            ) : slots.length === 0 ? (
              <p className="card-meta">{c.noSlots}</p>
            ) : (
              <div className="slots-grid">
                {slots.map((slot) => (
                  <Link
                    key={slot}
                    to={`/booking?masterId=${encodeURIComponent(
                      master.id
                    )}&date=${encodeURIComponent(selectedDate)}&time=${encodeURIComponent(slot)}`}
                    className="slot-btn"
                  >
                    {slot}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="surface-card" style={{ padding: 24 }}>
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            {c.reviewsTitle} ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="card-meta">{c.noReviews}</p>
          ) : (
            <div className="grid-2">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  style={{
                    padding: 14,
                    borderRadius: 8,
                    border: "1px solid var(--border-color)",
                    backgroundColor: "var(--bg-page)",
                  }}
                >
                  <div className="card-top-row" style={{ marginBottom: 6 }}>
                    <strong>{rev.client_name || rev.author_name || "Client"}</strong>
                    <span className="badge badge-gold">★ {rev.rating || 5}</span>
                  </div>
                  <p className="card-desc">{rev.comment || rev.text || ""}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}