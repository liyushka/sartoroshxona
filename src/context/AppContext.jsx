import React, { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || "https://fapfrlxewtuzuobjpzyx.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const AppContext = createContext(null);

const LANG_KEY = "ibo_lang";
const THEME_KEY = "ibo_theme";
const FAV_KEY = "ibo_favorite_masters";
const ADMIN_AUTH_KEY = "ibo_admin_authed";

function toMinutes(timeStr) {
  const [h, m] = String(timeStr || "00:00").slice(0, 5).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function toTimeStr(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return ["uz", "ru", "en"].includes(saved) ? saved : "ru";
  });

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "dark" || saved === "light" ? saved : "dark";
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  });

  const [isAdminAuthed, setIsAdminAuthed] = useState(() => {
    return localStorage.getItem(ADMIN_AUTH_KEY) === "1";
  });

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const toggleFavorite = (masterId) => {
    const idStr = String(masterId);
    setFavorites((prev) =>
      prev.includes(idStr) ? prev.filter((item) => item !== idStr) : [...prev, idStr]
    );
  };

  const isFavorite = (masterId) => favorites.includes(String(masterId));

  const loginAdmin = (login, password) => {
    const expectedLogin = import.meta.env.VITE_ADMIN_LOGIN || "salom";
    const expectedPass = import.meta.env.VITE_ADMIN_PASSWORD || "0000";
    if (String(login).trim() === expectedLogin && String(password) === expectedPass) {
      localStorage.setItem(ADMIN_AUTH_KEY, "1");
      setIsAdminAuthed(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_AUTH_KEY);
    setIsAdminAuthed(false);
  };

  const sendTelegramNotification = async (bookingPayload) => {
    const botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
    const chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID || "1838847684";

    if (!botToken || !chatId) {
      return { ok: false, error: "VITE_TELEGRAM_BOT_TOKEN or VITE_TELEGRAM_CHAT_ID missing" };
    }

    const message = [
      "💈 NEW BOOKING — IboBarberShop",
      `👤 Client: ${bookingPayload.client_name || "—"}`,
      `📞 Phone: ${bookingPayload.client_phone || "—"}`,
      `💈 Master: ${bookingPayload.master_name || bookingPayload.master_id || "—"}`,
      `✂️ Service: ${bookingPayload.service_name || bookingPayload.service_id || "—"}`,
      `📅 Date: ${bookingPayload.booking_date || "—"}`,
      `🕒 Time: ${bookingPayload.start_time || "—"}`,
      `💰 Price: ${Number(bookingPayload.total_price || 0).toLocaleString()} UZS`,
      `📝 Comment: ${bookingPayload.comment || "—"}`,
      `🆔 Booking ID: ${bookingPayload.id || "—"}`,
    ].join("\n");

    try {
      const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        return { ok: false, error: data?.description || "Telegram API error" };
      }
      return { ok: true, error: null };
    } catch (err) {
      return { ok: false, error: err?.message || "Network error" };
    }
  };

  const getAvailableSlots = async ({ masterId, date, durationMinutes = 30 }) => {
    if (!masterId || !date) return { slots: [], dayOff: false };

    const [yy, mo, dd] = String(date).split("-").map(Number);
    const dayOfWeek = new Date(yy, (mo || 1) - 1, dd || 1).getDay();

    const { data: scheduleRows } = await supabase
      .from("master_schedules")
      .select("*")
      .eq("master_id", masterId);

    const dayRow = (scheduleRows || []).find(
      (r) => Number(r.day_of_week ?? r.weekday ?? -1) === dayOfWeek
    );

    if (!dayRow || dayRow.is_day_off === true || dayRow.is_working === false) {
      return { slots: [], dayOff: true };
    }

    const workStart = toMinutes(dayRow.start_time || dayRow.work_start || "09:00");
    const workEnd = toMinutes(dayRow.end_time || dayRow.work_end || "21:00");
    const duration = Math.max(15, Number(durationMinutes || 30));

    const { data: activeBookings } = await supabase
      .from("bookings")
      .select("start_time, end_time, duration_minutes, status")
      .eq("master_id", masterId)
      .eq("booking_date", date)
      .neq("status", "cancelled");

    const busyIntervals = (activeBookings || []).map((b) => {
      const s = toMinutes(b.start_time);
      const e = b.end_time ? toMinutes(b.end_time) : s + Number(b.duration_minutes || 30);
      return [s, e];
    });

    const slots = [];
    for (let t = workStart; t + duration <= workEnd; t += 30) {
      const candidateEnd = t + duration;
      const overlaps = busyIntervals.some(([bStart, bEnd]) => t < bEnd && candidateEnd > bStart);
      if (!overlaps) {
        slots.push(toTimeStr(t));
      }
    }

    return { slots, dayOff: false };
  };

  const createBooking = async ({
    master_id,
    service_id,
    booking_date,
    start_time,
    client_name,
    client_phone,
    comment,
  }) => {
    const [{ data: master }, { data: service }] = await Promise.all([
      supabase.from("masters").select("id, name, is_active").eq("id", master_id).single(),
      supabase
        .from("services")
        .select("id, name, price, duration_minutes, is_active")
        .eq("id", service_id)
        .single(),
    ]);

    if (!master || master.is_active === false) {
      return { error: "Master is unavailable" };
    }
    if (!service || service.is_active === false) {
      return { error: "Service is unavailable" };
    }

    const duration = Math.max(15, Number(service.duration_minutes || 30));
    const price = Number(service.price || 0);
    const startMin = toMinutes(start_time);
    const endMin = startMin + duration;
    const endTime = toTimeStr(endMin);

    const { data: existing } = await supabase
      .from("bookings")
      .select("id, start_time, end_time, duration_minutes, status")
      .eq("master_id", master_id)
      .eq("booking_date", booking_date)
      .neq("status", "cancelled");

    const hasOverlap = (existing || []).some((b) => {
      const bStart = toMinutes(b.start_time);
      const bEnd = b.end_time ? toMinutes(b.end_time) : bStart + Number(b.duration_minutes || 30);
      return startMin < bEnd && endMin > bStart;
    });

    if (hasOverlap) {
      return { error: "This time slot is already booked" };
    }

    let clientId = null;
    const { data: existingClient } = await supabase
      .from("clients")
      .select("id")
      .eq("phone", client_phone.trim())
      .maybeSingle();

    if (existingClient?.id) {
      clientId = existingClient.id;
    } else {
      const { data: createdClient } = await supabase
        .from("clients")
        .insert({ name: client_name.trim(), phone: client_phone.trim() })
        .select("id")
        .single();
      clientId = createdClient?.id || null;
    }

    const { data: inserted, error: insError } = await supabase
      .from("bookings")
      .insert({
        master_id,
        service_id,
        client_id: clientId,
        booking_date,
        start_time: String(start_time).slice(0, 5),
        end_time: endTime,
        duration_minutes: duration,
        total_price: price,
        client_name: client_name.trim(),
        client_phone: client_phone.trim(),
        comment: (comment || "").trim(),
        status: "pending",
        telegram_sent: false,
      })
      .select("*")
      .single();

    if (insError || !inserted) {
      return { error: insError?.message || "Failed to save booking" };
    }

    const fullBooking = {
      ...inserted,
      master_name: master.name,
      service_name: service.name,
    };

    const tgResult = await sendTelegramNotification(fullBooking);

    await supabase
      .from("bookings")
      .update({
        telegram_sent: tgResult.ok,
        telegram_sent_at: tgResult.ok ? new Date().toISOString() : null,
        telegram_error: tgResult.ok ? null : tgResult.error,
      })
      .eq("id", inserted.id);

    return {
      booking: {
        ...fullBooking,
        telegram_sent: tgResult.ok,
        telegram_error: tgResult.error,
      },
    };
  };

  return (
    <AppContext.Provider
      value={{
        supabase,
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        favorites,
        toggleFavorite,
        isFavorite,
        isAdminAuthed,
        loginAdmin,
        logoutAdmin,
        getAvailableSlots,
        createBooking,
        sendTelegramNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}