import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LanguageToggle, cityName, localizeTrackingText, t } from "../i18n";
import {
  AmChartMap,
  DashboardShell,
  SettingsModal,
  buildLocalTrackingResult,
  districtOptions,
  formatJourneyDate,
  KarnatakaDelaySimulation,
  SelectInput,
  TextInput,
  cn,
} from "../portalShared";

export default function UserPortal({
  userName,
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
  const generatePnr = () => {
    const timePart = Date.now().toString().slice(-6);
    const randomPart = Math.floor(100 + Math.random() * 900);
    return `RP${timePart}${randomPart}`;
  };

  const [booking, setBooking] = useState({
    from: "Bengaluru",
    to: "Hubballi",
    trainNo: "R1-204",
    journeyDate: formatJourneyDate(),
  });
  const [ticket, setTicket] = useState(null);
  const [trackingQuery, setTrackingQuery] = useState("RP782451");
  const [showDelayStatus, setShowDelayStatus] = useState(false);
  const [mapStage, setMapStage] = useState("globe");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackingStep, setTrackingStep] = useState(0);
  const [aiPanelReady, setAiPanelReady] = useState(false);
  const [aiTypingIndex, setAiTypingIndex] = useState(0);
  const [activeNav, setActiveNav] = useState("Overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const journeyStations = trackingResult?.route_stations?.map((station) => station.name) || [booking.from, booking.to];

  const trackingSteps = [
    t(language, "stepValidate"),
    t(language, "stepRoute"),
    t(language, "stepDelay"),
    t(language, "stepSimulation"),
    t(language, "stepAi"),
  ];
  const navLabels = {
    Overview: t(language, "navOverview"),
    "Network Map": t(language, "navNetworkMap"),
    "Bus Routes": t(language, "navBusRoutes"),
    Alerts: t(language, "navAlerts"),
    Settings: t(language, "navSettings"),
  };

  const bookTicket = () => {
    const nextPnr = generatePnr();
    const nextSeat = 10 + Math.floor(Math.random() * 60);
    const nextCoach = `S${1 + Math.floor(Math.random() * 8)}`;
    const nextPlatform = `${1 + Math.floor(Math.random() * 8)}`;
    setTicket({
      ...booking,
      pnr: nextPnr,
      coach: nextCoach,
      seat: String(nextSeat),
      platform: nextPlatform,
    });
    setTrackingQuery(nextPnr);
    setShowDelayStatus(false);
    setTrackingStep(0);
    setAiPanelReady(false);
    setAiTypingIndex(0);
  };

  useEffect(() => {
    if (!showDelayStatus || !trackingResult || !aiPanelReady) {
      return undefined;
    }

    const lines = trackingResult?.explanation?.why_delay || [];
    if (aiTypingIndex >= lines.length) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setAiTypingIndex((current) => current + 1);
    }, 280);

    return () => window.clearTimeout(timer);
  }, [aiPanelReady, aiTypingIndex, showDelayStatus, trackingResult]);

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

  const enterTrackingView = async () => {
    setIsTransitioning(true);
    setTrackingStep(1);
    setAiPanelReady(false);
    setAiTypingIndex(0);
    setTrackingResult(buildLocalTrackingResult(trackingQuery, ticket, booking));
    window.setTimeout(() => setTrackingStep(2), 250);
    window.setTimeout(() => setTrackingStep(3), 650);
    window.setTimeout(() => {
      setMapStage("india");
      setTrackingStep(4);
      setShowDelayStatus(true);
    }, 800);
    window.setTimeout(() => {
      setTrackingStep(5);
    }, 1700);
    window.setTimeout(() => {
      setAiPanelReady(true);
      setIsTransitioning(false);
    }, 2250);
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
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-white/70">{t(language, "passenger")}</span>
            <span className="text-sm text-white/65">{userName}</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageToggle language={language} setLanguage={setLanguage} />
            <button className="rounded-md border border-white/10 px-4 py-2 text-sm text-white/85 transition hover:bg-white/10" onClick={onLogout}>
              {t(language, "logout")}
            </button>
          </div>
        </header>

        {(isTransitioning || showDelayStatus) && (
          <div className="rail-stepper-wrap overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: "none" }}>
            {trackingSteps.map((step, index) => {
              const stage = index + 1;
              const isDone = trackingStep > stage || (showDelayStatus && aiPanelReady && stage <= 5);
              const isActive = trackingStep === stage && isTransitioning;
              return (
                <div
                  key={step}
                  className={cn(
                    "flex-shrink-0 whitespace-nowrap rounded-2xl border px-3 py-2 text-xs",
                    isDone
                      ? "border-emerald-300/40 bg-emerald-400/10 text-emerald-100"
                      : isActive
                      ? "border-orange-300/50 bg-orange-500/10 text-orange-100"
                      : "border-white/10 bg-white/[0.03] text-white/60",
                  )}
                >
                  <div className="rail-stepper-dot" />
                  <span>{step}</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid flex-1 grid-cols-1 gap-4 overflow-auto px-4 pb-4 lg:grid-cols-12">
          <div id="section-map" className="lg:col-span-8">
            <div className={cn("h-[calc(100vh-56px)] overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.04] p-0", isTransitioning && "map-stage-frame--zooming")}>
              <div className="px-3 pt-3">
              <p className="text-sm uppercase tracking-widest text-white/40">{t(language, "simulationCanvas")}</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{showDelayStatus ? t(language, "karnatakaDelaySimulation") : t(language, "liveNetworkMap")}</h2>
              </div>
              <div className="relative mt-3 h-[calc(100%-76px)] overflow-hidden rounded-2xl border border-white/10 bg-[#020817]">
                <AnimatePresence mode="wait">
                  {showDelayStatus ? (
                    <motion.div
                      key="simulation"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35 }}
                      className="h-full overflow-auto p-0"
                    >
                      <div className="w-full [&_.simulation-route-board>.grid]:grid-cols-1 [&_.simulation-corridor-stage]:hidden">
                        <KarnatakaDelaySimulation trackingResult={trackingResult} language={language} />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="map"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35 }}
                      className="h-full"
                    >
                      <AmChartMap stage={mapStage} activeStop={trackingResult?.tracking?.stopped_at} />
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className={cn("pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl transition duration-700", isTransitioning ? "opacity-100" : "opacity-0")}>
                  <div className="map-transition-overlay">
                    <div className="map-transition-ring" />
                    <p className="mt-4 text-xs uppercase tracking-[0.4em] text-white/55">{t(language, "trackingTrain")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div id="section-bus" className="space-y-4 lg:col-span-4 lg:sticky lg:top-0 lg:max-h-[calc(100vh-56px)] lg:overflow-y-auto">
            <section className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              {ticket && showDelayStatus ? (
                <div className="mb-3 rounded-2xl border border-white/10 bg-[#020817] p-3">
                  <div className="mb-2 h-[2px] w-full bg-white/10">
                    <div className="h-[2px] bg-emerald-400/70" />
                  </div>
                  <div className="flex items-start justify-between gap-2 overflow-x-auto">
                    {journeyStations.map((station, idx) => {
                      const currentIndex = Math.max(0, journeyStations.indexOf(trackingResult?.tracking?.stopped_at || "Tumakuru"));
                      const isPast = idx < currentIndex;
                      const isCurrent = idx === currentIndex;
                      return (
                        <div key={station} className="flex min-w-[72px] flex-col items-center">
                          <div
                            className={cn(
                              "h-3 w-3 rounded-full",
                              isCurrent
                                ? "animate-pulse bg-orange-500"
                                : isPast
                                ? "bg-emerald-400"
                                : "bg-white/20",
                            )}
                          />
                          <p className="mt-1 text-[10px] text-white/50">{cityName(station, language)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
              <p className="text-[10px] uppercase tracking-[0.3em] text-white/40">{t(language, "bookingTicket")}</p>
              <h2 className="mt-1 text-base font-semibold text-white">{t(language, "controlPanel")}</h2>
              <div className="mt-3 space-y-3">
                <SelectInput label={t(language, "from")} value={booking.from} onChange={(value) => setBooking((prev) => ({ ...prev, from: value }))} options={districtOptions} getOptionLabel={(option) => cityName(option, language)} />
                <SelectInput label={t(language, "to")} value={booking.to} onChange={(value) => setBooking((prev) => ({ ...prev, to: value }))} options={districtOptions.filter((item) => item !== booking.from)} getOptionLabel={(option) => cityName(option, language)} />
                <TextInput label={t(language, "trainNumber")} value={booking.trainNo} onChange={(value) => setBooking((prev) => ({ ...prev, trainNo: value }))} placeholder={t(language, "enterTrainNumber")} />
                <TextInput label={t(language, "journeyDate")} type="date" value={booking.journeyDate} onChange={(value) => setBooking((prev) => ({ ...prev, journeyDate: value }))} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="bg-gradient-to-r from-orange-500 to-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 rounded-2xl transition hover:brightness-110" onClick={bookTicket}>
                  {t(language, "bookTicket")}
                </button>
                <button className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-white/85 transition hover:bg-white/10" onClick={onLogout}>
                  {t(language, "logout")}
                </button>
              </div>
              {ticket ? (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#020817] p-3 text-sm text-white/65">
                  <div>PNR: <span className="font-semibold text-white">{ticket.pnr}</span></div>
                  <div>{t(language, "route")}: <span className="font-semibold text-white">{cityName(ticket.from, language)} {language === "kn" ? "ದಿಂದ" : "to"} {cityName(ticket.to, language)}</span></div>
                  <div>{t(language, "train")}: <span className="font-semibold text-white">{ticket.trainNo}</span></div>
                  <div>{t(language, "coachSeat")}: <span className="font-semibold text-white">{ticket.coach} / {ticket.seat}</span></div>
                  <div>{t(language, "platform")}: <span className="font-semibold text-white">{ticket.platform}</span></div>
                </div>
              ) : null}
              <div className="mt-4 space-y-3">
                <TextInput label={t(language, "enterPnr")} value={trackingQuery} onChange={setTrackingQuery} placeholder={t(language, "pnrPlaceholder")} />
                <button className="w-full rounded-2xl border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-400/20 disabled:opacity-60" onClick={enterTrackingView} disabled={!ticket}>
                  {t(language, "trackTrainStatus")}
                </button>
              </div>
            </section>

            <section id="section-alerts" className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-sm uppercase tracking-widest text-white/40">{t(language, "aiExplanation")}</p>
              <h2 className="mt-2 text-xl font-semibold text-white">{t(language, "delayAssistant")}</h2>
              <div className="mt-3 space-y-2">
                {(trackingResult?.explanation?.why_delay || []).slice(0, aiTypingIndex).map((line) => (
                  <motion.div
                    key={line}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="self-start max-w-[90%] rounded-2xl border border-white/10 border-l-2 border-l-orange-400 bg-[#020817] px-3 py-2 pl-3 text-sm text-white/80"
                  >
                    {localizeTrackingText(line, language)}
                  </motion.div>
                ))}
                {!aiPanelReady ? (
                  <div className="rounded-2xl border border-white/10 bg-[#020817] px-3 py-2">
                    <div className="space-y-2">
                      <div className="h-3 w-4/5 animate-pulse rounded-full bg-white/10" />
                      <div className="h-3 w-3/5 animate-pulse rounded-full bg-white/10" />
                      <div className="h-3 w-2/3 animate-pulse rounded-full bg-white/10" />
                    </div>
                  </div>
                ) : null}
                {aiPanelReady ? (
                  <div className="self-start max-w-[90%] rounded-2xl border border-orange-300/25 border-l-2 border-l-orange-400 bg-orange-500/10 px-3 py-2 pl-3 text-sm text-orange-100">
                    {language === "kn"
                      ? `ನಿಮ್ಮ ಗಮ್ಯಸ್ಥಾನ ${cityName(trackingResult?.tracking?.stopped_at || "Tumakuru", language)} ನಂತರ ಇದ್ದರೆ, ಕ್ಲಿಯರೆನ್ಸ್ ಬರುವವರೆಗೆ ಕಾಯಿರಿ ಅಥವಾ ವಿಳಂಬ ಹೆಚ್ಚಾದರೆ ಪರ್ಯಾಯ ಸೇವೆಯನ್ನು ಬಳಸಿ.`
                      : trackingResult?.recommendation?.primary}
                  </div>
                ) : null}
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
