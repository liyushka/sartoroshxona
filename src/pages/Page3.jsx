import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Card from "../components/Card";

const COPY = {
  ru: {
    kicker: "Команда из 7 барберов",
    title: "Наши мастера",
    subtitle: "Выберите барбера из базы IboBarberShop, добавляйте в избранное, смотрите профиль или сразу записывайтесь.",
    searchPlaceholder: "Поиск по имени или специализации...",
    all: "Все мастера",
    favOnly: "Только избранные",
    bookNow: "Записаться",
    loading: "Загружаем список мастеров...",
    loadError: "Не удалось загрузить мастеров из Supabase.",
    empty: "По заданным фильтрам мастера не найдены.",
  },
  uz: {
    kicker: "7 ustadan iborat jamoa",
    title: "Bizning ustalar",
    subtitle: "IboBarberShop bazasidan ustani tanlang, sevimlilarga qo'shing, profilni ko'ring yoki navbat oling.",
    searchPlaceholder: "Ism yoki yo'nalish bo'yicha qidirish...",
    all: "Barcha ustalar",
    favOnly: "Faqat sevimlilar",
    bookNow: "Navbat olish",
    loading: "Ustalar ro'yxati yuklanmoqda...",
    loadError: "Supabase'dan ustalarni yuklab bo'lmadi.",
    empty: "Filtr bo'yicha ustalar topilmadi.",
  },
  en: {
    kicker: "7-Chair Barber Team",
    title: "Our Barbers",
    subtitle: "Browse barbers from IboBarberShop, save favorites, view profiles, or book a chair directly.",
    searchPlaceholder: "Search by name or specialty...",
    all: "All Barbers",
    favOnly: "Favorites Only",
    bookNow: "Book Now",
    loading: "Loading barbers...",
    loadError: "Failed to load barbers from Supabase.",
    empty: "No barbers match the current filter.",
  },
};

export default function Page3() {
  const { supabase, lang, favorites } = useApp();
  const c = COPY[lang] || COPY.ru;
  const [searchParams, setSearchParams] = useSearchParams();

  const [masters, setMasters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const onlyFavorites = searchParams.get("favorites") === "1";

  useEffect(() => {
    let active = true;

    async function loadMasters() {
      setLoading(true);
      setError("");
      const { data, error: dbError } = await supabase
        .from("masters")
        .select("*")
        .eq("is_active", true)
        .order("id", { ascending: true });

      if (!active) return;

      if (dbError) {
        setError(dbError.message || c.loadError);
        setMasters([]);
      } else {
        setMasters(Array.isArray(data) ? data : []);
      }
      setLoading(false);
    }

    loadMasters();
    return () => {
      active = false;
    };
  }, [supabase, c.loadError]);

  const filteredMasters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return masters.filter((m) => {
      if (onlyFavorites && !favorites.includes(String(m.id))) {
        return false;
      }
      if (!q) return true;
      const name = String(m.name || "").toLowerCase();
      const spec = String(m.specialization || "").toLowerCase();
      const bio = String(m.bio || "").toLowerCase();
      return name.includes(q) || spec.includes(q) || bio.includes(q);
    });
  }, [masters, onlyFavorites, favorites, query]);

  const toggleFavFilter = (favMode) => {
    if (favMode) {
      setSearchParams({ favorites: "1" });
    } else {
      setSearchParams({});
    }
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
            {c.bookNow}
          </Link>
        </div>

        <div
          className="surface-card"
          style={{
            padding: 16,
            marginBottom: 24,
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: 360 }}
            placeholder={c.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className={`btn btn-sm ${!onlyFavorites ? "btn-primary" : "btn-outline"}`}
              onClick={() => toggleFavFilter(false)}
            >
              {c.all} ({masters.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${onlyFavorites ? "btn-primary" : "btn-outline"}`}
              onClick={() => toggleFavFilter(true)}
            >
              ★ {c.favOnly} ({favorites.length})
            </button>
          </div>
        </div>

        {loading && <div className="empty-state">{c.loading}</div>}
        {!loading && error && <div className="alert alert-error">{error}</div>}
        {!loading && !error && filteredMasters.length === 0 && (
          <div className="empty-state">{c.empty}</div>
        )}
        {!loading && !error && filteredMasters.length > 0 && (
          <div className="grid-3">
            {filteredMasters.map((master) => (
              <Card key={master.id} type="master" item={master} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}