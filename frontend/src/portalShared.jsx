import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { cityName, reasonText, t } from "./i18n";

function formatClock(date) {
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatJourneyDate(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split("T")[0];
}

function buildTrackingTimes() {
  const actual = new Date();
  const scheduled = new Date(actual.getTime() - 20 * 60 * 1000);
  const expectedClearance = new Date(actual.getTime() + 25 * 60 * 1000);

  return {
    scheduled_time: formatClock(scheduled),
    actual_time: formatClock(actual),
    expected_clearance: formatClock(expectedClearance),
    journey_date: formatJourneyDate(actual),
  };
}

export const districtOptions = [
  "Bengaluru",
  "Mysuru",
  "Tumakuru",
  "Kolar",
  "Chikkaballapur",
  "Hassan",
  "Mandya",
  "Davanagere",
  "Chitradurga",
  "Shivamogga",
  "Hubballi",
  "Belagavi",
  "Ballari",
  "Kalaburagi",
  "Mangaluru",
];

const focusCities = [
  { name: "Bengaluru", coordinates: [77.5946, 12.9716], color: 0xf97316 },
  { name: "Tumakuru", coordinates: [77.101, 13.3409], color: 0xfacc15 },
  { name: "Chitradurga", coordinates: [76.398, 14.2306], color: 0xa78bfa },
  { name: "Davanagere", coordinates: [75.9238, 14.4663], color: 0x22c55e },
  { name: "Mysuru", coordinates: [76.6394, 12.2958], color: 0x14b8a6 },
  { name: "Hubballi", coordinates: [75.124, 15.3647], color: 0xef4444 },
  { name: "Mangaluru", coordinates: [74.856, 12.9141], color: 0x38bdf8 },
];

const ROUTE_LIBRARY = [
  {
    route_id: "R1",
    stations: [
      { name: "Bengaluru", distance: 0 },
      { name: "Tumakuru", distance: 70 },
      { name: "Chitradurga", distance: 200 },
      { name: "Davanagere", distance: 265 },
      { name: "Hubballi", distance: 410 },
      { name: "Belagavi", distance: 510 },
    ],
  },
  {
    route_id: "R2",
    stations: [
      { name: "Bengaluru", distance: 0 },
      { name: "Mandya", distance: 98 },
      { name: "Mysuru", distance: 143 },
    ],
  },
  {
    route_id: "R3",
    stations: [
      { name: "Bengaluru", distance: 0 },
      { name: "Hassan", distance: 187 },
      { name: "Mangaluru", distance: 352 },
    ],
  },
  {
    route_id: "R4",
    stations: [
      { name: "Kalaburagi", distance: 0 },
      { name: "Ballari", distance: 210 },
      { name: "Hubballi", distance: 380 },
    ],
  },
  {
    route_id: "R5",
    stations: [
      { name: "Davanagere", distance: 0 },
      { name: "Shivamogga", distance: 55 },
    ],
  },
];

const ROUTE_MATCHERS = {
  "BENGALURU-HUBBALLI": "R1",
  "HUBBALLI-BENGALURU": "R1",
  "BENGALURU-MYSURU": "R2",
  "MYSURU-BENGALURU": "R2",
  "BENGALURU-MANGALURU": "R3",
  "MANGALURU-BENGALURU": "R3",
  "KALABURAGI-HUBBALLI": "R4",
  "HUBBALLI-KALABURAGI": "R4",
  "DAVANAGERE-SHIVAMOGGA": "R5",
  "SHIVAMOGGA-DAVANAGERE": "R5",
};

const REASONS = [
  {
    key: "track repair",
    description: "Track repair work is underway near the active section, so the train has been held before proceeding safely.",
    explanation: "Track repair work is restricting movement on the active section.",
  },
  {
    key: "signal check",
    description: "Signal verification is in progress, so operations control has temporarily held the train.",
    explanation: "Signal clearance checks delayed departure from the current stop.",
  },
  {
    key: "congestion",
    description: "High corridor congestion reduced headway and forced a short operational hold.",
    explanation: "Corridor congestion has reduced recovery margin between stations.",
  },
  {
    key: "late arrival",
    description: "The train arrived late from the previous section and has not yet recovered schedule padding.",
    explanation: "Previous section delay has propagated forward into this corridor.",
  },
];

function scoreString(value = "") {
  return [...value].reduce((total, char, index) => total + char.charCodeAt(0) * (index + 1), 0);
}

function resolveRouteTemplate(normalized, ticket, booking) {
  const trainNumber = (ticket?.trainNo || booking?.trainNo || normalized || "R1").toUpperCase();
  const corridorKey = `${(booking?.from || "").toUpperCase()}-${(booking?.to || "").toUpperCase()}`;
  const routeId = ROUTE_MATCHERS[corridorKey] || (trainNumber.match(/^R\d/)?.[0] ? trainNumber.match(/^R\d/)?.[0] : "R1");
  return ROUTE_LIBRARY.find((route) => route.route_id === routeId) || ROUTE_LIBRARY[0];
}

function buildRouteStations(routeTemplate, activeIndex, baseDelay) {
  const topStart = 84;
  const topEnd = 14;
  const step = routeTemplate.stations.length > 1 ? (topStart - topEnd) / (routeTemplate.stations.length - 1) : 0;
  const colors = ["orange", "amber", "violet", "lime", "sky", "rose"];

  return routeTemplate.stations.map((station, index) => {
    let delay;
    if (index < activeIndex) {
      delay = Math.max(0, Number((baseDelay - (activeIndex - index) * 1.4).toFixed(1)));
    } else if (index === activeIndex) {
      delay = baseDelay;
    } else {
      delay = Math.max(4, Number((baseDelay - (index - activeIndex) * 2.5).toFixed(1)));
    }

    return {
      name: station.name,
      top: Number((topStart - step * index).toFixed(1)),
      delay,
      distance: station.distance,
      color: colors[index % colors.length],
      side: index % 2 === 0 ? "left" : "right",
      status: index < activeIndex ? "passed" : index === activeIndex ? "active" : "upcoming",
    };
  });
}

export function buildLocalTrackingResult(query, ticket, booking) {
  const normalized = (query || "").trim().toUpperCase();
  const liveTimes = buildTrackingTimes();
  const looksLikePnr = normalized.startsWith("RP");
  const looksLikeTrainNumber = normalized.startsWith("R") && !looksLikePnr;
  const routeTemplate = resolveRouteTemplate(normalized, ticket, booking);
  const seed = scoreString(`${normalized}-${ticket?.pnr || ""}-${ticket?.trainNo || booking?.trainNo || ""}-${booking?.from || ""}-${booking?.to || ""}`);
  const activeIndex =
    routeTemplate.stations.length <= 2
      ? Math.min(1, routeTemplate.stations.length - 1)
      : 1 + (seed % (routeTemplate.stations.length - 2));
  const baseDelay = 8 + (seed % 19);
  const routeStations = buildRouteStations(routeTemplate, activeIndex, baseDelay);
  const activeStop = routeStations[activeIndex];
  const previousStop = routeStations[Math.max(0, activeIndex - 1)];
  const reason = REASONS[seed % REASONS.length];
  const propagation = routeStations.slice(activeIndex).map((stop) => ({
    station: stop.name,
    propagated_delay: stop.delay,
    impact_level: stop.delay >= 15 ? "high" : stop.delay >= 9 ? "medium" : "low",
  }));
  return {
    tracking: {
      query: normalized || ticket?.pnr || booking.trainNo,
      train_number: looksLikeTrainNumber ? normalized : ticket?.trainNo || booking.trainNo,
      pnr: looksLikePnr ? normalized : ticket?.pnr || "RP782451",
      route_id: routeTemplate.route_id,
      current_station: activeStop.name,
      scheduled_time: liveTimes.scheduled_time,
      actual_time: liveTimes.actual_time,
      delay_minutes: activeStop.delay,
      current_status: `Train delayed by ${activeStop.delay} minutes`,
      tracking_summary: `Tracking system detected a halt near ${activeStop.name} and triggered propagation simulation on corridor ${routeTemplate.route_id}.`,
      delay_reason: reason.key,
      delay_description: reason.description,
      maintenance_zone: `${activeStop.name} outer section`,
      stopped_at: activeStop.name,
      stopped_between: `${previousStop.name} to ${activeStop.name} corridor`,
      expected_clearance: liveTimes.expected_clearance,
    },
    prediction: {
      predicted_delay: Number((activeStop.delay + 1.4).toFixed(1)),
      passenger_count: 160 + (seed % 90),
      crowd_level: activeStop.delay >= 15 ? "high" : activeStop.delay >= 9 ? "medium" : "low",
      resource_demand: activeStop.delay >= 15 ? "high" : "medium",
      confidence: Number((0.78 + ((seed % 12) / 100)).toFixed(2)),
      delay_range: [Number((Math.max(4, activeStop.delay - 3.8)).toFixed(1)), Number((activeStop.delay + 4.2).toFixed(1))],
    },
    propagation: {
      propagation,
    },
    decision: {
      alternate_train: { route_id: routeTemplate.route_id, message: `Take alternate train at ${liveTimes.expected_clearance} if delay rises further.` },
      bus_suggestions: [{ source: booking?.from || routeStations[0].name, target: activeStop.name, mode: "bus" }],
    },
    explanation: {
      why_delay: [
        reason.explanation,
        `Previous corridor delay was carried into the ${previousStop.name} to ${activeStop.name} segment.`,
        "Operating congestion reduced recovery time between stations.",
      ],
      ai_summary: `The system predicts that the hold at ${activeStop.name} will continue to affect forward movement until the active issue is cleared and recovery padding is rebuilt.`,
    },
    recommendation: {
      primary: `Wait for clearance if your destination is beyond ${activeStop.name} and the revised departure stays within the ETA window.`,
      alternate: `Shift to the next available ${activeStop.name} corridor service if the delay exceeds 30 minutes.`,
      multimodal: `Use the bus bridge toward ${activeStop.name} for shorter corridor trips if urgency is high.`,
    },
    route_stations: routeStations,
  };
}

export { formatJourneyDate, formatClock };

export function cn(...parts) {
  return parts.filter(Boolean).join(" ");
}

export function fadeUp(delay = 0) {
  return {
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
  };
}

export function Section({ title, subtitle, children, className = "" }) {
  return (
    <motion.section
      {...fadeUp(0.08)}
      className={cn("rounded-2xl border border-white/10 bg-white/[0.04] p-4 md:p-5", className)}
    >
      <div className="mb-4">
        <p className="text-sm uppercase tracking-widest text-white/40">{title}</p>
        <h2 className="mt-2 text-xl font-semibold text-white">{subtitle}</h2>
      </div>
      {children}
    </motion.section>
  );
}

export function StatStrip({ stats = [] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.04]">
      <div className="flex min-w-[840px] divide-x divide-white/10">
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-[140px] flex-1 flex-col items-center px-5 py-2">
            <p className="text-[10px] uppercase tracking-widest text-white/40">{stat.label}</p>
            <p className="mt-1 text-lg font-semibold text-white">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const navIcons = {
  Overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <rect x="3" y="3" width="8" height="8" rx="1.5" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" />
    </svg>
  ),
  "Network Map": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <circle cx="6" cy="8" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="16" cy="17" r="2" />
      <path d="M8 8h8M7 9l7 7M18 8v7" />
    </svg>
  ),
  "Bus Routes": (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <rect x="4" y="4" width="16" height="12" rx="2" />
      <path d="M7 16v2M17 16v2M4 10h16" />
      <circle cx="8" cy="19" r="1" />
      <circle cx="16" cy="19" r="1" />
    </svg>
  ),
  Alerts: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d="M12 3l9 16H3L12 3z" />
      <path d="M12 9v4M12 16h.01" />
    </svg>
  ),
  Settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      <path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1.04 1.56V22a2 2 0 01-4 0v-.09A1.7 1.7 0 009 20.35a1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.7 1.7 0 004.65 15 1.7 1.7 0 003 13.96H3a2 2 0 010-4h.09A1.7 1.7 0 004.65 9a1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 012.83-2.83l.06.06A1.7 1.7 0 009 4.65 1.7 1.7 0 0010.04 3H10a2 2 0 014 0v.09A1.7 1.7 0 0015 4.65a1.7 1.7 0 001.87-.34l.06-.06a2 2 0 012.83 2.83l-.06.06A1.7 1.7 0 0019.4 9a1.7 1.7 0 001.56 1.04H21a2 2 0 010 4h-.09A1.7 1.7 0 0019.4 15z" />
    </svg>
  ),
};

export function Sidebar({ items, active, onChange, onSettingsOpen, collapsed, onToggle, onBrandClick, brand = "RailPulse", itemLabels = {} }) {
  return (
    <aside className={cn("rail-sidebar", collapsed ? "rail-sidebar--collapsed" : "rail-sidebar--expanded")}>
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-3">
        {!collapsed ? (
          <button onClick={() => onBrandClick?.()} className="text-sm font-semibold tracking-wide text-white hover:text-orange-300">
            {brand}
          </button>
        ) : (
          <button onClick={() => onBrandClick?.()} className="text-sm font-semibold text-white hover:text-orange-300">
            RP
          </button>
        )}
        <button
          onClick={onToggle}
          className="rounded-md border border-white/10 bg-white/5 p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-4 w-4">
            <path d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"} />
          </svg>
        </button>
      </div>
      <nav className="space-y-1 p-2">
        {items.map((item) => {
          const isActive = item === active;
          return (
            <button
              key={item}
              onClick={() => (item === "Settings" ? onSettingsOpen?.() : onChange(item))}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border-l-[3px] py-2 pr-3 text-sm transition",
                isActive
                  ? "border-orange-400 bg-orange-500/20 pl-[9px] text-orange-300"
                  : "border-transparent pl-[9px] text-white/65 hover:bg-white/5 hover:text-white",
                collapsed && "justify-center border-l-0 px-0 pl-0 pr-0",
              )}
              title={itemLabels[item] || item}
            >
              <span>{navIcons[item]}</span>
              {!collapsed ? <span>{itemLabels[item] || item}</span> : null}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function DashboardShell({ sidebarProps, collapsed, children }) {
  return (
    <div className="rail-dashboard-shell">
      <Sidebar {...sidebarProps} collapsed={collapsed} />
      <div className={cn("rail-content-offset min-w-0 flex-1", collapsed ? "rail-content-offset--collapsed" : "rail-content-offset--expanded")}>
        {children}
      </div>
    </div>
  );
}

function ToggleRow({ label, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-white/80">{label}</span>
      <button
        onClick={onToggle}
        className={cn(
          "relative h-6 w-10 rounded-full transition",
          enabled ? "bg-orange-500" : "bg-white/20",
        )}
        aria-label={`Toggle ${label}`}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white transition",
            enabled ? "left-[18px]" : "left-0.5",
          )}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  soundEffects,
  setSoundEffects,
  autoRefreshKPIs,
  setAutoRefreshKPIs,
  compactSidebar,
  setCompactSidebar,
  language = "en",
}) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0a1628] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{t(language, "settingsTitle")}</h3>
          <button onClick={onClose} className="text-white/70 transition hover:text-white">
            x
          </button>
        </div>
        <div className="space-y-4">
          <ToggleRow label={t(language, "soundEffects")} enabled={soundEffects} onToggle={() => setSoundEffects((prev) => !prev)} />
          <ToggleRow label={t(language, "autoRefresh")} enabled={autoRefreshKPIs} onToggle={() => setAutoRefreshKPIs((prev) => !prev)} />
          <ToggleRow label={t(language, "compactSidebar")} enabled={compactSidebar} onToggle={() => setCompactSidebar((prev) => !prev)} />
        </div>
      </div>
    </div>
  );
}

export function TextInput({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-white/55">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-cyan-400/45 focus:bg-white/10"
      />
    </label>
  );
}

export function SelectInput({ label, value, onChange, options, getOptionLabel }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-white/55">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-[#020817] px-3 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400/45"
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-slate-950 text-white">
            {getOptionLabel ? getOptionLabel(option) : option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AmChartMap({ stage, activeStop }) {
  const chartId = useMemo(() => `chart-${Math.random().toString(36).slice(2, 10)}`, []);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    let rootRef;
    let retryTimer;
    let fallbackTimer;
    let rotationAnimation;
    let disposed = false;

    setShowFallback(false);
    fallbackTimer = window.setTimeout(() => {
      if (!rootRef && !disposed) {
        setShowFallback(true);
      }
    }, 2000);

    const tryInit = () => {
      if (disposed) {
        return;
      }

      const { am5, am5map, am5geodata_worldLow, am5geodata_indiaLow, am5themes_Animated } = window;
      if (!am5 || !am5map || !am5themes_Animated) {
        retryTimer = window.setTimeout(tryInit, 300);
        return;
      }

      const isIndiaStage = stage === "india";
      const root = am5.Root.new(chartId);
      rootRef = root;
      setShowFallback(false);
      root.setThemes([am5themes_Animated.new(root)]);

      const chart = root.container.children.push(
        am5map.MapChart.new(root, {
          panX: isIndiaStage ? "translateX" : "rotateX",
          panY: isIndiaStage ? "translateY" : "rotateY",
          projection: isIndiaStage ? am5map.geoMercator() : am5map.geoOrthographic(),
        }),
      );

      const polygonSeries = chart.series.push(
        am5map.MapPolygonSeries.new(root, {
          geoJSON: isIndiaStage ? am5geodata_indiaLow : am5geodata_worldLow,
        }),
      );

      polygonSeries.mapPolygons.template.setAll({
        tooltipText: "{name}",
        interactive: true,
        fill: am5.color(isIndiaStage ? 0x0f766e : 0x0f172a),
        stroke: am5.color(0x334155),
        strokeOpacity: isIndiaStage ? 0.85 : 0.35,
        strokeWidth: isIndiaStage ? 1.1 : 0.6,
      });

      polygonSeries.mapPolygons.template.states.create("hover", { fill: am5.color(0xf97316) });

      if (!isIndiaStage) {
        const backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
        backgroundSeries.mapPolygons.template.setAll({ fill: am5.color(0x94a3b8), fillOpacity: 0.08, strokeOpacity: 0 });
        backgroundSeries.data.push({ geometry: am5map.getGeoRectangle(90, 180, -90, -180) });

        const graticuleSeries = chart.series.push(am5map.GraticuleSeries.new(root, {}));
        graticuleSeries.mapLines.template.setAll({ stroke: am5.color(0xe2e8f0), strokeOpacity: 0.1 });

        rotationAnimation = chart.animate({ key: "rotationX", from: 0, to: 360, duration: 28000, loops: Infinity });
      } else {
        polygonSeries.events.on("datavalidated", () => {
          const karnataka = polygonSeries.getDataItemById("IN-KA");
          if (karnataka) {
            const polygon = karnataka.get("mapPolygon");
            if (polygon) {
              polygon.setAll({ fill: am5.color(0xf97316), stroke: am5.color(0xffedd5), strokeWidth: 2, tooltipText: "Karnataka" });
            }
          }
        });

        const citySeries = chart.series.push(am5map.MapPointSeries.new(root, {}));
        citySeries.bullets.push((rootNode, _series, dataItem) => {
          const context = dataItem.dataContext;
          const isActiveStop = context.name === activeStop;
          return am5.Bullet.new(rootNode, {
            sprite: am5.Container.new(rootNode, {
              children: [
                am5.Circle.new(rootNode, { radius: isActiveStop ? 18 : 10, fill: am5.color(context.color), fillOpacity: isActiveStop ? 0.35 : 0.22 }),
                am5.Circle.new(rootNode, {
                  radius: isActiveStop ? 7 : 4.5,
                  fill: am5.color(context.color),
                  stroke: am5.color(0xffffff),
                  strokeWidth: 2,
                  tooltipText: isActiveStop ? `${context.name} - train stopped here` : context.name,
                }),
              ],
            }),
          });
        });
        citySeries.data.setAll(focusCities.map((city) => ({ ...city, geometry: { type: "Point", coordinates: city.coordinates } })));
      }
    };

    tryInit();

    return () => {
      disposed = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(fallbackTimer);
      if (rotationAnimation) {
        rotationAnimation.stop();
      }
      if (rootRef) {
        rootRef.dispose();
      }
    };
  }, [activeStop, chartId, stage]);

  return (
    <div className="relative h-full w-full">
      <div id={chartId} className="amchart-shell" style={{ width: "100%", height: "100%" }} />
      {showFallback ? (
        <div className="absolute inset-0 flex h-full items-center justify-center">
          <p className="text-sm text-white/40">Loading map data...</p>
        </div>
      ) : null}
    </div>
  );
}

export function AdminSignalMetric({ label, value, meta, tone = "cool" }) {
  const tones = {
    cool: "from-sky-500/18 to-cyan-400/8 border-sky-300/12",
    warm: "from-orange-500/18 to-amber-400/8 border-orange-300/14",
    mint: "from-emerald-500/18 to-teal-400/8 border-emerald-300/14",
    rose: "from-rose-500/18 to-red-400/8 border-rose-300/14",
    steel: "from-slate-400/12 to-slate-200/4 border-white/8",
  };

  return (
    <motion.div whileHover={{ y: -4 }} className={cn("admin-signal-card bg-gradient-to-br", tones[tone])}>
      <p className="text-[11px] uppercase tracking-[0.28em] text-white/42">{label}</p>
      <div className="mt-4 flex items-end justify-between gap-4">
        <p className="text-3xl font-semibold text-white">{value}</p>
        <span className="rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/55">{meta}</span>
      </div>
    </motion.div>
  );
}

export function AdminPropagationRail({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <motion.div key={item.station} whileHover={{ x: 4 }} className="admin-propagation-item">
          <div className="admin-propagation-index">T+{index}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-4">
              <p className="text-base font-semibold text-white">{item.station}</p>
              <span className="text-lg font-semibold text-white">{item.delay} min</span>
            </div>
            <p className="mt-1 text-sm text-white/52">{item.note}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/6">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-orange-400 via-amber-300 to-sky-300"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, item.delay * 4)}%` }}
                transition={{ duration: 0.8, delay: index * 0.08 }}
              />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function AdminNetworkTheater() {
  const liveTimes = buildTrackingTimes();
  const segments = [
    { label: "Bengaluru to Tumakuru", tone: "critical", status: "20 min" },
    { label: "Tumakuru to Davanagere", tone: "warning", status: "15 min" },
    { label: "Davanagere to Hubballi", tone: "watch", status: "12 min" },
  ];
  const pulses = [
    { top: "57%", left: "46%", delay: 0 },
    { top: "43%", left: "53%", delay: 0.5 },
    { top: "30%", left: "60%", delay: 1 },
  ];

  return (
    <div className="admin-network-theater">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(249,115,22,0.16),transparent_22%)]" />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:32px_32px]" />
      <div className="relative z-10 flex h-full flex-col">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.36em] text-white/38">Live Network Theater</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">Delay propagation centered on the Karnataka corridor.</h3>
          </div>
          <div className="rounded-full border border-emerald-300/15 bg-emerald-400/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Rail + Bus Active
          </div>
        </div>

        <div className="relative mt-6 flex-1 overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/48">
          <div className="absolute inset-0">
            <AmChartMap stage="india" activeStop="Tumakuru" />
          </div>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_38%,rgba(2,6,23,0.54)_100%)]" />
          <div className="absolute inset-0 z-[1]">
            <div className="admin-route-beam" />
            <motion.div
              className="admin-train-runner"
              initial={{ offsetDistance: "0%" }}
              animate={{ offsetDistance: ["0%", "45%", "82%"] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: "linear", repeatDelay: 0.4 }}
            />
            {pulses.map((pulse) => (
              <motion.div
                key={`${pulse.top}-${pulse.left}`}
                className="admin-delay-pulse"
                style={{ top: pulse.top, left: pulse.left }}
                initial={{ scale: 0.7, opacity: 0.15 }}
                animate={{ scale: [0.7, 1.25, 1.55], opacity: [0.18, 0.48, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: pulse.delay, ease: "easeOut" }}
              />
            ))}
          </div>
          <div className="absolute left-5 top-5 z-10 space-y-3">
            {segments.map((segment) => (
              <div key={segment.label} className={cn("admin-segment-chip", `admin-segment-chip--${segment.tone}`)}>
                <span>{segment.label}</span>
                <strong>{segment.status}</strong>
              </div>
            ))}
          </div>
          <div className="absolute bottom-5 left-5 right-5 z-10 grid gap-3 md:grid-cols-3">
            <div className="admin-overlay-card">
              <p className="text-[11px] uppercase tracking-[0.24em] text-white/38">Current Halt</p>
              <p className="mt-2 text-xl font-semibold text-white">Tumakuru outer section</p>
              <p className="mt-2 text-sm text-white/60">Track repair hold | clearance expected {liveTimes.expected_clearance}</p>
            </div>
            <div className="admin-overlay-card">
              <p className="text-[11px] uppercase tracking-[0.24em] text-white/38">Decision Trigger</p>
              <p className="mt-2 text-xl font-semibold text-white">Bus bridge recommended</p>
              <p className="mt-2 text-sm text-white/60">Mysuru to Mangaluru fallback remains available.</p>
            </div>
            <div className="admin-overlay-card">
              <p className="text-[11px] uppercase tracking-[0.24em] text-white/38">System Pulse</p>
              <p className="mt-2 text-xl font-semibold text-white">AI confidence 85%</p>
              <p className="mt-2 text-sm text-white/60">SHAP highlights congestion and previous station delay.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminAIPanel({ confidence }) {
  const liveTimes = buildTrackingTimes();
  return (
    <div className="space-y-4">
      <div className="admin-ai-panel">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.3em] text-cyan-100/45">AI Rail Copilot</p>
            <h3 className="mt-3 text-2xl font-semibold text-white">Why delay?</h3>
          </div>
          <div className="admin-confidence-ring">
            <span>{confidence}%</span>
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <div className="admin-chat-bubble admin-chat-bubble--system">
            Delay caused by previous station slippage, corridor congestion, and active track repair near Tumakuru.
          </div>
          <div className="admin-chat-bubble admin-chat-bubble--user">What should operations do next?</div>
          <div className="admin-chat-bubble admin-chat-bubble--system">
            Release alternate routing, hold support staff on platforms 4 and 5, and keep bus diversion ready if delay exceeds 25 minutes.
          </div>
        </div>
      </div>

      <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/35">Decision Engine</p>
        <div className="mt-4 space-y-3">
          {[
            `Alternate train available at ${liveTimes.expected_clearance}`,
            "Bus route fallback active for southern corridor",
            "Platform advisory should be pushed to ticketed passengers",
          ].map((item) => (
            <motion.div key={item} whileHover={{ x: 4 }} className="rounded-2xl border border-white/8 bg-slate-950/50 px-4 py-3 text-sm text-white/78">
              {item}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function KarnatakaDelaySimulation({ trackingResult, language = "en" }) {
  const routeStops =
    trackingResult?.route_stations?.length
      ? trackingResult.route_stations
      : [
          { name: "Bengaluru", top: 84, delay: trackingResult?.tracking?.delay_minutes || 20, distance: 0, color: "orange", side: "left" },
          { name: "Tumakuru", top: 60, delay: trackingResult?.propagation?.propagation?.[0]?.propagated_delay || 20, distance: 70, color: "amber", side: "right" },
          { name: "Davanagere", top: 36, delay: trackingResult?.propagation?.propagation?.[2]?.propagated_delay || 15, distance: 265, color: "lime", side: "left" },
          { name: "Hubballi", top: 14, delay: trackingResult?.propagation?.propagation?.[3]?.propagated_delay || 12.5, distance: 410, color: "sky", side: "right" },
        ];

  const activeStop = trackingResult?.tracking?.stopped_at || "Tumakuru";
  const activeStopMeta = routeStops.find((stop) => stop.name === activeStop) || routeStops[1];
  const timeline = [
    { label: "T+0", station: "Bengaluru", delay: routeStops[0].delay, tone: "from-orange-500/20 to-orange-400/10 border-orange-300/20" },
    { label: "T+1", station: "Tumakuru", delay: routeStops[1].delay, tone: "from-amber-500/20 to-yellow-400/10 border-amber-300/20" },
    { label: "T+2", station: "Davanagere", delay: routeStops[2].delay, tone: "from-lime-500/20 to-emerald-400/10 border-lime-300/20" },
    { label: "T+3", station: "Hubballi", delay: routeStops[3].delay, tone: "from-sky-500/20 to-cyan-400/10 border-sky-300/20" },
  ];

  return (
    <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
      <div className="space-y-4">
        <div className="rounded-[24px] border border-white/10 bg-slate-950/70 p-5 shadow-[0_24px_60px_rgba(2,6,23,0.28)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-white/35">{t(language, "simulationTimeline")}</p>
              <p className="mt-2 text-sm text-white/55">{t(language, "haltedCorridor")}</p>
            </div>
            <div className="rounded-full border border-orange-400/20 bg-orange-500/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-orange-100/85">
              {t(language, "liveSimulation")}
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {timeline.map((item) => (
              <motion.div key={item.label} whileHover={{ x: 4 }} className={cn("rounded-2xl border bg-gradient-to-r p-4 transition", item.tone)}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="rounded-xl bg-slate-950/60 px-3 py-2 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">{item.label}</span>
                    <div>
                      <span className="text-sm font-medium text-white/90">{cityName(item.station, language)}</span>
                      <div className="text-xs text-white/50">{t(language, "checkpoint")}</div>
                    </div>
                  </div>
                  <span className="text-xl font-semibold text-white">{item.delay} {t(language, "min")}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <motion.div whileHover={{ y: -4 }} className="rounded-[24px] border border-sky-400/10 bg-gradient-to-br from-sky-500/10 to-cyan-400/5 p-5 shadow-[0_18px_45px_rgba(8,47,73,0.18)]">
            <p className="text-xs uppercase tracking-[0.32em] text-sky-100/55">{t(language, "alternateTrain")}</p>
            <p className="mt-3 text-lg font-semibold text-white">{t(language, "nextTrain")}</p>
            <p className="mt-2 text-sm text-white/70">{t(language, "expectedDelay")}</p>
            <div className="mt-4 inline-flex rounded-full bg-sky-400/15 px-3 py-1 text-xs text-sky-100">{t(language, "railFallback")}</div>
          </motion.div>
          <motion.div whileHover={{ y: -4 }} className="rounded-[24px] border border-emerald-400/10 bg-gradient-to-br from-emerald-500/10 to-teal-400/5 p-5 shadow-[0_18px_45px_rgba(6,78,59,0.18)]">
            <p className="text-xs uppercase tracking-[0.32em] text-emerald-100/55">{t(language, "multimodalSuggestion")}</p>
            <p className="mt-3 text-lg font-semibold text-white">{t(language, "takeBus")}</p>
            <p className="mt-2 text-sm text-white/70">{t(language, "eta30")}</p>
            <div className="mt-4 inline-flex rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-100">{t(language, "busBridge")}</div>
          </motion.div>
        </div>
      </div>

        <div className="rounded-[26px] border border-white/10 bg-slate-950/70 p-5 shadow-[0_24px_60px_rgba(2,6,23,0.32)]">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.35em] text-white/35">{t(language, "routeView")}</p>
              <p className="mt-2 text-sm text-white/55">{t(language, "routeViewDesc")}</p>
            </div>
            <div className="rounded-full border border-sky-300/15 bg-sky-400/10 px-4 py-2 text-xs uppercase tracking-[0.24em] text-sky-100/75">
              {t(language, "liveRouteStatus")}
            </div>
          </div>
          <div className="simulation-route-board relative overflow-hidden rounded-[24px] border border-white/10">
            <div className="simulation-route-board__grid" />
            <div className="grid gap-5 p-5 2xl:grid-cols-[1.18fr_0.82fr]">
              <div className="simulation-corridor-stage">
                <div className="simulation-route-canvas__glow simulation-route-canvas__glow--north" />
                <div className="simulation-route-canvas__glow simulation-route-canvas__glow--south" />
                <div className="simulation-corridor-label simulation-corridor-label--north">{t(language, "northbound")}</div>
                <div className="simulation-corridor-label simulation-corridor-label--south">{t(language, "southCorridor")}</div>
                <div className="simulation-corridor-rail simulation-corridor-rail--left" />
                <div className="simulation-corridor-rail simulation-corridor-rail--right" />
                <div className="simulation-corridor-sleeper simulation-corridor-sleeper--one" />
                <div className="simulation-corridor-sleeper simulation-corridor-sleeper--two" />
                <div className="simulation-corridor-sleeper simulation-corridor-sleeper--three" />
                <div className="simulation-corridor-flow" />
                <motion.div
                  className="simulation-train-marker"
                  initial={{ offsetDistance: "0%" }}
                  animate={{ offsetDistance: ["6%", "46%"] }}
                  transition={{ duration: 3.1, repeat: Infinity, ease: "easeInOut", repeatType: "mirror" }}
                />

                {routeStops.map((stop) => (
                  <div key={stop.name} className="simulation-corridor-stop" style={{ top: `${stop.top}%` }}>
                    {stop.name === activeStop ? (
                      <>
                        <div className="simulation-pulse-ring" />
                        <div className="simulation-pulse-ring simulation-pulse-ring--delay" />
                        <div className="simulation-stop-badge">{t(language, "trainHeldHere")}</div>
                      </>
                    ) : null}
                    <div className={cn("simulation-station-node", `simulation-station-node--${stop.color}`, stop.name === activeStop && "simulation-station-node--active")} />
                    <motion.div
                      whileHover={{ x: stop.side === "left" ? -4 : 4 }}
                      className={cn("simulation-corridor-card", `simulation-corridor-card--${stop.side}`, stop.name === activeStop && "simulation-corridor-card--active")}
                    >
                      <p className="text-[11px] uppercase tracking-[0.24em] text-white/40">{stop.name === activeStop ? t(language, "currentHold") : t(language, "forwardImpact")}</p>
                      <p className="mt-2 text-2xl font-semibold text-white">{cityName(stop.name, language)}</p>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="simulation-corridor-delay">{stop.delay} {t(language, "min")}</span>
                        <span className="text-sm text-white/55">{stop.distance} {t(language, "km")}</span>
                      </div>
                    </motion.div>
                  </div>
                ))}

                <div className="simulation-corridor-footer">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-white/42">{t(language, "liveTrackStatus")}</p>
                    <p className="mt-2 text-sm text-white/70">
                      {language === "kn"
                        ? `ನಿಯಂತ್ರಿತ ನಿಲುಗಡೆಯ ನಂತರ ${cityName(activeStopMeta.name, language)} ನಿಂದ ವಿಳಂಬ ಮುಂದಕ್ಕೆ ಸಾಗುತ್ತಿದೆ.`
                        : `Delay is propagating north from ${activeStopMeta.name} after a controlled halt.`}
                    </p>
                  </div>
                  <div className="simulation-route-status__badge">{t(language, "delayMovingForward")}</div>
                </div>
              </div>

              <div className="simulation-impact-stack">
                <div className="simulation-impact-stack__hero">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.28em] text-white/42">{t(language, "passengerSummary")}</p>
                    <h3 className="mt-2 text-2xl font-semibold text-white">{t(language, "trainHaltedAt", { station: cityName(activeStopMeta.name, language) })}</h3>
                    <p className="mt-2 text-sm leading-7 text-white/68">
                      {t(language, "haltedMessage", {
                        distance: activeStopMeta.distance,
                        reason: reasonText(trackingResult?.tracking?.delay_reason || "track repair", language),
                      })}
                    </p>
                  </div>
                  <div className="simulation-impact-stack__reason">
                    {t(language, "clearanceEta", { time: trackingResult?.tracking?.expected_clearance || buildTrackingTimes().expected_clearance })}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="simulation-stat-chip">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/42">{t(language, "currentDelay")}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{activeStopMeta.delay} {t(language, "min")}</p>
                  </div>
                  <div className="simulation-stat-chip">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/42">{t(language, "reason")}</p>
                    <p className="mt-2 text-lg font-semibold text-white">{reasonText(trackingResult?.tracking?.delay_reason || "track repair", language)}</p>
                  </div>
                  <div className="simulation-stat-chip">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-white/42">{t(language, "decision")}</p>
                    <p className="mt-2 text-lg font-semibold text-white">{t(language, "alternativesActive")}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {routeStops.map((stop) => (
                    <motion.div key={stop.name} whileHover={{ x: 4 }} className={cn("simulation-impact-card", stop.name === activeStop && "simulation-impact-card--active")}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <div className={cn("simulation-impact-dot", `simulation-impact-dot--${stop.color}`)} />
                            <p className="text-lg font-semibold text-white">{cityName(stop.name, language)}</p>
                          </div>
                          <p className="mt-2 text-sm text-white/62">
                            {stop.name === activeStop ? t(language, "stationary") : t(language, "delayContinue")}
                          </p>
                        </div>
                        <div className="simulation-impact-delay">{stop.delay} {t(language, "min")}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}
