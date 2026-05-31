export const LANGUAGES = {
  en: "English",
  kn: "ಕನ್ನಡ",
};

const districtKn = {
  Bengaluru: "ಬೆಂಗಳೂರು",
  Mysuru: "ಮೈಸೂರು",
  Tumakuru: "ತುಮಕೂರು",
  Kolar: "ಕೋಲಾರ",
  Chikkaballapur: "ಚಿಕ್ಕಬಳ್ಳಾಪುರ",
  Hassan: "ಹಾಸನ",
  Mandya: "ಮಂಡ್ಯ",
  Davanagere: "ದಾವಣಗೆರೆ",
  Chitradurga: "ಚಿತ್ರದುರ್ಗ",
  Shivamogga: "ಶಿವಮೊಗ್ಗ",
  Hubballi: "ಹುಬ್ಬಳ್ಳಿ",
  Belagavi: "ಬೆಳಗಾವಿ",
  Ballari: "ಬಳ್ಳಾರಿ",
  Kalaburagi: "ಕಲಬುರಗಿ",
  Mangaluru: "ಮಂಗಳೂರು",
};

const translations = {
  en: {
    skipIntro: "Skip intro",
    heroTitle: "RailPulse Intelligence",
    heroSubtitle: "AI-powered railway delay tracking, propagation simulation, and multi-modal decision support for Karnataka corridors.",
    trainDeparting: "Train departing...",
    enterExperience: "Enter command experience",
    honkActive: "Honk active",
    introFirst: "Intro first, login next",
    choosePortal: "Choose your portal and sign in",
    language: "Language",
    adminTitle: "Admin - Railway Authority",
    adminDesc: "Control network status, operations, and bus fallback routing.",
    passengerTitle: "Passenger - Book and Track",
    passengerDesc: "Book tickets, track trains, and get AI delay recommendations.",
    username: "Username",
    password: "Password",
    invalidCredentials: "Invalid credentials",
    boarding: "Boarding...",
    enter: "Enter ->",
    passenger: "Passenger",
    logout: "Logout",
    simulationCanvas: "Simulation Canvas",
    karnatakaDelaySimulation: "Karnataka Delay Simulation",
    liveNetworkMap: "Live Network Map",
    trackingTrain: "Tracking Train",
    bookingTicket: "Booking + Ticket",
    controlPanel: "Always-visible Control Panel",
    from: "From",
    to: "To",
    trainNumber: "Train Number",
    journeyDate: "Journey Date",
    enterTrainNumber: "Enter train number",
    bookTicket: "Book Ticket",
    route: "Route",
    train: "Train",
    coachSeat: "Coach/Seat",
    platform: "Platform",
    enterPnr: "Enter PNR / Train Number",
    pnrPlaceholder: "RP782451 or R1-204",
    trackTrainStatus: "Track Train Status",
    aiExplanation: "AI Explanation",
    delayAssistant: "Delay Assistant",
    navOverview: "Overview",
    navNetworkMap: "Network Map",
    navBusRoutes: "Bus Routes",
    navAlerts: "Alerts",
    navSettings: "Settings",
    stepValidate: "Validating PNR and train number",
    stepRoute: "Fetching route and live location",
    stepDelay: "Detecting corridor delay",
    stepSimulation: "Running Karnataka propagation simulation",
    stepAi: "Preparing AI explanation and recommendation",
    settingsTitle: "Dashboard Settings",
    soundEffects: "Sound Effects",
    autoRefresh: "Auto-refresh KPIs",
    compactSidebar: "Compact Sidebar",
    simulationTimeline: "Simulation Timeline",
    haltedCorridor: "Delay propagation from the halted Karnataka corridor",
    liveSimulation: "Live Simulation",
    checkpoint: "Propagation checkpoint",
    alternateTrain: "Alternate Train",
    nextTrain: "Next train: Tumakuru Express",
    expectedDelay: "Expected delay: 10 min",
    railFallback: "Rail fallback active",
    multimodalSuggestion: "Multi-Modal Suggestion",
    takeBus: "Take bus to Tumakuru",
    eta30: "ETA: 30 min",
    busBridge: "Bus bridge available",
    routeView: "Karnataka Route View",
    routeViewDesc: "Passenger-facing corridor view with a cleaner halted-train layout and clearer forward impact.",
    liveRouteStatus: "Live Route Status",
    northbound: "Northbound to Hubballi",
    southCorridor: "South corridor from Bengaluru",
    trainHeldHere: "Train held here",
    currentHold: "Current hold",
    forwardImpact: "Forward impact",
    liveTrackStatus: "Live track status",
    delayMovingForward: "Delay moving forward",
    passengerSummary: "Passenger summary",
    trainHaltedAt: "Train halted at {station}",
    haltedMessage: "The train has covered {distance} km from Bengaluru and is being held due to {reason}.",
    clearanceEta: "Clearance ETA {time}",
    currentDelay: "Current delay",
    reason: "Reason",
    decision: "Decision",
    alternativesActive: "Bus/train alternatives active",
    stationary: "Train is currently stationary at this point.",
    delayContinue: "Delay impact is expected to continue on this section.",
    min: "min",
    km: "km",
  },
  kn: {
    skipIntro: "ಪ್ರಾರಂಭವನ್ನು ಬಿಡಿ",
    heroTitle: "ರೈಲ್‌ಪಲ್ಸ್ ಇಂಟೆಲಿಜೆನ್ಸ್",
    heroSubtitle: "ಕರ್ನಾಟಕ ರೈಲು ಮಾರ್ಗಗಳಿಗೆ AI ಆಧಾರಿತ ವಿಳಂಬ ಟ್ರ್ಯಾಕಿಂಗ್, ಪ್ರಸರಣ ಅನುಕರಣ ಮತ್ತು ಬಹು-ಮಾಧ್ಯಮ ನಿರ್ಧಾರ ಸಹಾಯ.",
    trainDeparting: "ರೈಲು ಹೊರಡುತ್ತಿದೆ...",
    enterExperience: "ಕಮಾಂಡ್ ಅನುಭವಕ್ಕೆ ಪ್ರವೇಶಿಸಿ",
    honkActive: "ಹಾರ್ನ್ ಸಕ್ರಿಯವಾಗಿದೆ",
    introFirst: "ಮೊದಲು ಪರಿಚಯ, ನಂತರ ಲಾಗಿನ್",
    choosePortal: "ನಿಮ್ಮ ಪೋರ್ಟಲ್ ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ಲಾಗಿನ್ ಮಾಡಿ",
    language: "ಭಾಷೆ",
    adminTitle: "ಅಡ್ಮಿನ್ - ರೈಲ್ವೆ ಅಧಿಕಾರಿಗಳು",
    adminDesc: "ನೆಟ್‌ವರ್ಕ್ ಸ್ಥಿತಿ, ಕಾರ್ಯಾಚರಣೆ ಮತ್ತು ಬಸ್ ಪರ್ಯಾಯ ಮಾರ್ಗಗಳನ್ನು ನಿಯಂತ್ರಿಸಿ.",
    passengerTitle: "ಪ್ರಯಾಣಿಕ - ಟಿಕೆಟ್ ಬುಕ್ ಮತ್ತು ಟ್ರ್ಯಾಕ್",
    passengerDesc: "ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡಿ, ರೈಲು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ ಮತ್ತು AI ವಿಳಂಬ ಸಲಹೆಗಳನ್ನು ಪಡೆಯಿರಿ.",
    username: "ಬಳಕೆದಾರ ಹೆಸರು",
    password: "ಗುಪ್ತಪದ",
    invalidCredentials: "ಲಾಗಿನ್ ವಿವರಗಳು ತಪ್ಪಾಗಿದೆ",
    boarding: "ಪ್ರವೇಶಿಸಲಾಗುತ್ತಿದೆ...",
    enter: "ಪ್ರವೇಶಿಸಿ ->",
    passenger: "ಪ್ರಯಾಣಿಕ",
    logout: "ಲಾಗೌಟ್",
    simulationCanvas: "ಅನುಕರಣ ಪರದೆ",
    karnatakaDelaySimulation: "ಕರ್ನಾಟಕ ವಿಳಂಬ ಅನುಕರಣ",
    liveNetworkMap: "ಲೈವ್ ನೆಟ್‌ವರ್ಕ್ ನಕ್ಷೆ",
    trackingTrain: "ರೈಲು ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ",
    bookingTicket: "ಬುಕಿಂಗ್ + ಟಿಕೆಟ್",
    controlPanel: "ಸದಾ ಕಾಣುವ ನಿಯಂತ್ರಣ ಫಲಕ",
    from: "ಇಂದ",
    to: "ಗೆ",
    trainNumber: "ರೈಲು ಸಂಖ್ಯೆ",
    journeyDate: "ಪ್ರಯಾಣ ದಿನಾಂಕ",
    enterTrainNumber: "ರೈಲು ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
    bookTicket: "ಟಿಕೆಟ್ ಬುಕ್ ಮಾಡಿ",
    route: "ಮಾರ್ಗ",
    train: "ರೈಲು",
    coachSeat: "ಕೋಚ್/ಸೀಟ್",
    platform: "ಪ್ಲಾಟ್‌ಫಾರ್ಮ್",
    enterPnr: "PNR / ರೈಲು ಸಂಖ್ಯೆ ನಮೂದಿಸಿ",
    pnrPlaceholder: "RP782451 ಅಥವಾ R1-204",
    trackTrainStatus: "ರೈಲು ಸ್ಥಿತಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ",
    aiExplanation: "AI ವಿವರಣೆ",
    delayAssistant: "ವಿಳಂಬ ಸಹಾಯಕ",
    navOverview: "ಒವರ್‌ವ್ಯೂ",
    navNetworkMap: "ನೆಟ್‌ವರ್ಕ್ ನಕ್ಷೆ",
    navBusRoutes: "ಬಸ್ ಮಾರ್ಗಗಳು",
    navAlerts: "ಎಚ್ಚರಿಕೆಗಳು",
    navSettings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
    stepValidate: "PNR ಮತ್ತು ರೈಲು ಸಂಖ್ಯೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ",
    stepRoute: "ಮಾರ್ಗ ಮತ್ತು ಲೈವ್ ಸ್ಥಳ ಪಡೆಯಲಾಗುತ್ತಿದೆ",
    stepDelay: "ಮಾರ್ಗದ ವಿಳಂಬ ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ",
    stepSimulation: "ಕರ್ನಾಟಕ ಪ್ರಸರಣ ಅನುಕರಣ ನಡೆಯುತ್ತಿದೆ",
    stepAi: "AI ವಿವರಣೆ ಮತ್ತು ಶಿಫಾರಸು ಸಿದ್ಧವಾಗುತ್ತಿದೆ",
    settingsTitle: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಸೆಟ್ಟಿಂಗ್ಸ್",
    soundEffects: "ಧ್ವನಿ ಪರಿಣಾಮಗಳು",
    autoRefresh: "KPI ಸ್ವಯಂ ರಿಫ್ರೆಶ್",
    compactSidebar: "ಸಣ್ಣ ಸೈಡ್‌ಬಾರ್",
    simulationTimeline: "ಅನುಕರಣ ಕಾಲರೇಖೆ",
    haltedCorridor: "ನಿಂತಿರುವ ಕರ್ನಾಟಕ ಮಾರ್ಗದಿಂದ ವಿಳಂಬ ಪ್ರಸರಣ",
    liveSimulation: "ಲೈವ್ ಅನುಕರಣ",
    checkpoint: "ಪ್ರಸರಣ ಚೆಕ್‌ಪಾಯಿಂಟ್",
    alternateTrain: "ಪರ್ಯಾಯ ರೈಲು",
    nextTrain: "ಮುಂದಿನ ರೈಲು: ತುಮಕೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್",
    expectedDelay: "ನಿರೀಕ್ಷಿತ ವಿಳಂಬ: 10 ನಿಮಿಷ",
    railFallback: "ರೈಲು ಪರ್ಯಾಯ ಸಕ್ರಿಯ",
    multimodalSuggestion: "ಬಹು-ಮಾಧ್ಯಮ ಸಲಹೆ",
    takeBus: "ತುಮಕೂರಿಗೆ ಬಸ್ ತೆಗೆದುಕೊಳ್ಳಿ",
    eta30: "ETA: 30 ನಿಮಿಷ",
    busBridge: "ಬಸ್ ಬ್ರಿಡ್ಜ್ ಲಭ್ಯ",
    routeView: "ಕರ್ನಾಟಕ ಮಾರ್ಗ ದೃಶ್ಯ",
    routeViewDesc: "ಪ್ರಯಾಣಿಕರಿಗೆ ಸ್ಪಷ್ಟವಾದ ನಿಂತ ರೈಲು ವಿನ್ಯಾಸ ಮತ್ತು ಮುಂದಿನ ಪರಿಣಾಮದ ದೃಶ್ಯ.",
    liveRouteStatus: "ಲೈವ್ ಮಾರ್ಗ ಸ್ಥಿತಿ",
    northbound: "ಹುಬ್ಬಳ್ಳಿಯ ಕಡೆ ಉತ್ತರ ಮಾರ್ಗ",
    southCorridor: "ಬೆಂಗಳೂರಿನಿಂದ ದಕ್ಷಿಣ ಮಾರ್ಗ",
    trainHeldHere: "ರೈಲು ಇಲ್ಲಿ ನಿಂತಿದೆ",
    currentHold: "ಪ್ರಸ್ತುತ ನಿಲುಗಡೆ",
    forwardImpact: "ಮುಂದಿನ ಪರಿಣಾಮ",
    liveTrackStatus: "ಲೈವ್ ಟ್ರ್ಯಾಕ್ ಸ್ಥಿತಿ",
    delayMovingForward: "ವಿಳಂಬ ಮುಂದಕ್ಕೆ ಸಾಗುತ್ತಿದೆ",
    passengerSummary: "ಪ್ರಯಾಣಿಕ ಸಾರಾಂಶ",
    trainHaltedAt: "{station} ನಲ್ಲಿ ರೈಲು ನಿಂತಿದೆ",
    haltedMessage: "ರೈಲು ಬೆಂಗಳೂರಿನಿಂದ {distance} ಕಿ.ಮೀ. ಪ್ರಯಾಣಿಸಿದೆ ಮತ್ತು {reason} ಕಾರಣದಿಂದ ನಿಲ್ಲಿಸಲಾಗಿದೆ.",
    clearanceEta: "ಕ್ಲಿಯರೆನ್ಸ್ ETA {time}",
    currentDelay: "ಪ್ರಸ್ತುತ ವಿಳಂಬ",
    reason: "ಕಾರಣ",
    decision: "ನಿರ್ಧಾರ",
    alternativesActive: "ಬಸ್/ರೈಲು ಪರ್ಯಾಯಗಳು ಸಕ್ರಿಯ",
    stationary: "ರೈಲು ಈಗ ಈ ಸ್ಥಳದಲ್ಲಿ ನಿಂತಿದೆ.",
    delayContinue: "ಈ ವಿಭಾಗದಲ್ಲಿ ವಿಳಂಬದ ಪರಿಣಾಮ ಮುಂದುವರಿಯಬಹುದು.",
    min: "ನಿಮಿಷ",
    km: "ಕಿ.ಮೀ",
  },
};

export function t(language, key, values = {}) {
  const template = translations[language]?.[key] ?? translations.en[key] ?? key;
  return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), template);
}

export function cityName(name, language) {
  return language === "kn" ? districtKn[name] || name : name;
}

export function reasonText(reason = "track repair", language = "en") {
  if (language !== "kn") {
    return reason;
  }
  const reasonMap = {
    "track repair": "ಟ್ರ್ಯಾಕ್ ದುರಸ್ತಿ",
    "signal check": "ಸಿಗ್ನಲ್ ಪರಿಶೀಲನೆ",
    congestion: "ಮಾರ್ಗ ದಟ್ಟಣೆ",
    "late arrival": "ಹಿಂದಿನ ತಡ ಆಗಮನ",
  };
  return reasonMap[reason] || reason;
}

export function localizeTrackingText(text = "", language = "en") {
  if (language !== "kn") {
    return text;
  }
  if (text.includes("Track repair")) {
    return "ಸಕ್ರಿಯ ವಿಭಾಗದಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ದುರಸ್ತಿ ಕೆಲಸ ನಡೆಯುತ್ತಿರುವುದರಿಂದ ರೈಲು ಚಲನೆ ನಿಧಾನವಾಗಿದೆ.";
  }
  if (text.includes("Signal")) {
    return "ಸಿಗ್ನಲ್ ಕ್ಲಿಯರೆನ್ಸ್ ಪರಿಶೀಲನೆಯಿಂದ ಪ್ರಸ್ತುತ ನಿಲ್ದಾಣದಿಂದ ಹೊರಡುವುದು ವಿಳಂಬವಾಗಿದೆ.";
  }
  if (text.includes("congestion") || text.includes("Congestion")) {
    return "ಮಾರ್ಗದ ದಟ್ಟಣೆಯಿಂದ ನಿಲ್ದಾಣಗಳ ನಡುವೆ ಸಮಯ ಮರುಪಡೆಯುವ ಅವಕಾಶ ಕಡಿಮೆಯಾಗಿದೆ.";
  }
  if (text.includes("Previous corridor")) {
    return "ಹಿಂದಿನ ಮಾರ್ಗದ ವಿಳಂಬವು ಈ ವಿಭಾಗಕ್ಕೂ ಮುಂದುವರಿದಿದೆ.";
  }
  if (text.includes("Operating congestion")) {
    return "ಕಾರ್ಯಾಚರಣೆಯ ದಟ್ಟಣೆಯಿಂದ ನಿಲ್ದಾಣಗಳ ನಡುವಿನ ಮರುಪಡೆಯುವ ಸಮಯ ಕಡಿಮೆಯಾಗಿದೆ.";
  }
  return text;
}

export function LanguageToggle({ language, setLanguage }) {
  return (
    <div className="inline-flex rounded-full border border-white/10 bg-white/5 p-1">
      {Object.entries(LANGUAGES).map(([code, label]) => (
        <button
          key={code}
          onClick={() => setLanguage(code)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            language === code ? "bg-orange-400 text-slate-950" : "text-white/65 hover:bg-white/10 hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
