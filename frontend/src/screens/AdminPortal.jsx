import { useEffect, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { LanguageToggle, cityName, t } from "../i18n";
import {
  AdminAIPanel,
  AdminNetworkTheater,
  DashboardShell,
  SettingsModal,
  StatStrip,
  districtOptions,
  SelectInput,
  TextInput,
} from "../portalShared";

export default function AdminPortal({
  userName,
  dashboard,
  crowdAlerts,
  busRoutes,
  busRouteForm,
  setBusRouteForm,
  onAddBusRoute,
  onUpdateBusRoute,
  onDeleteBusRoute,
  onToggleBusRouteStatus,
  onLogout,
  onReturnToLogin,
  soundEffects,
  setSoundEffects,
  autoRefreshKPIs,
  setAutoRefreshKPIs,
  compactSidebar,
  setCompactSidebar,
  language = "en",
  setLanguage,
}) {
  const [editingRouteId, setEditingRouteId] = useState(null);
  const avgDelay = dashboard?.kpis?.average_delay_minutes ?? 11.4;
  const activeBusRoutes = busRoutes.filter((route) => route.status === "Active").length;
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");
  const [liveClock, setLiveClock] = useState(() => new Date().toLocaleTimeString());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const navLabels = {
    Overview: t(language, "navOverview"),
    "Network Map": t(language, "navNetworkMap"),
    "Bus Routes": t(language, "navBusRoutes"),
    Alerts: t(language, "navAlerts"),
    Settings: t(language, "navSettings"),
  };
  const stats = [
    { label: "Alerts", value: crowdAlerts.length },
    { label: "Passengers", value: dashboard.kpis.average_passengers },
    { label: "Anomalies", value: dashboard.kpis.anomaly_count },
    { label: "Resource Gain", value: `${dashboard.kpis.resource_optimization_percent}%` },
    { label: "Time Saved", value: `${dashboard.kpis.passenger_time_saved_minutes} min` },
    { label: "Delay Reduction", value: `${dashboard.kpis.simulated_delay_reduction_percent}%` },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveClock(new Date().toLocaleTimeString());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (compactSidebar) {
      setSidebarCollapsed(true);
    }
  }, [compactSidebar]);

  const handleNavChange = (item) => {
    setActiveNav(item);
    if (item === "Overview") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Network Map") {
      document.getElementById("section-map")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (item === "Bus Routes") {
      document.getElementById("section-bus")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (item === "Alerts") {
      document.getElementById("section-alerts")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const startEdit = (route) => {
    setEditingRouteId(route.bus_route_id);
    setBusRouteForm({
      source: route.source,
      target: route.target,
      distance: String(route.distance ?? ""),
      travel_minutes: String(route.travel_minutes ?? ""),
      frequency_minutes: String(route.frequency_minutes ?? ""),
      status: route.status ?? "Active",
    });
  };

  const resetForm = () => {
    setEditingRouteId(null);
    setBusRouteForm({
      source: "Mysuru",
      target: "Mangaluru",
      distance: "255",
      travel_minutes: "300",
      frequency_minutes: "20",
      status: "Active",
    });
  };

  const submitBusRoute = () => {
    if (editingRouteId) {
      onUpdateBusRoute(editingRouteId);
    } else {
      onAddBusRoute();
    }
    resetForm();
  };

  return (
    <DashboardShell
      collapsed={compactSidebar ? true : sidebarCollapsed}
      sidebarProps={{
        items: ["Overview", "Network Map", "Bus Routes", "Alerts", "Settings"],
        active: activeNav,
        onChange: handleNavChange,
        onSettingsOpen: () => setSettingsOpen(true),
        onToggle: () => {
          if (!compactSidebar) {
            setSidebarCollapsed((prev) => !prev);
          }
        },
        onBrandClick: onReturnToLogin,
        brand: "RailPulse",
        itemLabels: navLabels,
      }}
    >
      <div className="flex min-w-0 flex-1 flex-col bg-[#020817]">
        <header className="rail-header-bar">
          <div className="flex items-center gap-3">
            <span className="rounded-md border border-orange-400/30 bg-orange-500/15 px-2 py-1 text-xs font-medium text-orange-200">{language === "kn" ? "ಅಧಿಕಾರಿ" : "Authority"}</span>
            <span className="text-sm text-white/65">{userName}</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle language={language} setLanguage={setLanguage} />
            <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">{t(language, "navAlerts")}: {crowdAlerts.length}</span>
            <span className="rounded-md border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-xs text-emerald-300">{language === "kn" ? "ಸಿಸ್ಟಮ್ ಸಾಮಾನ್ಯ" : "SYSTEM NOMINAL"}</span>
            <button
              onClick={() => handleNavChange("Alerts")}
              className="relative rounded-md border border-white/10 bg-white/5 px-2.5 py-1.5 hover:bg-white/10"
              aria-label="Open alerts"
            >
              {crowdAlerts.length > 0 ? <span className="absolute right-1 top-0.5 text-[10px] leading-none text-red-400">•</span> : null}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4 text-white/70">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
            </button>
            <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">
              <span className="animate-pulse text-emerald-400">•</span> {language === "kn" ? "ಲೈವ್" : "Live"} · {liveClock}
            </span>
            <button className="rounded-md border border-white/10 px-4 py-2 text-sm text-white/85 transition hover:bg-white/10" onClick={onLogout}>
              {t(language, "logout")}
            </button>
          </div>
        </header>

        <div className="px-4 pb-4 pt-3">
          <StatStrip stats={stats} />
        </div>

        <div className="grid flex-1 grid-cols-1 gap-4 overflow-auto px-4 pb-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto">
            <section id="section-map" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 pt-3">
              <p className="text-[10px] uppercase tracking-[0.35em] text-white/40">{t(language, "navNetworkMap")}</p>
              <h2 className="mt-1 text-base font-semibold text-white">{language === "kn" ? "ಲೈವ್ ಕಾರ್ಯಾಚರಣೆ ದೃಶ್ಯ" : "Live Operations View"}</h2>
              <div className="mt-3 h-[420px] min-h-[420px] overflow-hidden rounded-2xl border border-white/10 bg-[#020817]">
                <AdminNetworkTheater />
              </div>
            </section>

            <section id="section-bus" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm uppercase tracking-widest text-white/40">{language === "kn" ? "ವಿಶ್ಲೇಷಣೆ" : "Analytics"}</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{language === "kn" ? "ವಿಳಂಬ ಟ್ರೆಂಡ್ + ಬಸ್ ನಿಯಂತ್ರಣ ಪಟ್ಟಿ" : "Delay Trend + Bus Command Table"}</h2>
              <div className="mt-4 grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-2xl border border-white/10 bg-[#020817] p-3">
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={dashboard.recent_delays}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                        <XAxis dataKey="station" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip />
                        <Line type="monotone" dataKey="current_delay" stroke="#f97316" strokeWidth={3} dot={{ fill: "#fff7ed" }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-4 rounded-2xl border border-white/10 bg-[#020817] p-4">
                    <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">{language === "kn" ? "ವಿಳಂಬ ತೀವ್ರತೆ" : "Delay Intensity"}</p>
                    <div className="mt-3 space-y-2">
                      {dashboard.recent_delays.map((item) => {
                        const delay = item.current_delay || 0;
                        const percent = Math.min(100, Math.round((delay / 20) * 100));
                        const tone = delay > 15 ? "bg-orange-500" : delay > 10 ? "bg-amber-400" : "bg-emerald-400";
                        return (
                          <div key={item.station}>
                            <div className="mb-1 flex items-center justify-between text-xs text-white/65">
                              <span>{cityName(item.station, language)}</span>
                              <span>{delay} {t(language, "min")}</span>
                            </div>
                            <div className="h-2 rounded-full bg-white/10">
                              <div className={`h-2 rounded-full ${tone}`} style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#020817]">
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                    <p className="text-sm uppercase tracking-widest text-white/40">{language === "kn" ? "ಪರ್ಯಾಯ ಮಾರ್ಗಗಳು" : "Fallback Routes"}</p>
                    <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/70">{activeBusRoutes} {language === "kn" ? "ಸಕ್ರಿಯ" : "active"}</span>
                  </div>
                  <table className="min-w-full border-collapse text-left text-sm text-white/80">
                    <thead className="bg-white/5 text-xs uppercase tracking-wider text-white/40">
                      <tr>
                        <th className="w-1/4 px-3 py-2">{language === "kn" ? "ಮೂಲ" : "Source"}</th>
                        <th className="w-1/4 px-3 py-2">{language === "kn" ? "ಗಮ್ಯಸ್ಥಾನ" : "Destination"}</th>
                        <th className="w-1/4 px-3 py-2">{language === "kn" ? "ಸ್ಥಿತಿ" : "Status"}</th>
                        <th className="w-1/4 px-3 py-2">{language === "kn" ? "ಕ್ರಿಯೆಗಳು" : "Actions"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {busRoutes.map((route) => (
                        <tr key={route.bus_route_id} className="border-t border-white/10">
                          <td className="px-3 py-2">{cityName(route.source, language)}</td>
                          <td className="px-3 py-2">{cityName(route.target, language)}</td>
                          <td className="px-3 py-2">
                            <button className={`rounded-md px-2 py-1 text-xs ${route.status === "Active" ? "bg-emerald-400/15 text-emerald-200" : "bg-white/10 text-white/70"}`} onClick={() => onToggleBusRouteStatus(route)}>
                              {route.status}
                            </button>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex gap-2">
                              <button className="rounded-md border border-white/10 px-2 py-1 text-xs hover:bg-white/10" onClick={() => startEdit(route)}>
                                {language === "kn" ? "ಸಂಪಾದಿಸಿ" : "Edit"}
                              </button>
                              <button className="rounded-md border border-rose-300/20 px-2 py-1 text-xs text-rose-200 hover:bg-rose-500/10" onClick={() => onDeleteBusRoute(route.bus_route_id)}>
                                {language === "kn" ? "ಅಳಿಸಿ" : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>

          <div className="space-y-4 lg:col-span-4 lg:max-h-[calc(100vh-120px)] lg:overflow-y-auto">
            <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm uppercase tracking-widest text-white/40">{language === "kn" ? "AI ಫಲಕ" : "AI Panel"}</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{language === "kn" ? "ವಿಳಂಬ ಇಂಟೆಲಿಜೆನ್ಸ್" : "Delay Intelligence"}</h2>
              <div className="mt-3">
                <AdminAIPanel confidence={85} />
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm uppercase tracking-widest text-white/40">{language === "kn" ? "ನಿರ್ಧಾರ ಎಂಜಿನ್" : "Decision Engine"}</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{language === "kn" ? "ಮಾರ್ಗ ನವೀಕರಣ ನಿಯಂತ್ರಣ" : "Route Update Control"}</h2>
              <div className="mt-3 space-y-3">
                <div className="rounded-2xl border border-white/10 bg-[#020817] p-3 text-sm text-white/65">Avg delay now: <span className="font-semibold text-white">{avgDelay} min</span></div>
                <div className="rounded-2xl border border-white/10 bg-[#020817] p-3 text-sm text-white/65">Active fallback routes: <span className="font-semibold text-white">{activeBusRoutes || busRoutes.length || 3}</span></div>
              </div>
              <div className="mt-4 space-y-3">
                <SelectInput label={language === "kn" ? "ಮೂಲ" : "Source"} value={busRouteForm.source} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, source: value }))} options={districtOptions} getOptionLabel={(option) => cityName(option, language)} />
                <SelectInput label={language === "kn" ? "ಗಮ್ಯಸ್ಥಾನ" : "Destination"} value={busRouteForm.target} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, target: value }))} options={districtOptions.filter((item) => item !== busRouteForm.source)} getOptionLabel={(option) => cityName(option, language)} />
                <TextInput label="Distance" value={busRouteForm.distance} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, distance: value }))} placeholder="Enter distance" />
                <TextInput label="Avg Time" value={busRouteForm.travel_minutes} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, travel_minutes: value }))} placeholder="Enter average time" />
                <TextInput label="Frequency" value={busRouteForm.frequency_minutes} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, frequency_minutes: value }))} placeholder="Enter frequency" />
                <SelectInput label="Status" value={busRouteForm.status} onChange={(value) => setBusRouteForm((prev) => ({ ...prev, status: value }))} options={["Active", "Inactive"]} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 rounded-2xl transition hover:brightness-110" onClick={submitBusRoute}>
                  {editingRouteId ? "Update Route" : "Add Route"}
                </button>
                {editingRouteId ? (
                  <button className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10" onClick={resetForm}>
                    Cancel Edit
                  </button>
                ) : null}
              </div>
            </section>
            <section id="section-alerts" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm uppercase tracking-widest text-white/40">Alerts</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Operational Notices</h2>
              <div className="mt-3 space-y-2">
                {crowdAlerts.map((alert) => (
                  <div key={alert.id} className="rounded-2xl border border-white/10 bg-[#020817] p-3">
                    <p className="text-xs uppercase tracking-wider text-white/45">{alert.district}</p>
                    <p className="mt-1 text-sm font-semibold text-white">{alert.eventName}</p>
                    <p className="mt-1 text-sm text-white/65">{alert.message}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          soundEffects={soundEffects}
          setSoundEffects={setSoundEffects}
          autoRefreshKPIs={autoRefreshKPIs}
          setAutoRefreshKPIs={setAutoRefreshKPIs}
          compactSidebar={compactSidebar}
          setCompactSidebar={setCompactSidebar}
          language={language}
        />
      </div>
    </DashboardShell>
  );
}

