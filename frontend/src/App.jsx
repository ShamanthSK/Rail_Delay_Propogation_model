import { AnimatePresence, motion } from "framer-motion";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { LanguageToggle, t } from "./i18n";

const AdminPortal = lazy(() => import("./screens/AdminPortal"));
const UserPortal = lazy(() => import("./screens/UserPortal"));

const initialBusRoutes = [
  {
    bus_route_id: "B1",
    source: "Mysuru",
    target: "Mangaluru",
    distance: 255,
    travel_minutes: 300,
    frequency_minutes: 20,
    status: "Active",
  },
  {
    bus_route_id: "B2",
    source: "Tumakuru",
    target: "Davanagere",
    distance: 145,
    travel_minutes: 185,
    frequency_minutes: 25,
    status: "Active",
  },
  {
    bus_route_id: "B3",
    source: "Bengaluru",
    target: "Hubballi",
    distance: 410,
    travel_minutes: 460,
    frequency_minutes: 30,
    status: "Inactive",
  },
];

const initialCrowdAlerts = [
  {
    id: "AL-101",
    district: "Tumakuru",
    eventName: "Track Maintenance Hold",
    message: "Northbound corridor movement is slowed due to active repair work near the outgoing section.",
    crowdLevel: "High",
  },
  {
    id: "AL-102",
    district: "Davanagere",
    eventName: "Platform Congestion",
    message: "Passenger queues are elevated; crowd regulation support has been dispatched.",
    crowdLevel: "Medium",
  },
];

const initialDelaySeries = [
  { station: "Bengaluru", current_delay: 20 },
  { station: "Tumakuru", current_delay: 18 },
  { station: "Chitradurga", current_delay: 16 },
  { station: "Davanagere", current_delay: 14 },
  { station: "Hubballi", current_delay: 11 },
];

export default function App() {
  const [activePortal, setActivePortal] = useState("intro");
  const [introDeparting, setIntroDeparting] = useState(false);
  const [userName, setUserName] = useState("Guest");
  const [busRoutes, setBusRoutes] = useState(initialBusRoutes);
  const [crowdAlerts] = useState(initialCrowdAlerts);
  const [busRouteForm, setBusRouteForm] = useState({
    source: "Mysuru",
    target: "Mangaluru",
    distance: "255",
    travel_minutes: "300",
    frequency_minutes: "20",
    status: "Active",
  });
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [adminCreds, setAdminCreds] = useState({ username: "", password: "" });
  const [userCreds, setUserCreds] = useState({ username: "", password: "" });
  const [adminError, setAdminError] = useState("");
  const [userError, setUserError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [userLoading, setUserLoading] = useState(false);
  const [soundEffects, setSoundEffects] = useState(true);
  const [autoRefreshKPIs, setAutoRefreshKPIs] = useState(false);
  const [compactSidebar, setCompactSidebar] = useState(false);
  const [language, setLanguageState] = useState(() => localStorage.getItem("railpulse-language") || "en");
  const [kpiJitter, setKpiJitter] = useState(0);
  const introAudioRef = useRef(null);
  const audioContextRef = useRef(null);
  const INTRO_DURATION_MS = 9000;

  const setLanguage = (nextLanguage) => {
    setLanguageState(nextLanguage);
    localStorage.setItem("railpulse-language", nextLanguage);
  };

  async function playTrainSound() {
    if (!soundEffects) {
      return INTRO_DURATION_MS;
    }

    if (!introAudioRef.current) {
      introAudioRef.current = new Audio("/intro-train-horn.mp3");
      introAudioRef.current.preload = "auto";
    }

    try {
      introAudioRef.current.pause();
      introAudioRef.current.currentTime = 0;
      introAudioRef.current.volume = 1;
      await introAudioRef.current.play();
      const durationMs =
        introAudioRef.current.duration && Number.isFinite(introAudioRef.current.duration)
          ? Math.max(INTRO_DURATION_MS, Math.round(introAudioRef.current.duration * 1000))
          : INTRO_DURATION_MS;
      return durationMs;
    } catch {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) {
        return INTRO_DURATION_MS;
      }

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextCtor();
      }

      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      const ctx = audioContextRef.current;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "square";
      osc1.frequency.setValueAtTime(140, ctx.currentTime);
      osc1.frequency.linearRampToValueAtTime(300, ctx.currentTime + 0.55);
      osc2.type = "sawtooth";
      osc2.frequency.setValueAtTime(220, ctx.currentTime + 0.18);
      osc2.frequency.linearRampToValueAtTime(410, ctx.currentTime + 0.82);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.25);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.95);
      osc2.start(ctx.currentTime + 0.16);
      osc2.stop(ctx.currentTime + 1.25);
      return INTRO_DURATION_MS;
    }
  }

  useEffect(() => {
    if (!autoRefreshKPIs) {
      setKpiJitter(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setKpiJitter(Math.floor(Math.random() * 5) - 2);
    }, 30000);
    return () => window.clearInterval(timer);
  }, [autoRefreshKPIs]);

  const dashboard = useMemo(() => {
    const activeRoutes = busRoutes.filter((route) => route.status === "Active").length;
    return {
      kpis: {
        average_delay_minutes: 11.4,
        average_passengers: 176 + kpiJitter,
        anomaly_count: crowdAlerts.length,
        resource_optimization_percent: 14 + Math.max(-1, kpiJitter),
        passenger_time_saved_minutes: 38 + kpiJitter,
        simulated_delay_reduction_percent: 22 + Math.max(-1, kpiJitter),
      },
      recent_delays: initialDelaySeries,
      active_routes: activeRoutes,
    };
  }, [busRoutes, crowdAlerts.length, kpiJitter]);

  const onAddBusRoute = () => {
    const newRoute = {
      bus_route_id: `B${Date.now()}`,
      source: busRouteForm.source,
      target: busRouteForm.target,
      distance: Number(busRouteForm.distance || 0),
      travel_minutes: Number(busRouteForm.travel_minutes || 0),
      frequency_minutes: Number(busRouteForm.frequency_minutes || 0),
      status: busRouteForm.status,
    };
    setBusRoutes((prev) => [newRoute, ...prev]);
  };

  const onUpdateBusRoute = (routeId) => {
    setBusRoutes((prev) =>
      prev.map((route) =>
        route.bus_route_id === routeId
          ? {
              ...route,
              source: busRouteForm.source,
              target: busRouteForm.target,
              distance: Number(busRouteForm.distance || 0),
              travel_minutes: Number(busRouteForm.travel_minutes || 0),
              frequency_minutes: Number(busRouteForm.frequency_minutes || 0),
              status: busRouteForm.status,
            }
          : route,
      ),
    );
    setEditingRouteId(null);
  };

  const onDeleteBusRoute = (routeId) => {
    setBusRoutes((prev) => prev.filter((route) => route.bus_route_id !== routeId));
  };

  const onToggleBusRouteStatus = (route) => {
    setBusRoutes((prev) =>
      prev.map((item) =>
        item.bus_route_id === route.bus_route_id
          ? { ...item, status: item.status === "Active" ? "Inactive" : "Active" }
          : item,
      ),
    );
  };

  const onReturnToLogin = () => {
    setActivePortal("login");
    setIntroDeparting(false);
    setAdminLoading(false);
    setUserLoading(false);
  };
  const enterLoginScreen = async () => {
    setIntroDeparting(true);
    const durationMs = await playTrainSound();
    window.setTimeout(() => {
      setActivePortal("login");
      setIntroDeparting(false);
    }, durationMs || INTRO_DURATION_MS);
  };
  const enterAdminPortal = async () => {
    if (adminCreds.username !== "admin" || adminCreds.password !== "rail123") {
      setAdminError(t(language, "invalidCredentials"));
      return;
    }
    setAdminError("");
    setAdminLoading(true);
    setUserName(adminCreds.username.trim() || "Admin");
    window.setTimeout(() => {
      setActivePortal("admin");
      setAdminLoading(false);
    }, 1700);
  };
  const enterUserPortal = async () => {
    if (userCreds.username !== "user" || userCreds.password !== "pass123") {
      setUserError(t(language, "invalidCredentials"));
      return;
    }
    setUserError("");
    setUserLoading(true);
    setUserName(userCreds.username.trim() || "Passenger");
    window.setTimeout(() => {
      setActivePortal("user");
      setUserLoading(false);
    }, 1700);
  };

  return (
    <AnimatePresence mode="wait">
      {activePortal === "intro" ? (
        <motion.div
          key="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="intro-screen flex min-h-screen flex-col items-center justify-center px-4"
        >
          <video className="intro-video" autoPlay muted loop playsInline preload="auto">
            <source src="/intro-screen-recording.mp4" type="video/mp4" />
          </video>
          <div className="intro-video-overlay" />
          <div className="intro-grid" />
          <div className="intro-spot intro-spot--one" />
          <div className="intro-spot intro-spot--two" />
          <div className="intro-track" />
          <motion.div
            className="intro-train"
            initial={{ x: "-16vw", y: 14, rotate: -6, scale: 1.08 }}
              animate={
                introDeparting
                  ? { x: "50vw", y: -22, rotate: 0, scale: 1.22 }
                  : { x: ["-6vw", "8vw", "-6vw"], y: [8, 2, 8], rotate: [-4, -2, -4], scale: [1.08, 1.12, 1.08] }
              }
              transition={
                introDeparting
                  ? { duration: 8.8, ease: "linear" }
                  : { duration: 5.6, repeat: Infinity, ease: "easeInOut" }
              }
            >
            <div className="intro-train__glow" />
            <div className="intro-train__body">
              <div className="intro-train__window" />
              <div className="intro-train__window" />
              <div className="intro-train__window" />
            </div>
          </motion.div>
          <div className="relative z-10 flex min-h-screen w-full flex-col justify-between px-6 py-8 md:px-10">
            <div className="flex justify-end">
              <div className="flex items-center gap-3">
                <LanguageToggle language={language} setLanguage={setLanguage} />
                <button
                  className="rounded-full border border-white/12 bg-white/6 px-5 py-3 text-sm text-white/75 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => setActivePortal("login")}
                  disabled={introDeparting}
                >
                  {t(language, "skipIntro")}
                </button>
              </div>
            </div>
            <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center text-center">
              <h1 className="text-4xl font-semibold text-white md:text-6xl">{t(language, "heroTitle")}</h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-white/68 md:text-lg">
                {t(language, "heroSubtitle")}
              </p>
            </div>
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="intro-actions mt-auto flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={enterLoginScreen}
                disabled={introDeparting}
                className="rounded-full bg-gradient-to-r from-orange-500 to-amber-300 px-7 py-4 text-sm font-semibold text-slate-950 transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {introDeparting ? t(language, "trainDeparting") : t(language, "enterExperience")}
              </button>
              <div className="rounded-full border border-white/10 bg-white/5 px-5 py-4 text-sm text-white/65">
                {introDeparting ? t(language, "honkActive") : t(language, "introFirst")}
              </div>
            </motion.div>
          </div>
        </motion.div>
      ) : activePortal === "login" ? (
        <motion.div
          key="login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="intro-screen flex min-h-screen flex-col items-center justify-center px-4"
        >
          <video className="intro-video" autoPlay muted loop playsInline preload="auto">
            <source src="/intro-screen-recording.mp4" type="video/mp4" />
          </video>
          <div className="intro-video-overlay" />
          <div className="intro-grid" />
          <div className="intro-spot intro-spot--one" />
          <div className="intro-spot intro-spot--two" />
          <div className="relative z-10 w-full">
            <div className="mb-10 text-center">
              <div className="mb-5 flex justify-center">
                <LanguageToggle language={language} setLanguage={setLanguage} />
              </div>
              <h1 className="text-3xl font-semibold text-white">{t(language, "heroTitle")}</h1>
              <p className="mt-3 text-sm tracking-wide text-white/65">{t(language, "choosePortal")}</p>
            </div>

            <div className="mx-auto flex w-full max-w-3xl items-stretch gap-6 px-4">
              <div className="flex h-full flex-1 flex-col rounded-2xl border border-orange-300/25 bg-white/[0.04] p-5 focus-within:ring-1 focus-within:ring-orange-400/30">
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6 text-orange-300">
                    <rect x="3" y="4" width="18" height="12" rx="2" />
                    <path d="M7 16v3M17 16v3M3 10h18" />
                  </svg>
                  <h2 className="text-xl font-semibold text-white">{t(language, "adminTitle")}</h2>
                </div>
                <p className="mt-3 text-sm text-white/65">{t(language, "adminDesc")}</p>
                <input
                  value={adminCreds.username}
                  onChange={(event) => {
                    setAdminCreds((prev) => ({ ...prev, username: event.target.value }));
                    setAdminError("");
                  }}
                  placeholder={t(language, "username")}
                  className="mt-4 mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange-400/50"
                />
                <input
                  value={adminCreds.password}
                  onChange={(event) => {
                    setAdminCreds((prev) => ({ ...prev, password: event.target.value }));
                    setAdminError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && enterAdminPortal()}
                  type="password"
                  placeholder={t(language, "password")}
                  className="mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange-400/50"
                />
                {adminError ? <p className="text-xs text-red-400">{adminError}</p> : null}
                <button
                  onClick={enterAdminPortal}
                  disabled={adminLoading}
                  className="mt-auto rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:brightness-110"
                >
                  {adminLoading ? t(language, "boarding") : t(language, "enter")}
                </button>
                <p className="mt-2 text-center text-[10px] text-white/25">admin / rail123</p>
              </div>

              <div className="flex h-full flex-1 flex-col rounded-2xl border border-cyan-300/25 bg-white/[0.04] p-5 focus-within:ring-1 focus-within:ring-cyan-400/30">
                <div className="flex items-center gap-3">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6 text-cyan-300">
                    <circle cx="12" cy="8" r="3" />
                    <path d="M5 20a7 7 0 0114 0" />
                  </svg>
                  <h2 className="text-xl font-semibold text-white">{t(language, "passengerTitle")}</h2>
                </div>
                <p className="mt-3 text-sm text-white/65">{t(language, "passengerDesc")}</p>
                <input
                  value={userCreds.username}
                  onChange={(event) => {
                    setUserCreds((prev) => ({ ...prev, username: event.target.value }));
                    setUserError("");
                  }}
                  placeholder={t(language, "username")}
                  className="mt-4 mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange-400/50"
                />
                <input
                  value={userCreds.password}
                  onChange={(event) => {
                    setUserCreds((prev) => ({ ...prev, password: event.target.value }));
                    setUserError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && enterUserPortal()}
                  type="password"
                  placeholder={t(language, "password")}
                  className="mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-orange-400/50"
                />
                {userError ? <p className="text-xs text-red-400">{userError}</p> : null}
                <button
                  onClick={enterUserPortal}
                  disabled={userLoading}
                  className="mt-auto rounded-2xl border border-cyan-300/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20"
                >
                  {userLoading ? t(language, "boarding") : t(language, "enter")}
                </button>
                <p className="mt-2 text-center text-[10px] text-white/25">user / pass123</p>
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div key={activePortal} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-[#020817] text-white">
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#020817] text-sm uppercase tracking-[0.3em] text-white/50">
                Loading portal
              </div>
            }
          >
            {activePortal === "admin" ? (
              <AdminPortal
                userName={userName}
                dashboard={dashboard}
                crowdAlerts={crowdAlerts}
                busRoutes={busRoutes}
                busRouteForm={busRouteForm}
                setBusRouteForm={setBusRouteForm}
                onAddBusRoute={onAddBusRoute}
                onUpdateBusRoute={onUpdateBusRoute}
                onDeleteBusRoute={onDeleteBusRoute}
                onToggleBusRouteStatus={onToggleBusRouteStatus}
                onLogout={onReturnToLogin}
                onReturnToLogin={onReturnToLogin}
                soundEffects={soundEffects}
                setSoundEffects={setSoundEffects}
                autoRefreshKPIs={autoRefreshKPIs}
                setAutoRefreshKPIs={setAutoRefreshKPIs}
                compactSidebar={compactSidebar}
                setCompactSidebar={setCompactSidebar}
                editingRouteId={editingRouteId}
                setEditingRouteId={setEditingRouteId}
                language={language}
                setLanguage={setLanguage}
              />
            ) : (
              <UserPortal
                userName={userName}
                onLogout={onReturnToLogin}
                onReturnToLogin={onReturnToLogin}
                soundEffects={soundEffects}
                setSoundEffects={setSoundEffects}
                autoRefreshKPIs={autoRefreshKPIs}
                setAutoRefreshKPIs={setAutoRefreshKPIs}
                compactSidebar={compactSidebar}
                setCompactSidebar={setCompactSidebar}
                language={language}
                setLanguage={setLanguage}
              />
            )}
          </Suspense>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
