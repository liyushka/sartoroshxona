import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

const FOOTER_TEXT = {
  ru: {
    desc: "7 профессиональных мастеров, точный стиль и удобная онлайн-запись в IboBarberShop.",
    navTitle: "Навигация",
    masters: "Мастера",
    booking: "Онлайн-запись",
    about: "О нас",
    contact: "Контакты",
    contactTitle: "Контакты",
    address: "г. Ташкент, Шайхантахурский р-н, ул. Навои, 24",
    phone: "+998 71 200 45 77",
    telegram: "@ibobarbershop_admin",
    hoursTitle: "График и CRM",
    hours: "Ежедневно: 09:00 — 21:00",
    admin: "Админ-панель",
    rights: "Все права защищены.",
  },
  uz: {
    desc: "7 nafar professional usta, aniq uslub va qulay onlayn navbat — IboBarberShop.",
    navTitle: "Bo'limlar",
    masters: "Ustalar",
    booking: "Navbat olish",
    about: "Biz haqimizda",
    contact: "Aloqa",
    contactTitle: "Aloqa ma'lumotlari",
    address: "Toshkent sh., Shayxontohur tumani, Navoiy ko'chasi, 24",
    phone: "+998 71 200 45 77",
    telegram: "@ibobarbershop_admin",
    hoursTitle: "Ish vaqti va CRM",
    hours: "Har kuni: 09:00 — 21:00",
    admin: "Admin panel",
    rights: "Barcha huquqlar himoyalangan.",
  },
  en: {
    desc: "7 skilled barbers, sharp grooming, and seamless online booking at IboBarberShop.",
    navTitle: "Navigation",
    masters: "Masters",
    booking: "Booking",
    about: "About Us",
    contact: "Contact",
    contactTitle: "Contact Info",
    address: "24 Navoi Street, Shaykhantakhur District, Tashkent",
    phone: "+998 71 200 45 77",
    telegram: "@ibobarbershop_admin",
    hoursTitle: "Hours & CRM",
    hours: "Daily: 09:00 — 21:00",
    admin: "Admin Panel",
    rights: "All rights reserved.",
  },
};

export default function Footer() {
  const { lang } = useApp();
  const txt = FOOTER_TEXT[lang] || FOOTER_TEXT.ru;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand-logo" style={{ marginBottom: 12 }}>
              <span className="brand-mark">IB</span>
              <span>IboBarberShop</span>
            </Link>
            <p style={{ color: "var(--beige)", fontSize: "0.9rem", maxWidth: 320 }}>
              {txt.desc}
            </p>
          </div>

          <div>
            <h4 className="footer-title">{txt.navTitle}</h4>
            <ul className="footer-list">
              <li><Link to="/masters">{txt.masters}</Link></li>
              <li><Link to="/booking">{txt.booking}</Link></li>
              <li><Link to="/about">{txt.about}</Link></li>
              <li><Link to="/contact">{txt.contact}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">{txt.contactTitle}</h4>
            <ul className="footer-list">
              <li>{txt.address}</li>
              <li>{txt.phone}</li>
              <li>{txt.telegram}</li>
            </ul>
          </div>

          <div>
            <h4 className="footer-title">{txt.hoursTitle}</h4>
            <ul className="footer-list">
              <li>{txt.hours}</li>
              <li><Link to="/admin">{txt.admin}</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} IboBarberShop. {txt.rights}</span>
          <span>React • Vite • Supabase • Telegram</span>
        </div>
      </div>
    </footer>
  );
}