import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

const CONTACT_COPY = {
  ru: {
    kicker: "Связь и локация",
    title: "Контакты IboBarberShop",
    subtitle: "Позвоните нам, напишите в Telegram или отправьте сообщение через форму ниже.",
    addressLabel: "Адрес",
    addressValue: "г. Ташкент, Шайхантахурский район, ул. Навои, 24",
    phoneLabel: "Телефон",
    phoneValue: "+998 71 200 45 77",
    telegramLabel: "Telegram",
    telegramValue: "@ibobarbershop_admin",
    hoursLabel: "Время работы",
    hoursValue: "Ежедневно: 09:00 — 21:00",
    bookBtn: "Записаться онлайн",
    formTitle: "Форма обратной связи",
    nameLabel: "Ваше имя",
    namePlaceholder: "Введите имя",
    contactLabel: "Телефон или Telegram",
    contactPlaceholder: "+998 90 123 45 67 или @username",
    messageLabel: "Сообщение",
    messagePlaceholder: "Ваш вопрос или пожелание...",
    submitBtn: "Отправить",
    validationError: "Заполните имя, контакт и сообщение.",
    sentOk: "Заявка принята! Мы свяжемся с вами в ближайшее время.",
    mapTitle: "Карта расположения",
  },
  uz: {
    kicker: "Aloqa va manzil",
    title: "IboBarberShop kontaktlari",
    subtitle: "Qo'ng'iroq qiling, Telegram'da yozing yoki quyidagi forma orqali xabar yuboring.",
    addressLabel: "Manzil",
    addressValue: "Toshkent sh., Shayxontohur tumani, Navoiy ko'chasi, 24",
    phoneLabel: "Telefon",
    phoneValue: "+998 71 200 45 77",
    telegramLabel: "Telegram",
    telegramValue: "@ibobarbershop_admin",
    hoursLabel: "Ish vaqti",
    hoursValue: "Har kuni: 09:00 — 21:00",
    bookBtn: "Onlayn navbat olish",
    formTitle: "Xabar yuborish",
    nameLabel: "Ismingiz",
    namePlaceholder: "Ismingizni kiriting",
    contactLabel: "Telefon yoki Telegram",
    contactPlaceholder: "+998 90 123 45 67 yoki @username",
    messageLabel: "Xabar",
    messagePlaceholder: "Savol yoki taklifingiz...",
    submitBtn: "Yuborish",
    validationError: "Ism, aloqa ma'lumoti va xabarni to'ldiring.",
    sentOk: "Xabaringiz qabul qilindi! Tez orada bog'lanamiz.",
    mapTitle: "Joylashuv xaritasi",
  },
  en: {
    kicker: "Get in Touch",
    title: "Contact IboBarberShop",
    subtitle: "Call us, message on Telegram, or send a note using the form below.",
    addressLabel: "Address",
    addressValue: "24 Navoi Street, Shaykhantakhur District, Tashkent",
    phoneLabel: "Phone",
    phoneValue: "+998 71 200 45 77",
    telegramLabel: "Telegram",
    telegramValue: "@ibobarbershop_admin",
    hoursLabel: "Opening Hours",
    hoursValue: "Daily: 09:00 — 21:00",
    bookBtn: "Book Online",
    formTitle: "Send a Message",
    nameLabel: "Your Name",
    namePlaceholder: "Enter your name",
    contactLabel: "Phone or Telegram",
    contactPlaceholder: "+998 90 123 45 67 or @username",
    messageLabel: "Message",
    messagePlaceholder: "How can we help?",
    submitBtn: "Send Message",
    validationError: "Please fill in your name, contact, and message.",
    sentOk: "Message sent! We will reach out shortly.",
    mapTitle: "Location Map",
  },
};

export default function Contact() {
  const { lang } = useApp();
  const c = CONTACT_COPY[lang] || CONTACT_COPY.ru;

  const [form, setForm] = useState({ name: "", contact: "", message: "" });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.message.trim()) {
      setError(c.validationError);
      setSubmitted(false);
      return;
    }
    setError("");
    setSubmitted(true);
    setForm({ name: "", contact: "", message: "" });
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-kicker">{c.kicker}</p>
            <h1 className="section-title">{c.title}</h1>
            <p className="section-subtitle">{c.subtitle}</p>
          </div>
          <Link to="/booking" className="btn btn-primary">
            {c.bookBtn}
          </Link>
        </div>

        <div className="grid-2" style={{ marginBottom: 32 }}>
          <div className="surface-card" style={{ padding: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div>
                <p className="card-meta">{c.addressLabel}</p>
                <p className="card-title">{c.addressValue}</p>
              </div>
              <div>
                <p className="card-meta">{c.phoneLabel}</p>
                <p className="card-title">
                  <a href="tel:+998712004577">{c.phoneValue}</a>
                </p>
              </div>
              <div>
                <p className="card-meta">{c.telegramLabel}</p>
                <p className="card-title">
                  <a href="https://t.me/ibobarbershop_admin" target="_blank" rel="noreferrer">
                    {c.telegramValue}
                  </a>
                </p>
              </div>
              <div>
                <p className="card-meta">{c.hoursLabel}</p>
                <p className="card-title">{c.hoursValue}</p>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: 24 }}>
            <h2 className="card-title" style={{ marginBottom: 16 }}>
              {c.formTitle}
            </h2>

            {error && <div className="alert alert-error">{error}</div>}
            {submitted && <div className="alert alert-success">{c.sentOk}</div>}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">
                  {c.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-control"
                  placeholder={c.namePlaceholder}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-info">
                  {c.contactLabel}
                </label>
                <input
                  id="contact-info"
                  type="text"
                  className="form-control"
                  placeholder={c.contactPlaceholder}
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="contact-msg">
                  {c.messageLabel}
                </label>
                <textarea
                  id="contact-msg"
                  rows={4}
                  className="form-control"
                  placeholder={c.messagePlaceholder}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              <div className="form-group full">
                <button type="submit" className="btn btn-primary">
                  {c.submitBtn}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 20 }}>
          <h2 className="card-title" style={{ marginBottom: 12 }}>
            {c.mapTitle}
          </h2>
          <div
            style={{
              width: "100%",
              height: 360,
              borderRadius: 8,
              overflow: "hidden",
              border: "1px solid var(--border-color)",
            }}
          >
            <iframe
              title="IboBarberShop Location"
              src="https://www.openstreetmap.org/export/embed.html?bbox=69.2350%2C41.3100%2C69.2650%2C41.3280&layer=mapnik&marker=41.3190%2C69.2500"
              style={{ width: "100%", height: "100%", border: 0 }}
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}