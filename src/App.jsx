import React, { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import AboutUs from "./pages/AboutUs";
import Page3 from "./pages/Page3";
import Page4 from "./pages/Page4";
import Page5 from "./pages/Page5";
import Contact from "./pages/Contact";
import "./App.css";

const ADMIN_SECTIONS = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  { id: "masters", label: "Masters", icon: "💈" },
  { id: "services", label: "Services", icon: "✂️" },
  { id: "bookings", label: "Bookings", icon: "📅" },
  { id: "schedule", label: "Schedule", icon: "🕒" },
  { id: "clients", label: "Clients", icon: "👥" },
  { id: "statistics", label: "Statistics", icon: "📈" },
  { id: "settings", label: "Settings", icon: "⚙️" },
];

const DAYS_LIST = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function AdminPanel() {
  const {
    supabase,
    lang,
    setLang,
    theme,
    toggleTheme,
    isAdminAuthed,
    loginAdmin,
    logoutAdmin,
    sendTelegramNotification,
  } = useApp();

  const [loginInput, setLoginInput] = useState("");
  const [passInput, setPassInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [masters, setMasters] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [clients, setClients] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState("");

  // Master form state
  const [editingMasterId, setEditingMasterId] = useState(null);
  const [masterForm, setMasterForm] = useState({
    name: "",
    specialization: "",
    experience_years: 2,
    bio: "",
    avatar_url: "",
    is_active: true,
  });

  // Service form state
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    price: 80000,
    duration_minutes: 45,
    description: "",
    is_active: true,
  });

  // Booking filters
  const [filterMaster, setFilterMaster] = useState("all");
  const [filterDate, setFilterDate] = useState("");

  // Schedule editor state
  const [schedMasterId, setSchedMasterId] = useState("");
  const [schedDay, setSchedDay] = useState(1);
  const [schedStart, setSchedStart] = useState("09:00");
  const [schedEnd, setSchedEnd] = useState("21:00");
  const [schedDayOff, setSchedDayOff] = useState(false);

  const loadAllAdminData = async () => {
    setLoadingData(true);
    setNotice("");
    const [mRes, sRes, bRes, cRes, schRes] = await Promise.all([
      supabase.from("masters").select("*").order("id", { ascending: true }),
      supabase.from("services").select("*").order("id", { ascending: true }),
      supabase.from("bookings").select("*").order("id", { ascending: false }),
      supabase.from("clients").select("*").order("id", { ascending: false }),
      supabase.from("master_schedules").select("*"),
    ]);

    const mList = Array.isArray(mRes.data) ? mRes.data : [];
    setMasters(mList);
    setServices(Array.isArray(sRes.data) ? sRes.data : []);
    setBookings(Array.isArray(bRes.data) ? bRes.data : []);
    setClients(Array.isArray(cRes.data) ? cRes.data : []);
    setSchedules(Array.isArray(schRes.data) ? schRes.data : []);

    if (!schedMasterId && mList.length > 0) {
      setSchedMasterId(String(mList[0].id));
    }
    setLoadingData(false);
  };

  useEffect(() => {
    if (isAdminAuthed) {
      loadAllAdminData();
    }
  }, [isAdminAuthed]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const ok = loginAdmin(loginInput, passInput);
    if (!ok) {
      setAuthError("Неверный логин или пароль.");
    } else {
      setAuthError("");
    }
  };

  const uploadStorageImage = async (file, folder) => {
    if (!file) return "";
    const safeName = `${folder}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: upErr } = await supabase.storage.from("images").upload(safeName, file, {
      upsert: true,
    });
    if (upErr) {
      setNotice(`Ошибка загрузки фото: ${upErr.message}`);
      return "";
    }
    const { data: pub } = supabase.storage.from("images").getPublicUrl(safeName);
    return pub?.publicUrl || "";
  };

  const handleMasterSave = async (e) => {
    e.preventDefault();
    if (!masterForm.name.trim()) return;

    const payload = {
      name: masterForm.name.trim(),
      specialization: masterForm.specialization.trim() || "Barber",
      experience_years: Number(masterForm.experience_years || 1),
      bio: masterForm.bio.trim(),
      avatar_url: masterForm.avatar_url.trim(),
      is_active: Boolean(masterForm.is_active),
    };

    if (editingMasterId) {
      await supabase.from("masters").update(payload).eq("id", editingMasterId);
      setNotice("Мастер обновлён.");
    } else {
      await supabase.from("masters").insert(payload);
      setNotice("Мастер добавлен.");
    }

    setEditingMasterId(null);
    setMasterForm({
      name: "",
      specialization: "",
      experience_years: 2,
      bio: "",
      avatar_url: "",
      is_active: true,
    });
    await loadAllAdminData();
  };

  const handleMasterDelete = async (id) => {
    if (!window.confirm("Удалить мастера?")) return;
    await supabase.from("masters").delete().eq("id", id);
    setNotice("Мастер удалён.");
    await loadAllAdminData();
  };

  const handleServiceSave = async (e) => {
    e.preventDefault();
    if (!serviceForm.name.trim()) return;

    const payload = {
      name: serviceForm.name.trim(),
      price: Number(serviceForm.price || 0),
      duration_minutes: Number(serviceForm.duration_minutes || 30),
      description: serviceForm.description.trim(),
      is_active: Boolean(serviceForm.is_active),
    };

    if (editingServiceId) {
      await supabase.from("services").update(payload).eq("id", editingServiceId);
      setNotice("Услуга обновлена.");
    } else {
      await supabase.from("services").insert(payload);
      setNotice("Услуга добавлена.");
    }

    setEditingServiceId(null);
    setServiceForm({
      name: "",
      price: 80000,
      duration_minutes: 45,
      description: "",
      is_active: true,
    });
    await loadAllAdminData();
  };

  const handleServiceDelete = async (id) => {
    if (!window.confirm("Удалить услугу?")) return;
    await supabase.from("services").delete().eq("id", id);
    setNotice("Услуга удалена.");
    await loadAllAdminData();
  };

  const handleBookingStatus = async (id, status) => {
    await supabase.from("bookings").update({ status }).eq("id", id);
    setNotice(`Статус записи #${id} изменён на "${status}".`);
    await loadAllAdminData();
  };

  const handleBookingDelete = async (id) => {
    if (!window.confirm("Удалить запись без возможности восстановления?")) return;
    await supabase.from("bookings").delete().eq("id", id);
    setNotice(`Запись #${id} удалена.`);
    await loadAllAdminData();
  };

  const handleResendTelegram = async (bk) => {
    const masterObj = masters.find((m) => String(m.id) === String(bk.master_id));
    const serviceObj = services.find((s) => String(s.id) === String(bk.service_id));
    const res = await sendTelegramNotification({
      ...bk,
      master_name: masterObj?.name || bk.master_id,
      service_name: serviceObj?.name || bk.service_id,
    });

    await supabase
      .from("bookings")
      .update({
        telegram_sent: res.ok,
        telegram_sent_at: res.ok ? new Date().toISOString() : bk.telegram_sent_at || null,
        telegram_error: res.ok ? null : res.error,
      })
      .eq("id", bk.id);

    setNotice(
      res.ok
        ? `Уведомление по записи #${bk.id} отправлено в Telegram.`
        : `Ошибка отправки в Telegram: ${res.error}`
    );
    await loadAllAdminData();
  };

  const handleSaveSchedule = async (e) => {
    e.preventDefault();
    if (!schedMasterId) return;

    const existingRow = schedules.find(
      (r) =>
        String(r.master_id) === String(schedMasterId) &&
        Number(r.day_of_week ?? r.weekday ?? -1) === Number(schedDay)
    );

    const payload = {
      master_id: schedMasterId,
      day_of_week: Number(schedDay),
      start_time: schedStart,
      end_time: schedEnd,
      is_day_off: Boolean(schedDayOff),
    };

    if (existingRow?.id) {
      await supabase.from("master_schedules").update(payload).eq("id", existingRow.id);
    } else {
      await supabase.from("master_schedules").insert(payload);
    }

    setNotice("Расписание сохранено.");
    await loadAllAdminData();
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  const metrics = useMemo(() => {
    const totalBookings = bookings.length;
    const todayBookings = bookings.filter((b) => b.booking_date === todayStr).length;
    const paidBookings = bookings.filter((b) => b.status !== "cancelled");
    const revenue = paidBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0);

    const serviceCounts = {};
    for (const b of paidBookings) {
      const sName =
        services.find((s) => String(s.id) === String(b.service_id))?.name ||
        b.service_id ||
        "Service";
      serviceCounts[sName] = (serviceCounts[sName] || 0) + 1;
    }

    const masterCounts = {};
    for (const b of paidBookings) {
      const mName =
        masters.find((m) => String(m.id) === String(b.master_id))?.name ||
        b.master_id ||
        "Master";
      masterCounts[mName] = (masterCounts[mName] || 0) + 1;
    }

    return {
      totalBookings,
      todayBookings,
      clientsCount: clients.length,
      mastersCount: masters.length,
      revenue,
      serviceCounts: Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]),
      masterCounts: Object.entries(masterCounts).sort((a, b) => b[1] - a[1]),
    };
  }, [bookings, clients, masters, services, todayStr]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filterMaster !== "all" && String(b.master_id) !== String(filterMaster)) return false;
      if (filterDate && b.booking_date !== filterDate) return false;
      if (!q) return true;
      const client = String(b.client_name || "").toLowerCase();
      const phone = String(b.client_phone || "").toLowerCase();
      return client.includes(q) || phone.includes(q);
    });
  }, [bookings, filterMaster, filterDate, searchQuery]);

  if (!isAdminAuthed) {
    return (
      <section className="section">
        <div className="container" style={{ maxWidth: 440 }}>
          <div className="surface-card" style={{ padding: 28 }}>
            <p className="section-kicker">IboBarberShop CRM</p>
            <h1 className="section-title" style={{ fontSize: "1.6rem", marginBottom: 12 }}>
              Вход в панель управления
            </h1>
            <p className="card-meta" style={{ marginBottom: 18 }}>
              Демо-доступ: <strong>salom</strong> / <strong>0000</strong>
            </p>

            {authError && <div className="alert alert-error">{authError}</div>}

            <form onSubmit={handleLoginSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="form-group">
                <label className="form-label" htmlFor="adm-login">
                  Login
                </label>
                <input
                  id="adm-login"
                  type="text"
                  className="form-control"
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="adm-pass">
                  Password
                </label>
                <input
                  id="adm-pass"
                  type="password"
                  className="form-control"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Войти
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="admin-shell">
      <aside
        className={`admin-sidebar ${collapsed ? "collapsed" : ""} ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <div className="admin-sidebar-top">
          {!collapsed && <strong>IboBarberShop</strong>}
          <button
            type="button"
            className="icon-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Collapse sidebar"
          >
            {collapsed ? "→" : "←"}
          </button>
        </div>

        <div className="admin-nav-list">
          {ADMIN_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`admin-nav-btn ${activeTab === sec.id ? "active" : ""}`}
              onClick={() => {
                setActiveTab(sec.id);
                setMobileMenuOpen(false);
              }}
            >
              <span>{sec.icon}</span>
              {!collapsed && <span>{sec.label}</span>}
            </button>
          ))}
        </div>

        <div style={{ padding: 12, borderTop: "1px solid rgba(232,220,203,0.12)" }}>
          {!collapsed && (
            <div style={{ fontSize: "0.82rem", color: "var(--beige)", marginBottom: 8 }}>
              Ibo • Admin
            </div>
          )}
          <button type="button" className="btn btn-outline btn-sm" style={{ width: "100%", color: "var(--white)" }} onClick={logoutAdmin}>
            {collapsed ? "⎋" : "Выйти"}
          </button>
        </div>
      </aside>

      <div className="admin-content-wrap">
        <div className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              ☰
            </button>
            <h1 style={{ fontSize: "1.25rem", fontWeight: 700 }}>
              {ADMIN_SECTIONS.find((s) => s.id === activeTab)?.label || "Dashboard"}
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <input
              type="text"
              className="form-control"
              style={{ width: 220 }}
              placeholder="Поиск..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={loadAllAdminData}>
              ↻
            </button>
          </div>
        </div>

        <div className="admin-main">
          {notice && <div className="alert alert-info">{notice}</div>}
          {loadingData && <div className="alert alert-info">Обновляем данные из Supabase...</div>}

          {activeTab === "dashboard" && (
            <>
              <div className="grid-4" style={{ marginBottom: 24 }}>
                <div className="stat-box">
                  <div className="stat-value">{metrics.totalBookings}</div>
                  <div className="stat-label">Всего записей</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{metrics.todayBookings}</div>
                  <div className="stat-label">Записи на сегодня</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{metrics.clientsCount}</div>
                  <div className="stat-label">Клиентов</div>
                </div>
                <div className="stat-box">
                  <div className="stat-value">{metrics.revenue.toLocaleString()}</div>
                  <div className="stat-label">Доход (UZS)</div>
                </div>
              </div>

              <div className="grid-2" style={{ marginBottom: 24 }}>
                <div className="surface-card" style={{ padding: 20 }}>
                  <h2 className="card-title" style={{ marginBottom: 12 }}>
                    Популярные услуги
                  </h2>
                  {metrics.serviceCounts.length === 0 ? (
                    <p className="card-meta">—</p>
                  ) : (
                    metrics.serviceCounts.map(([name, cnt]) => (
                      <div key={name} style={{ marginBottom: 10 }}>
                        <div className="card-top-row" style={{ fontSize: "0.88rem", marginBottom: 4 }}>
                          <span>{name}</span>
                          <strong>{cnt}</strong>
                        </div>
                        <div style={{ height: 8, backgroundColor: "var(--bg-elevated)", borderRadius: 4 }}>
                          <div
                            style={{
                              width: `${Math.min(100, cnt * 20)}%`,
                              height: "100%",
                              backgroundColor: "var(--gold)",
                              borderRadius: 4,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="surface-card" style={{ padding: 20 }}>
                  <h2 className="card-title" style={{ marginBottom: 12 }}>
                    Загрузка мастеров ({metrics.mastersCount})
                  </h2>
                  {metrics.masterCounts.length === 0 ? (
                    <p className="card-meta">—</p>
                  ) : (
                    metrics.masterCounts.map(([name, cnt]) => (
                      <div key={name} style={{ marginBottom: 10 }}>
                        <div className="card-top-row" style={{ fontSize: "0.88rem", marginBottom: 4 }}>
                          <span>{name}</span>
                          <strong>{cnt}</strong>
                        </div>
                        <div style={{ height: 8, backgroundColor: "var(--bg-elevated)", borderRadius: 4 }}>
                          <div
                            style={{
                              width: `${Math.min(100, cnt * 20)}%`,
                              height: "100%",
                              backgroundColor: "var(--navy)",
                              borderRadius: 4,
                            }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="surface-card" style={{ padding: 20 }}>
                <h2 className="card-title" style={{ marginBottom: 12 }}>
                  Последние записи
                </h2>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Клиент</th>
                        <th>Дата / Время</th>
                        <th>Цена</th>
                        <th>Статус</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.slice(0, 8).map((b) => (
                        <tr key={b.id}>
                          <td>#{b.id}</td>
                          <td>{b.client_name}</td>
                          <td>
                            {b.booking_date} • {b.start_time}
                          </td>
                          <td>{Number(b.total_price || 0).toLocaleString()}</td>
                          <td>{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === "masters" && (
            <div className="grid-2">
              <form onSubmit={handleMasterSave} className="surface-card" style={{ padding: 20 }}>
                <h2 className="card-title" style={{ marginBottom: 14 }}>
                  {editingMasterId ? "Редактировать мастера" : "Добавить мастера"}
                </h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Имя</label>
                    <input
                      type="text"
                      className="form-control"
                      value={masterForm.name}
                      onChange={(e) => setMasterForm({ ...masterForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Специализация</label>
                    <input
                      type="text"
                      className="form-control"
                      value={masterForm.specialization}
                      onChange={(e) =>
                        setMasterForm({ ...masterForm, specialization: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Опыт (лет)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={masterForm.experience_years}
                      onChange={(e) =>
                        setMasterForm({ ...masterForm, experience_years: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">URL фото</label>
                    <input
                      type="text"
                      className="form-control"
                      value={masterForm.avatar_url}
                      onChange={(e) => setMasterForm({ ...masterForm, avatar_url: e.target.value })}
                    />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Загрузить фото в Supabase Storage</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = await uploadStorageImage(file, "masters");
                        if (url) setMasterForm((prev) => ({ ...prev, avatar_url: url }));
                      }}
                    />
                  </div>
                  <div className="form-group full">
                    <label className="form-label">Описание</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      value={masterForm.bio}
                      onChange={(e) => setMasterForm({ ...masterForm, bio: e.target.value })}
                    />
                  </div>
                  <div className="form-group full">
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={masterForm.is_active}
                        onChange={(e) =>
                          setMasterForm({ ...masterForm, is_active: e.target.checked })
                        }
                      />
                      <span>Активен</span>
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Сохранить
                  </button>
                  {editingMasterId && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingMasterId(null);
                        setMasterForm({
                          name: "",
                          specialization: "",
                          experience_years: 2,
                          bio: "",
                          avatar_url: "",
                          is_active: true,
                        });
                      }}
                    >
                      Отмена
                    </button>
                  )}
                </div>
              </form>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Имя</th>
                      <th>Опыт</th>
                      <th>Рейтинг</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {masters.map((m) => (
                      <tr key={m.id}>
                        <td>
                          <strong>{m.name}</strong>
                          <div className="card-meta">{m.specialization}</div>
                        </td>
                        <td>{m.experience_years || 1}</td>
                        <td>★ {Number(m.rating || 5).toFixed(1)}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setEditingMasterId(m.id);
                                setMasterForm({
                                  name: m.name || "",
                                  specialization: m.specialization || "",
                                  experience_years: m.experience_years || 1,
                                  bio: m.bio || "",
                                  avatar_url: m.avatar_url || "",
                                  is_active: m.is_active !== false,
                                });
                              }}
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleMasterDelete(m.id)}
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "services" && (
            <div className="grid-2">
              <form onSubmit={handleServiceSave} className="surface-card" style={{ padding: 20 }}>
                <h2 className="card-title" style={{ marginBottom: 14 }}>
                  {editingServiceId ? "Редактировать услугу" : "Добавить услугу"}
                </h2>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Название</label>
                    <input
                      type="text"
                      className="form-control"
                      value={serviceForm.name}
                      onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Цена (UZS)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={serviceForm.price}
                      onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Длительность (мин)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={serviceForm.duration_minutes}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, duration_minutes: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Описание</label>
                    <input
                      type="text"
                      className="form-control"
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm({ ...serviceForm, description: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group full">
                    <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="checkbox"
                        checked={serviceForm.is_active}
                        onChange={(e) =>
                          setServiceForm({ ...serviceForm, is_active: e.target.checked })
                        }
                      />
                      <span>Активна</span>
                    </label>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Сохранить
                  </button>
                  {editingServiceId && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setEditingServiceId(null);
                        setServiceForm({
                          name: "",
                          price: 80000,
                          duration_minutes: 45,
                          description: "",
                          is_active: true,
                        });
                      }}
                    >
                      Отмена
                    </button>
                  )}
                </div>
              </form>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Услуга</th>
                      <th>Время</th>
                      <th>Цена</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {services.map((s) => (
                      <tr key={s.id}>
                        <td>{s.name}</td>
                        <td>{s.duration_minutes || 30} мин</td>
                        <td>{Number(s.price || 0).toLocaleString()}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => {
                                setEditingServiceId(s.id);
                                setServiceForm({
                                  name: s.name || "",
                                  price: s.price || 0,
                                  duration_minutes: s.duration_minutes || 30,
                                  description: s.description || "",
                                  is_active: s.is_active !== false,
                                });
                              }}
                            >
                              ✎
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleServiceDelete(s.id)}
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "bookings" && (
            <>
              <div
                className="surface-card"
                style={{ padding: 16, marginBottom: 16, display: "flex", gap: 12, flexWrap: "wrap" }}
              >
                <select
                  className="form-control"
                  style={{ maxWidth: 220 }}
                  value={filterMaster}
                  onChange={(e) => setFilterMaster(e.target.value)}
                >
                  <option value="all">Все мастера</option>
                  {masters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  className="form-control"
                  style={{ maxWidth: 200 }}
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                />
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Клиент</th>
                      <th>Дата / Время</th>
                      <th>Цена</th>
                      <th>Статус</th>
                      <th>TG</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td>#{b.id}</td>
                        <td>
                          <div>{b.client_name}</div>
                          <div className="card-meta">{b.client_phone}</div>
                        </td>
                        <td>
                          {b.booking_date} • {b.start_time}
                        </td>
                        <td>{Number(b.total_price || 0).toLocaleString()}</td>
                        <td>{b.status}</td>
                        <td>{b.telegram_sent ? "✓" : "✕"}</td>
                        <td>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleBookingStatus(b.id, "confirmed")}
                            >
                              ✓
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleBookingStatus(b.id, "cancelled")}
                            >
                              Отмена
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => handleResendTelegram(b)}
                            >
                              TG
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleBookingDelete(b.id)}
                            >
                              ✕
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === "schedule" && (
            <form onSubmit={handleSaveSchedule} className="surface-card" style={{ padding: 20, maxWidth: 640 }}>
              <h2 className="card-title" style={{ marginBottom: 14 }}>
                Расписание барберов
              </h2>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Мастер</label>
                  <select
                    className="form-control"
                    value={schedMasterId}
                    onChange={(e) => setSchedMasterId(e.target.value)}
                  >
                    {masters.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">День недели</label>
                  <select
                    className="form-control"
                    value={schedDay}
                    onChange={(e) => setSchedDay(Number(e.target.value))}
                  >
                    {DAYS_LIST.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Начало</label>
                  <input
                    type="time"
                    className="form-control"
                    value={schedStart}
                    onChange={(e) => setSchedStart(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Конец</label>
                  <input
                    type="time"
                    className="form-control"
                    value={schedEnd}
                    onChange={(e) => setSchedEnd(e.target.value)}
                  />
                </div>
                <div className="form-group full">
                  <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={schedDayOff}
                      onChange={(e) => setSchedDayOff(e.target.checked)}
                    />
                    <span>Выходной день</span>
                  </label>
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>
                Сохранить расписание
              </button>
            </form>
          )}

          {activeTab === "clients" && (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Имя</th>
                    <th>Телефон</th>
                    <th>Записей</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((cl) => {
                    const cnt = bookings.filter(
                      (b) => b.client_id === cl.id || b.client_phone === cl.phone
                    ).length;
                    return (
                      <tr key={cl.id}>
                        <td>{cl.name}</td>
                        <td>{cl.phone}</td>
                        <td>{cnt}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "statistics" && (
            <div className="grid-3">
              <div className="stat-box">
                <div className="stat-value">{metrics.totalBookings}</div>
                <div className="stat-label">Всего записей</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{metrics.todayBookings}</div>
                <div className="stat-label">За сегодня</div>
              </div>
              <div className="stat-box">
                <div className="stat-value">{metrics.revenue.toLocaleString()} UZS</div>
                <div className="stat-label">Общий доход</div>
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="surface-card" style={{ padding: 20, maxWidth: 520 }}>
              <h2 className="card-title" style={{ marginBottom: 14 }}>
                Настройки IboBarberShop
              </h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label className="form-label">Язык</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    {["uz", "ru", "en"].map((code) => (
                      <button
                        key={code}
                        type="button"
                        className={`btn btn-sm ${lang === code ? "btn-primary" : "btn-outline"}`}
                        onClick={() => setLang(code)}
                      >
                        {code.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="form-label">Тема</label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={toggleTheme}>
                    {theme === "dark" ? "☀ Light" : "🌙 Dark"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="app-shell">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/masters" element={<Page3 />} />
              <Route path="/masters/:id" element={<Page4 />} />
              <Route path="/booking" element={<Page5 />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/admin" element={<AdminPanel />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}