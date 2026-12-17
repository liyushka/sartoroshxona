import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Card from "../components/Card";

const HERO_IMG =
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1200&q=80";

const COPY = {
  ru: {
    kicker: "IboBarberShop • 7 мастеров • Точный мужской стиль",
    title: "Аккуратный стиль и дисциплина в IboBarberShop",
    subtitle:
      "Чёткие стрижки, чистый фейд, оформление бороды и уход без спешки. Выберите мастера из команды IboBarberShop и запишитесь на свободное время онлайн.",
    bookBtn: "Записаться сейчас",
    mastersBtn: "Все 7 мастеров",
    aboutKicker: "О пространстве",
    aboutTitle: "Барбершоп с характером, где важна каждая деталь",
    aboutText:
      "IboBarberShop объединяет 7 мастеров, которые работают аккуратно, держат чистое расписание и подбирают форму стрижки под структуру волос и образ жизни гостя.",
    aboutLink: "Подробнее о нас",
    popularMastersTitle: "Мастера команды",
    popularMastersSub: "Посмотрите профили или сразу выберите время у нужного специалиста.",
    allMastersLink: "Смотреть всех",
    popularServicesTitle: "Популярные услуги",
    popularServicesSub: "Прозрачная стоимость и понятная длительность каждой процедуры.",
    advantagesTitle: "Наши преимущества",
    advantages: [
      { title: "Команда из 7 барберов", desc: "Каждый мастер работает в своём темпе и уделяет внимание геометрии стрижки." },
      { title: "Стерильность и уход", desc: "Обработка инструментов после каждого гостя и проверенная косметика для волос и бороды." },
      { title: "Умное расписание", desc: "Онлайн-запись учитывает длительность услуги, выходные мастера и уже занятые часы." },
      { title: "Мгновенные уведомления", desc: "Каждая новая запись фиксируется в базе и отправляется в Telegram администратору." },
    ],
    statsTitle: "Показатели из базы",
    stats: {
      barbers: "Активных мастеров",
      services: "Доступных услуг",
      reviews: "Отзывов клиентов",
      avgRating: "Средний рейтинг",
    },
    reviewsTitle: "Отзывы клиентов",
    noReviews: "Отзывы появятся здесь сразу после добавления в базу.",
    ctaTitle: "Выберите время без звонков и ожидания",
    ctaDesc: "Откройте страницу записи, выберите мастера, услугу и свободный слот за пару кликов.",
    ctaBtn: "Перейти к записи",
    loading: "Загружаем данные из Supabase...",
  },
  uz: {
    kicker: "IboBarberShop • 7 usta • Aniq erkaklar uslubi",
    title: "IboBarberShop'da aniq uslub va sifatli xizmat",
    subtitle:
      "Toza fade, klassik soch turmaklari, soqol parvarishi va shoshilinchsiz muhit. 7 ustadan o'zingizga mosini tanlang va onlayn navbat oling.",
    bookBtn: "Navbat olish",
    mastersBtn: "Barcha 7 usta",
    aboutKicker: "Muhit haqida",
    aboutTitle: "Har bir detali o'ylangan haqiqiy barber-makon",
    aboutText:
      "IboBarberShop 7 nafar ustani birlashtiradi: aniq jadval, toza ish va mijozning soch tuzilishi hamda kundalik uslubiga mos yechimlar.",
    aboutLink: "Batafsil",
    popularMastersTitle: "Ustalar jamoasi",
    popularMastersSub: "Usta profilini ko'ring yoki darhol bo'sh vaqtga yoziling.",
    allMastersLink: "Barchasi",
    popularServicesTitle: "Mashhur xizmatlar",
    popularServicesSub: "Aniq narx va har bir xizmatning haqiqiy davomiyligi.",
    advantagesTitle: "Afzalliklarimiz",
    advantages: [
      { title: "7 nafar usta", desc: "Har bir usta soch shakli, fade va soqol chizig'iga alohida e'tibor beradi." },
      { title: "Tozalik va gigiyena", desc: "Har bir mijozdan keyin asboblar to'liq tozalanadi va sifatli vositalar qo'llaniladi." },
      { title: "Aniq vaqt hisobi", desc: "Xizmat davomiyligi, dam olish kunlari va band vaqtlar avtomatik hisobga olinadi." },
      { title: "Telegram nazorati", desc: "Yangi yozuvlar darhol bazaga tushadi va Telegram'ga xabar yuboriladi." },
    ],
    statsTitle: "Baza ko'rsatkichlari",
    stats: {
      barbers: "Faol ustalar",
      services: "Xizmatlar soni",
      reviews: "Mijoz sharhlari",
      avgRating: "O'rtacha reyting",
    },
    reviewsTitle: "Mijozlar fikri",
    noReviews: "Bazaga sharhlar qo'shilgach, ular shu yerda ko'rinadi.",
    ctaTitle: "Qulay vaqtni hoziroq band qiling",
    ctaDesc: "Usta, xizmat va bo'sh vaqtni tanlang — yozilish juda tez.",
    ctaBtn: "Navbat olishga o'tish",
    loading: "Supabase'dan ma'lumotlar yuklanmoqda...",
  },
  en: {
    kicker: "IboBarberShop • 7 Barbers • Sharp Grooming",
    title: "Clean Craft and Discipline at IboBarberShop",
    subtitle:
      "Sharp cuts, clean fades, beard work, and unhurried grooming. Pick a barber from our 7-chair team and book an open slot online.",
    bookBtn: "Book Now",
    mastersBtn: "All 7 Barbers",
    aboutKicker: "About the Shop",
    aboutTitle: "A focused barbershop where details carry the look",
    aboutText:
      "IboBarberShop brings together 7 barbers dedicated to clean structure, punctual chairs, and haircuts tailored to hair growth and daily routines.",
    aboutLink: "More About Us",
    popularMastersTitle: "Team Barbers",
    popularMastersSub: "Inspect a barber profile or jump straight into booking.",
    allMastersLink: "View All",
    popularServicesTitle: "Popular Services",
    popularServicesSub: "Clear pricing and transparent service durations.",
    advantagesTitle: "Why Clients Choose Us",
    advantages: [
      { title: "7 Dedicated Barbers", desc: "Focused work on fades, classic cuts, and clean beard lines without rush." },
      { title: "Hygiene & Care", desc: "Thorough tool sanitization between guests and reliable grooming products." },
      { title: "Conflict-Free Slots", desc: "Booking respects service duration, days off, and already reserved times." },
      { title: "Telegram Notifications", desc: "Every new booking is stored in the database and sent to Telegram." },
    ],
    statsTitle: "Live Database Metrics",
    stats: {
      barbers: "Active Barbers",
      services: "Active Services",
      reviews: "Client Reviews",
      avgRating: "Average Rating",
    },
    reviewsTitle: "Client Reviews",
    noReviews: "Reviews will appear here once added to the database.",
    ctaTitle: "Lock in your chair time online",
    ctaDesc: "Pick your barber, service, and open slot in under a minute.",
    ctaBtn: "Go to Booking",
    loading: "Loading data from Supabase...",
  },
};

export default function Home() {
  const { supabase, lang } = useApp();
  const c = COPY[lang] || COPY.ru;

  const [masters, setMasters] = useState([]);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      setLoading(true);
      setError("");

      const [mRes, sRes, rRes] = await Promise.all([
        supabase.from("masters").select("*").eq("is_active", true).order("id", { ascending: true }),
        supabase.from("services").select("*").eq("is_active", true).order("id", { ascending: true }),
        supabase.from("reviews").select("*").order("id", { ascending: false }).limit(6),
      ]);

      if (!active) return;

      if (mRes.error || sRes.error || rRes.error) {
        setError(
          mRes.error?.message || sRes.error?.message || rRes.error?.message || "Database error"
        );
      }

      setMasters(Array.isArray(mRes.data) ? mRes.data : []);
      setServices(Array.isArray(sRes.data) ? sRes.data : []);
      setReviews(Array.isArray(rRes.data) ? rRes.data : []);
      setLoading(false);
    }

    loadHomeData();
    return () => {
      active = false;
    };
  }, [supabase]);

  const avgRating =
    masters.length > 0
      ? (masters.reduce((acc, m) => acc + Number(m.rating || 0), 0) / masters.length).toFixed(1)
      : "0.0";

  return (
    <>
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <p className="section-kicker">{c.kicker}</p>
            <h1 className="hero-title">{c.title}</h1>
            <p className="hero-subtitle">{c.subtitle}</p>
            <div className="hero-actions">
              <Link to="/booking" className="btn btn-primary">
                {c.bookBtn}
              </Link>
              <Link
                to="/masters"
                className="btn btn-outline"
                style={{ color: "var(--white)", borderColor: "var(--beige)" }}
              >
                {c.mastersBtn}
              </Link>
            </div>
          </div>

          <div className="hero-photo-box">
            <img src={HERO_IMG} alt="IboBarberShop interior and chair" />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="surface-card" style={{ padding: 28 }}>
            <p className="section-kicker">{c.aboutKicker}</p>
            <h2 className="section-title" style={{ marginBottom: 10 }}>
              {c.aboutTitle}
            </h2>
            <p className="section-subtitle" style={{ marginBottom: 20 }}>
              {c.aboutText}
            </p>
            <Link to="/about" className="btn btn-outline btn-sm">
              {c.aboutLink} →
            </Link>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{c.popularMastersTitle}</h2>
              <p className="section-subtitle">{c.popularMastersSub}</p>
            </div>
            <Link to="/masters" className="btn btn-outline btn-sm">
              {c.allMastersLink}
            </Link>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {loading ? (
            <div className="empty-state">{c.loading}</div>
          ) : masters.length === 0 ? (
            <div className="empty-state">—</div>
          ) : (
            <div className="grid-3">
              {masters.slice(0, 3).map((master) => (
                <Card key={master.id} type="master" item={master} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">{c.popularServicesTitle}</h2>
              <p className="section-subtitle">{c.popularServicesSub}</p>
            </div>
            <Link to="/booking" className="btn btn-primary btn-sm">
              {c.bookBtn}
            </Link>
          </div>

          {loading ? (
            <div className="empty-state">{c.loading}</div>
          ) : services.length === 0 ? (
            <div className="empty-state">—</div>
          ) : (
            <div className="grid-3">
              {services.slice(0, 6).map((service) => (
                <Card key={service.id} type="service" item={service} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{c.advantagesTitle}</h2>
          </div>
          <div className="grid-4">
            {c.advantages.map((adv) => (
              <div key={adv.title} className="surface-card" style={{ padding: 20 }}>
                <h3 className="card-title" style={{ marginBottom: 8 }}>
                  {adv.title}
                </h3>
                <p className="card-desc">{adv.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{c.statsTitle}</h2>
          </div>
          <div className="grid-4">
            <div className="stat-box">
              <div className="stat-value">{masters.length}</div>
              <div className="stat-label">{c.stats.barbers}</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{services.length}</div>
              <div className="stat-label">{c.stats.services}</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">{reviews.length}</div>
              <div className="stat-label">{c.stats.reviews}</div>
            </div>
            <div className="stat-box">
              <div className="stat-value">★ {avgRating}</div>
              <div className="stat-label">{c.stats.avgRating}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{c.reviewsTitle}</h2>
          </div>
          {reviews.length === 0 ? (
            <div className="empty-state">{c.noReviews}</div>
          ) : (
            <div className="grid-3">
              {reviews.map((rev) => (
                <article key={rev.id} className="surface-card" style={{ padding: 20 }}>
                  <div className="card-top-row" style={{ marginBottom: 8 }}>
                    <strong>{rev.client_name || rev.author_name || "Client"}</strong>
                    <span className="badge badge-gold">★ {rev.rating || 5}</span>
                  </div>
                  <p className="card-desc">{rev.comment || rev.text || ""}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div
            className="surface-card"
            style={{
              padding: 32,
              backgroundColor: "var(--navy)",
              color: "var(--white)",
              borderColor: "var(--gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h2 className="section-title" style={{ color: "var(--white)" }}>
                {c.ctaTitle}
              </h2>
              <p style={{ color: "var(--beige)", marginTop: 6 }}>{c.ctaDesc}</p>
            </div>
            <Link to="/booking" className="btn btn-primary">
              {c.ctaBtn}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}