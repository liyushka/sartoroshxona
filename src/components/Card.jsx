import React from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

const FALLBACK_BARBER_IMG =
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80";

const FALLBACK_SERVICE_IMG =
  "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=800&q=80";

const LABELS = {
  ru: {
    book: "Записаться",
    profile: "Профиль",
    min: "мин",
    sum: "сум",
    yrs: "лет опыта",
    reviews: "отзывов",
    avail: "Свободен",
    busy: "Недоступен",
    defaultSpec: "Барбер-стилист",
  },
  uz: {
    book: "Navbat olish",
    profile: "Profil",
    min: "daq",
    sum: "so'm",
    yrs: "yil tajriba",
    reviews: "sharh",
    avail: "Bo'sh",
    busy: "Band",
    defaultSpec: "Barber-stilist",
  },
  en: {
    book: "Book Now",
    profile: "Profile",
    min: "min",
    sum: "UZS",
    yrs: "yrs exp",
    reviews: "reviews",
    avail: "Available",
    busy: "Unavailable",
    defaultSpec: "Master Barber",
  },
};

export default function Card({ type = "master", item }) {
  const { lang, isFavorite, toggleFavorite } = useApp();
  const l = LABELS[lang] || LABELS.ru;

  if (!item) return null;

  if (type === "service") {
    return (
      <article className="surface-card">
        <div className="card-media-wrap">
          <img
            src={item.image_url || FALLBACK_SERVICE_IMG}
            alt={item.name}
            className="card-media"
            loading="lazy"
          />
        </div>
        <div className="card-body">
          <div className="card-top-row">
            <h3 className="card-title">{item.name}</h3>
            <span className="badge badge-gold">
              {Number(item.price || 0).toLocaleString()} {l.sum}
            </span>
          </div>
          <p className="card-meta">
            {item.duration_minutes || 30} {l.min}
          </p>
          {item.description && <p className="card-desc">{item.description}</p>}
          <div className="card-actions">
            <Link
              to={`/booking?serviceId=${encodeURIComponent(item.id)}`}
              className="btn btn-primary btn-sm"
            >
              {l.book}
            </Link>
          </div>
        </div>
      </article>
    );
  }

  const fav = isFavorite(item.id);
  const available = item.is_active !== false;

  return (
    <article className="surface-card">
      <div className="card-media-wrap">
        <img
          src={item.avatar_url || item.photo_url || FALLBACK_BARBER_IMG}
          alt={item.name}
          className="card-media"
          loading="lazy"
        />
        <button
          type="button"
          className={`fav-btn ${fav ? "active" : ""}`}
          onClick={() => toggleFavorite(item.id)}
          aria-label="Favorite"
        >
          {fav ? "★" : "☆"}
        </button>
      </div>
      <div className="card-body">
        <div className="card-top-row">
          <h3 className="card-title">{item.name}</h3>
          <span className={`badge ${available ? "badge-available" : "badge-busy"}`}>
            {available ? l.avail : l.busy}
          </span>
        </div>

        <p className="card-meta">
          {item.specialization || l.defaultSpec} • {item.experience_years || 1} {l.yrs}
        </p>

        <p className="card-meta">
          ★ {Number(item.rating || 5).toFixed(1)} ({item.reviews_count || 0} {l.reviews})
        </p>

        {item.bio && <p className="card-desc">{item.bio}</p>}

        <div className="card-actions">
          <Link to={`/masters/${item.id}`} className="btn btn-outline btn-sm">
            {l.profile}
          </Link>
          <Link
            to={`/booking?masterId=${encodeURIComponent(item.id)}`}
            className="btn btn-primary btn-sm"
          >
            {l.book}
          </Link>
        </div>
      </div>
    </article>
  );
}