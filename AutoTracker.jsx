import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_VEHICLES = [
  { id: "v1", name: "Toyota Corolla", plate: "Dubai A 12345", make: "Toyota", model: "Corolla", year: 2021, fuel: "Petrol", purchasePrice: 85000, purchaseDate: "2021-03-15", usefulLife: 8, depMethod: "straight_line", salvage: 8000, status: "Active", driver: "Ahmed Al-Rashid", trips: 94, distance: 2140, expenses: 9800, bookValue: 61250, nrv: 58000, insurance: { company: "AXA Gulf", policy: "AXA-2024-001", expiry: "2026-04-20", premium: 3200 } },
  { id: "v2", name: "Nissan Patrol", plate: "Dubai B 67890", make: "Nissan", model: "Patrol", year: 2020, fuel: "Petrol", purchasePrice: 220000, purchaseDate: "2020-07-01", usefulLife: 10, depMethod: "double_declining", salvage: 20000, status: "Active", driver: "Sara Mohammed", trips: 52, distance: 980, expenses: 6200, bookValue: 140800, nrv: 135000, insurance: { company: "RSA Insurance", policy: "RSA-2024-002", expiry: "2026-09-15", premium: 5800 } },
  { id: "v3", name: "BMW 5 Series", plate: "Dubai C 11223", make: "BMW", model: "5 Series", year: 2022, fuel: "Petrol", purchasePrice: 310000, purchaseDate: "2022-01-10", usefulLife: 7, depMethod: "straight_line", salvage: 30000, status: "Active", driver: "Omar Khalifa", trips: 40, distance: 300, expenses: 2240, bookValue: 210000, nrv: 205000, insurance: { company: "Oman Insurance", policy: "OI-2024-003", expiry: "2026-05-09", premium: 7200 } },
];

const MOCK_TRIPS = [
  { id: "t1", vehicleId: "v1", vehicle: "Toyota Corolla", date: "2026-03-29", start: "Dubai Marina", end: "DIFC Tower", distance: 18.4, duration: 32, type: "Business", expense: "AED 24" },
  { id: "t2", vehicleId: "v2", vehicle: "Nissan Patrol", date: "2026-03-29", start: "Jumeirah", end: "Dubai Mall", distance: 12.1, duration: 22, type: "Personal", expense: null },
  { id: "t3", vehicleId: "v1", vehicle: "Toyota Corolla", date: "2026-03-28", start: "Al Quoz", end: "Business Bay", distance: 9.3, duration: 18, type: "Business", expense: "AED 12" },
  { id: "t4", vehicleId: "v3", vehicle: "BMW 5 Series", date: "2026-03-28", start: "Palm Jumeirah", end: "Abu Dhabi", distance: 148.2, duration: 95, type: "Business", expense: "AED 180" },
  { id: "t5", vehicleId: "v2", vehicle: "Nissan Patrol", date: "2026-03-27", start: "Mirdif", end: "DXB Airport", distance: 22.7, duration: 38, type: "Business", expense: "AED 30" },
];

const MOCK_EXPENSES = [
  { id: "e1", vehicleId: "v1", vehicle: "Toyota Corolla", date: "2026-03-28", category: "Fuel", amount: 180, vendor: "ENOC Station" },
  { id: "e2", vehicleId: "v2", vehicle: "Nissan Patrol", date: "2026-03-27", category: "Maintenance", amount: 650, vendor: "Al-Futtaim Auto" },
  { id: "e3", vehicleId: "v3", vehicle: "BMW 5 Series", date: "2026-03-26", category: "Insurance", amount: 600, vendor: "Oman Insurance" },
  { id: "e4", vehicleId: "v1", vehicle: "Toyota Corolla", date: "2026-03-25", category: "Tolls", amount: 24, vendor: "Salik" },
  { id: "e5", vehicleId: "v2", vehicle: "Nissan Patrol", date: "2026-03-24", category: "Fuel", amount: 320, vendor: "ADNOC Station" },
];

const EXPENSE_BREAKDOWN = [
  { category: "Fuel", amount: 6200, color: "#3B82F6" },
  { category: "Maintenance", amount: 2800, color: "#60A5FA" },
  { category: "Insurance", amount: 3200, color: "#1D4ED8" },
  { category: "Tolls", amount: 900, color: "#93C5FD" },
  { category: "Fire Safety", amount: 1400, color: "#BFDBFE" },
  { category: "IT Infra", amount: 2100, color: "#DBEAFE" },
  { category: "Other", amount: 1640, color: "#EFF6FF" },
];

const ALERTS = [
  { id: "a1", type: "warning", icon: "⚠️", text: "Insurance expiring in 9 days — BMW 5 Series" },
  { id: "a2", type: "info", icon: "📈", text: "Fuel cost rose 14% this month vs last month" },
  { id: "a3", type: "alert", icon: "🔧", text: "Toyota Corolla has highest maintenance cost" },
  { id: "a4", type: "doc", icon: "📄", text: "Missing purchase contract for 2 vehicles" },
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    dashboard: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
    car: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M5 17H3a2 2 0 01-2-2V9a2 2 0 012-2h14a2 2 0 012 2v6a2 2 0 01-2 2h-2"/><path d="M7 17h10"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 9l2-4h10l2 4"/></svg>,
    map: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polygon points="3,6 9,3 15,6 21,3 21,18 15,21 9,18 3,21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>,
    wallet: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M21 12V7H5a2 2 0 010-4h14a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V7"/><circle cx="16" cy="14" r="1"/></svg>,
    chart: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
    settings: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    arrow_back: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="15,18 9,12 15,6"/></svg>,
    arrow_right: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="9,18 15,12 9,6"/></svg>,
    upload: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="16,16 12,12 8,16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>,
    bell: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    user: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    file: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>,
    shield: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    fuel: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M3 22V8l6-6h8l2 2v4h1l2 2v10"/><path d="M9 22V16h6v6"/><rect x="3" y="8" width="12" height="8" rx="1"/></svg>,
    trending_up: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="23,6 13.5,15.5 8.5,10.5 1,18"/><polyline points="17,6 23,6 23,12"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    scan: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M3 7V5a2 2 0 012-2h2"/><path d="M17 3h2a2 2 0 012 2v2"/><path d="M21 17v2a2 2 0 01-2 2h-2"/><path d="M7 21H5a2 2 0 01-2-2v-2"/><line x1="3" y1="12" x2="21" y2="12"/></svg>,
    sparkle: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><path d="M12 3l1.5 5h5l-4 3 1.5 5L12 13l-4 3 1.5-5-4-3h5z"/></svg>,
  };
  return icons[name] || null;
};

// ─── LOGO SVG ────────────────────────────────────────────────────────────────
const Logo = ({ size = 32 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
    <defs>
      <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#60A5FA"/>
        <stop offset="100%" stopColor="#1D4ED8"/>
      </linearGradient>
    </defs>
    <path d="M50 5 L90 20 L90 55 C90 75 70 90 50 98 C30 90 10 75 10 55 L10 20 Z" fill="url(#shieldGrad)"/>
    <path d="M50 22 C38 22 28 32 28 44 C28 50 30 54 34 58 L38 54 C35 52 33 48 33 44 C33 35 41 27 50 27 C59 27 67 35 67 44 C67 48 65 52 62 54 L66 58 C70 54 72 50 72 44 C72 32 62 22 50 22Z" fill="white" opacity="0.9"/>
    <rect x="47" y="44" width="6" height="18" rx="3" fill="white"/>
    <circle cx="50" cy="41" r="4" fill="white"/>
  </svg>
);

// ─── PIE CHART ────────────────────────────────────────────────────────────────
const PieChart = ({ data }) => {
  const total = data.reduce((s, d) => s + d.amount, 0);
  let angle = -90;
  const r = 70, cx = 90, cy = 90;
  const segments = data.map(d => {
    const sweep = (d.amount / total) * 360;
    const start = angle;
    angle += sweep;
    return { ...d, sweep, start, pct: ((d.amount / total) * 100).toFixed(1) };
  });

  const arc = (cx, cy, r, startAngle, sweepAngle) => {
    const s = (startAngle * Math.PI) / 180;
    const e = ((startAngle + sweepAngle) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s), y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e), y2 = cy + r * Math.sin(e);
    const largeArc = sweepAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <svg width={180} height={180} viewBox="0 0 180 180">
        {segments.map((s, i) => (
          <path key={i} d={arc(cx, cy, r, s.start, s.sweep - 1)} fill={s.color} opacity="0.9"/>
        ))}
        <circle cx={cx} cy={cy} r={38} fill="#0F172A"/>
        <text x={cx} y={cy - 5} textAnchor="middle" fill="white" fontSize="11" fontWeight="700">AED</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="white" fontSize="10">18,240</text>
      </svg>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
        {segments.map((s, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }}/>
            <span style={{ fontSize: 11, color: "#94A3B8", flex: 1 }}>{s.category}</span>
            <span style={{ fontSize: 11, color: "#E2E8F0", fontWeight: 600 }}>{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── DEPRECIATION BAR ────────────────────────────────────────────────────────
const DepBar = ({ label, value, max, color }) => (
  <div style={{ marginBottom: 8 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
      <span style={{ fontSize: 12, color: "#94A3B8" }}>{label}</span>
      <span style={{ fontSize: 12, color: "#E2E8F0", fontWeight: 600 }}>AED {value.toLocaleString()}</span>
    </div>
    <div style={{ height: 6, background: "#1E293B", borderRadius: 3 }}>
      <div style={{ height: 6, borderRadius: 3, background: color, width: `${(value / max) * 100}%`, transition: "width 0.8s ease" }}/>
    </div>
  </div>
);

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function AutoTracker() {
  const [screen, setScreen] = useState("splash");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [vehicleTab, setVehicleTab] = useState("overview");
  const [addStep, setAddStep] = useState(1);
  const [addVehicle, setAddVehicle] = useState({});
  const [uploadStates, setUploadStates] = useState({ purchase: null, insurance: null });
  const [extracting, setExtracting] = useState({ purchase: false, insurance: false });
  const [extracted, setExtracted] = useState({ purchase: false, insurance: false });
  const [tripType, setTripType] = useState("all");
  const [showAlert, setShowAlert] = useState(true);
  const [tracking, setTracking] = useState(false);
  const [trackingTime, setTrackingTime] = useState(0);
  const trackRef = useRef(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [authScreen, setAuthScreen] = useState("login");
  const [vehicles, setVehicles] = useState(MOCK_VEHICLES);
  const [filterVehicle, setFilterVehicle] = useState("all");

  // Splash → Login
  useEffect(() => {
    if (screen === "splash") {
      const t = setTimeout(() => setScreen("auth"), 2200);
      return () => clearTimeout(t);
    }
  }, [screen]);

  // Trip tracking timer
  useEffect(() => {
    if (tracking) {
      trackRef.current = setInterval(() => setTrackingTime(t => t + 1), 1000);
    } else {
      clearInterval(trackRef.current);
      setTrackingTime(0);
    }
    return () => clearInterval(trackRef.current);
  }, [tracking]);

  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // AI extraction simulation
  const simulateExtract = (type) => {
    setExtracting(e => ({ ...e, [type]: true }));
    setTimeout(() => {
      setExtracting(e => ({ ...e, [type]: false }));
      setExtracted(ex => ({ ...ex, [type]: true }));
      if (type === "purchase") {
        setAddVehicle(v => ({ ...v, purchaseDate: "2021-03-15", purchasePrice: "85,000", make: "Toyota", model: "Corolla", plate: "Dubai A 12345", fuel: "Petrol", usefulLife: "8" }));
      } else {
        setAddVehicle(v => ({ ...v, insurer: "AXA Gulf", policy: "AXA-2024-001", effectiveDate: "2025-04-20", expiryDate: "2026-04-20", premium: "3,200" }));
      }
    }, 2200);
  };

  const S = { // styles
    app: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#0A0F1E", color: "#F1F5F9", minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center" },
    phone: { width: 390, minHeight: 844, maxHeight: 900, background: "#0D1220", borderRadius: 44, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", boxShadow: "0 40px 100px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.06)" },
    screen: { flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" },
    scroll: { flex: 1, overflowY: "auto", overflowX: "hidden", padding: "0 0 100px 0" },
    nav: { position: "absolute", bottom: 0, left: 0, right: 0, background: "rgba(13,18,32,0.95)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", padding: "8px 0 20px 0", zIndex: 100 },
    navItem: (active) => ({ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, cursor: "pointer", opacity: active ? 1 : 0.4, transition: "all 0.2s" }),
    navLabel: (active) => ({ fontSize: 10, fontWeight: active ? 700 : 400, color: active ? "#3B82F6" : "#94A3B8", letterSpacing: "0.02em" }),
    card: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: 16 },
    kpiCard: { background: "linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(29,78,216,0.08) 100%)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 16, padding: 16, flex: 1 },
    btn: { background: "linear-gradient(135deg, #3B82F6, #1D4ED8)", color: "white", border: "none", borderRadius: 14, padding: "14px 20px", fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%", letterSpacing: "0.01em" },
    btnOutline: { background: "transparent", color: "#3B82F6", border: "1px solid rgba(59,130,246,0.4)", borderRadius: 14, padding: "14px 20px", fontSize: 15, fontWeight: 600, cursor: "pointer", width: "100%" },
    input: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, padding: "14px 16px", fontSize: 14, color: "#F1F5F9", width: "100%", outline: "none", boxSizing: "border-box" },
    inputAI: { background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 12, padding: "14px 16px", fontSize: 14, color: "#F1F5F9", width: "100%", outline: "none", boxSizing: "border-box" },
    label: { fontSize: 13, fontWeight: 600, color: "#94A3B8", marginBottom: 6, display: "block", letterSpacing: "0.02em" },
    sectionTitle: { fontSize: 18, fontWeight: 700, color: "#F1F5F9", marginBottom: 14, letterSpacing: "-0.01em" },
    badge: (color) => ({ background: color + "20", color: color, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: "0.03em" }),
    tag: { background: "rgba(59,130,246,0.15)", color: "#60A5FA", padding: "2px 8px", borderRadius: 6, fontSize: 10, fontWeight: 700 },
  };

  // ── SPLASH ────────────────────────────────────────────────────────────────
  if (screen === "splash") return (
    <div style={S.app}>
      <div style={{ ...S.phone, justifyContent: "center", alignItems: "center", background: "linear-gradient(160deg, #0D1220 0%, #0A1628 60%, #060D1A 100%)" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, animation: "fadeIn 0.8s ease" }}>
          <div style={{ animation: "pulse 2s ease infinite" }}>
            <Logo size={80}/>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: "-0.03em", background: "linear-gradient(135deg, #60A5FA, #3B82F6, #1D4ED8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AutoTracker</div>
            <div style={{ fontSize: 14, color: "#64748B", marginTop: 6, letterSpacing: "0.05em" }}>Vehicle Intelligence Platform</div>
          </div>
          <div style={{ width: 40, height: 3, background: "rgba(59,130,246,0.4)", borderRadius: 2, marginTop: 10, animation: "loadBar 2s ease forwards" }}/>
        </div>
        <style>{`
          @keyframes fadeIn { from { opacity: 0; transform: scale(0.9) } to { opacity: 1; transform: scale(1) } }
          @keyframes pulse { 0%,100% { transform: scale(1) } 50% { transform: scale(1.06) } }
          @keyframes loadBar { from { width: 40px } to { width: 200px } }
          @keyframes slideUp { from { opacity: 0; transform: translateY(20px) } to { opacity: 1; transform: translateY(0) } }
          @keyframes spin { to { transform: rotate(360deg) } }
          ::-webkit-scrollbar { width: 0 }
        `}</style>
      </div>
    </div>
  );

  // ── AUTH ──────────────────────────────────────────────────────────────────
  if (screen === "auth") return (
    <div style={S.app}>
      <div style={S.phone}>
        <div style={{ flex: 1, overflowY: "auto", padding: "48px 28px 40px" }}>
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <Logo size={52}/>
            <div style={{ fontSize: 28, fontWeight: 800, marginTop: 14, letterSpacing: "-0.02em", background: "linear-gradient(135deg, #60A5FA, #1D4ED8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AutoTracker</div>
            <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>Vehicle Intelligence Platform</div>
          </div>

          {/* Toggle */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: 12, padding: 4, marginBottom: 28 }}>
            {["login", "register"].map(t => (
              <button key={t} onClick={() => setAuthScreen(t)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, background: authScreen === t ? "rgba(59,130,246,0.9)" : "transparent", color: authScreen === t ? "white" : "#64748B", transition: "all 0.2s" }}>
                {t === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {authScreen === "register" && (
              <div>
                <label style={S.label}>Full Name</label>
                <input style={S.input} placeholder="Ahmed Al-Rashid" type="text"/>
              </div>
            )}
            <div>
              <label style={S.label}>Email Address</label>
              <input style={S.input} value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="you@autotracker.ae" type="email"/>
            </div>
            <div>
              <label style={S.label}>Password</label>
              <input style={S.input} value={loginPass} onChange={e => setLoginPass(e.target.value)} placeholder="••••••••" type="password"/>
            </div>
            {authScreen === "register" && (
              <div>
                <label style={S.label}>Account Type</label>
                <select style={S.input}>
                  <option value="individual">Individual</option>
                  <option value="fleet">Fleet / Business</option>
                </select>
              </div>
            )}
          </div>

          <button style={{ ...S.btn, marginTop: 24 }} onClick={() => setScreen("app")}>
            {authScreen === "login" ? "Sign In" : "Create Account"}
          </button>

          {authScreen === "login" && (
            <div style={{ textAlign: "center", marginTop: 14 }}>
              <span style={{ color: "#3B82F6", fontSize: 13, cursor: "pointer" }}>Forgot password?</span>
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }}/>
              <span style={{ color: "#475569", fontSize: 12 }}>or continue with</span>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.08)" }}/>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              {["Google", "Apple"].map(p => (
                <button key={p} onClick={() => setScreen("app")} style={{ flex: 1, padding: "12px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12, color: "#E2E8F0", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  {p === "Google" ? "🅖 " : "🍎 "}{p}
                </button>
              ))}
            </div>
          </div>

          {/* Terms preview */}
          <div style={{ marginTop: 24, padding: 14, background: "rgba(255,255,255,0.03)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon name="shield" size={14} color="#3B82F6"/>
              <span style={{ fontSize: 12, color: "#3B82F6", fontWeight: 700 }}>AutoTracker FZ-LLC</span>
            </div>
            <p style={{ fontSize: 11, color: "#64748B", lineHeight: 1.6, margin: 0 }}>
              By continuing, you agree to our <span style={{ color: "#60A5FA", cursor: "pointer" }}>Terms of Service</span>, <span style={{ color: "#60A5FA", cursor: "pointer" }}>EULA</span>, and <span style={{ color: "#60A5FA", cursor: "pointer" }}>Privacy Policy</span>. Registered in DIFC, UAE. Data protected under UAE PDPL &amp; GDPR.
            </p>
          </div>
        </div>
        <style>{`@keyframes fadeIn { from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)} } ::-webkit-scrollbar{width:0}`}</style>
      </div>
    </div>
  );

  // ── MAIN APP ──────────────────────────────────────────────────────────────
  const NAV_ITEMS = [
    { id: "dashboard", label: "Home", icon: "dashboard" },
    { id: "vehicles", label: "Vehicles", icon: "car" },
    { id: "trips", label: "Trips", icon: "map" },
    { id: "expenses", label: "Expenses", icon: "wallet" },
    { id: "reports", label: "Reports", icon: "chart" },
  ];

  const renderDashboard = () => (
    <div style={S.scroll}>
      {/* Header */}
      <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Logo size={30}/>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>AutoTracker</div>
            <div style={{ fontSize: 11, color: "#64748B" }}>March 2026</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={() => { setActiveTab("trips"); setTracking(true); }} style={{ padding: "8px 14px", background: tracking ? "rgba(239,68,68,0.15)" : "rgba(59,130,246,0.15)", border: `1px solid ${tracking ? "rgba(239,68,68,0.4)" : "rgba(59,130,246,0.4)"}`, borderRadius: 10, color: tracking ? "#EF4444" : "#3B82F6", fontSize: 12, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
            {tracking ? `🔴 ${fmt(trackingTime)}` : "▶ Track"}
          </button>
          <button style={{ width: 36, height: 36, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <Icon name="bell" size={16} color="#94A3B8"/>
          </button>
        </div>
      </div>

      {/* Alert Banner */}
      {showAlert && (
        <div style={{ margin: "14px 20px 0", padding: "10px 14px", background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span>⚠️</span>
            <span style={{ fontSize: 12, color: "#F59E0B", fontWeight: 600 }}>Insurance expiring in 9 days — BMW 5 Series</span>
          </div>
          <button onClick={() => setShowAlert(false)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
            <Icon name="x" size={14} color="#94A3B8"/>
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ padding: "14px 20px 0", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { title: "Total Distance", value: "3,420 km", sub: "+8.2% vs last month", icon: "map" },
          { title: "Total Expenses", value: "AED 18,240", sub: "42 entries this month", icon: "wallet" },
          { title: "Total Trips", value: "186 trips", sub: "71 biz / 115 personal", icon: "trending_up" },
          { title: "Net Fleet Value", value: "AED 412K", sub: "After depreciation", icon: "car" },
        ].map((k, i) => (
          <div key={i} style={S.kpiCard}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{k.title}</span>
              <div style={{ width: 28, height: 28, background: "rgba(59,130,246,0.15)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name={k.icon} size={14} color="#3B82F6"/>
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 4 }}>{k.value}</div>
            <div style={{ fontSize: 11, color: "#64748B" }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Expense Pie */}
      <div style={{ margin: "14px 20px 0", ...S.card }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>Expense Breakdown</span>
          <select style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#94A3B8", fontSize: 11, padding: "4px 8px" }}>
            <option>Monthly</option><option>Quarterly</option><option>Yearly</option>
          </select>
        </div>
        <PieChart data={EXPENSE_BREAKDOWN}/>
      </div>

      {/* Vehicle Summary */}
      <div style={{ margin: "14px 20px 0", ...S.card }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>Vehicle Summary</span>
          <button onClick={() => setActiveTab("vehicles")} style={{ fontSize: 12, color: "#3B82F6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>See All</button>
        </div>
        {vehicles.map(v => (
          <div key={v.id} onClick={() => { setSelectedVehicle(v); setVehicleTab("overview"); setActiveTab("vehicleDetail"); }} style={{ padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, rgba(59,130,246,0.2), rgba(29,78,216,0.1))", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon name="car" size={18} color="#3B82F6"/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{v.name}</div>
              <div style={{ fontSize: 11, color: "#64748B" }}>{v.plate} · {v.trips} trips</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#60A5FA" }}>AED {v.nrv.toLocaleString()}</div>
              <div style={{ fontSize: 10, color: "#64748B" }}>NRV</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Trips */}
      <div style={{ margin: "14px 20px 0", ...S.card }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>Recent Trips</span>
          <button onClick={() => setActiveTab("trips")} style={{ fontSize: 12, color: "#3B82F6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>See All</button>
        </div>
        {MOCK_TRIPS.slice(0, 3).map(t => (
          <div key={t.id} style={{ padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: t.type === "Business" ? "rgba(59,130,246,0.1)" : "rgba(100,116,139,0.1)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon name="map" size={14} color={t.type === "Business" ? "#3B82F6" : "#64748B"}/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{t.start} → {t.end}</div>
              <div style={{ fontSize: 11, color: "#64748B" }}>{t.vehicle} · {t.date}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{t.distance} km</div>
              <div style={S.badge(t.type === "Business" ? "#3B82F6" : "#64748B")}>{t.type}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      <div style={{ margin: "14px 20px 0", ...S.card }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Alerts & Insights</div>
        {ALERTS.map(a => (
          <div key={a.id} style={{ display: "flex", gap: 10, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.04)", alignItems: "flex-start" }}>
            <span style={{ fontSize: 16 }}>{a.icon}</span>
            <span style={{ fontSize: 12, color: "#94A3B8", lineHeight: 1.5 }}>{a.text}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const renderVehicles = () => (
    <div style={S.scroll}>
      <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={S.sectionTitle}>Vehicles</span>
        <button onClick={() => { setAddStep(1); setAddVehicle({}); setUploadStates({ purchase: null, insurance: null }); setExtracted({ purchase: false, insurance: false }); setActiveTab("addVehicle"); }} style={{ width: 36, height: 36, background: "linear-gradient(135deg, #3B82F6, #1D4ED8)", borderRadius: 10, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="plus" size={18} color="white"/>
        </button>
      </div>
      <div style={{ padding: "14px 20px 0", display: "flex", flexDirection: "column", gap: 12 }}>
        {vehicles.map(v => (
          <div key={v.id} onClick={() => { setSelectedVehicle(v); setVehicleTab("overview"); setActiveTab("vehicleDetail"); }} style={{ ...S.card, cursor: "pointer", transition: "all 0.2s" }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ width: 52, height: 52, background: "linear-gradient(135deg, rgba(59,130,246,0.2), rgba(29,78,216,0.1))", borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="car" size={24} color="#3B82F6"/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                  <span style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.01em" }}>{v.name}</span>
                  <span style={S.badge("#22C55E")}>{v.status}</span>
                </div>
                <div style={{ fontSize: 12, color: "#64748B" }}>{v.plate} · {v.year} · {v.fuel}</div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>Driver: {v.driver}</div>
              </div>
              <Icon name="arrow_right" size={16} color="#475569"/>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              {[
                { label: "Trips", value: v.trips },
                { label: "Distance", value: v.distance + " km" },
                { label: "NRV", value: "AED " + (v.nrv / 1000).toFixed(0) + "K" },
              ].map((m, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "#60A5FA" }}>{m.value}</div>
                  <div style={{ fontSize: 10, color: "#64748B", marginTop: 2 }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderVehicleDetail = () => {
    const v = selectedVehicle;
    if (!v) return null;
    const dep = ((v.purchasePrice - 8000) / v.usefulLife).toFixed(0);
    const accumulated = (v.purchasePrice - v.bookValue).toFixed(0);

    return (
      <div style={S.screen}>
        {/* Header */}
        <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => setActiveTab("vehicles")} style={{ width: 36, height: 36, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            <Icon name="arrow_back" size={16} color="#94A3B8"/>
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.01em" }}>{v.name}</div>
            <div style={{ fontSize: 12, color: "#64748B" }}>{v.plate}</div>
          </div>
          <span style={S.badge("#22C55E")}>{v.status}</span>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", padding: "14px 20px 0", gap: 0, overflowX: "auto" }}>
          {["overview", "trips", "expenses", "insurance", "depreciation", "documents"].map(t => (
            <button key={t} onClick={() => setVehicleTab(t)} style={{ padding: "8px 14px", border: "none", background: vehicleTab === t ? "rgba(59,130,246,0.15)" : "transparent", color: vehicleTab === t ? "#3B82F6" : "#64748B", fontSize: 12, fontWeight: vehicleTab === t ? 700 : 400, cursor: "pointer", borderRadius: 8, whiteSpace: "nowrap", textTransform: "capitalize" }}>
              {t}
            </button>
          ))}
        </div>

        <div style={{ ...S.scroll, padding: "14px 20px 100px" }}>
          {vehicleTab === "overview" && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { label: "Purchase Price", value: "AED " + v.purchasePrice.toLocaleString() },
                  { label: "Purchase Date", value: v.purchaseDate },
                  { label: "Fuel Type", value: v.fuel },
                  { label: "Useful Life", value: v.usefulLife + " years" },
                  { label: "Insurance Premium", value: "AED " + v.insurance.premium.toLocaleString() },
                  { label: "Book Value", value: "AED " + v.bookValue.toLocaleString() },
                ].map((f, i) => (
                  <div key={i} style={S.card}>
                    <div style={{ fontSize: 11, color: "#64748B", marginBottom: 4 }}>{f.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{f.value}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, ...S.card }}>
                <div style={{ fontSize: 13, color: "#64748B", marginBottom: 8 }}>Net Realizable Value</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#60A5FA", letterSpacing: "-0.02em" }}>AED {v.nrv.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>After estimated depreciation</div>
              </div>
            </>
          )}

          {vehicleTab === "trips" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {MOCK_TRIPS.filter(t => t.vehicleId === v.id).map(t => (
                <div key={t.id} style={S.card}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{t.start} → {t.end}</span>
                    <span style={S.badge(t.type === "Business" ? "#3B82F6" : "#64748B")}>{t.type}</span>
                  </div>
                  <div style={{ display: "flex", gap: 16 }}>
                    <span style={{ fontSize: 12, color: "#64748B" }}>{t.date}</span>
                    <span style={{ fontSize: 12, color: "#64748B" }}>{t.distance} km</span>
                    <span style={{ fontSize: 12, color: "#64748B" }}>{t.duration} min</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {vehicleTab === "expenses" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {MOCK_EXPENSES.filter(e => e.vehicleId === v.id).map(e => (
                <div key={e.id} style={{ ...S.card, display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 36, height: 36, background: "rgba(59,130,246,0.1)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon name="wallet" size={14} color="#3B82F6"/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{e.category}</div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>{e.vendor} · {e.date}</div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 800, color: "#60A5FA" }}>AED {e.amount}</span>
                </div>
              ))}
            </div>
          )}

          {vehicleTab === "insurance" && (
            <div style={S.card}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                <Icon name="shield" size={20} color="#3B82F6"/>
                <span style={{ fontSize: 16, fontWeight: 700 }}>Insurance Policy</span>
              </div>
              {[
                { label: "Insurance Company", value: v.insurance.company },
                { label: "Policy Number", value: v.insurance.policy },
                { label: "Expiry Date", value: v.insurance.expiry },
                { label: "Annual Premium", value: "AED " + v.insurance.premium.toLocaleString() },
              ].map((f, i) => (
                <div key={i} style={{ padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#64748B" }}>{f.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{f.value}</span>
                </div>
              ))}
            </div>
          )}

          {vehicleTab === "depreciation" && (
            <div>
              <div style={S.card}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, color: "#94A3B8" }}>DEPRECIATION SCHEDULE</div>
                <DepBar label="Purchase Price" value={v.purchasePrice} max={v.purchasePrice} color="#3B82F6"/>
                <DepBar label="Accumulated Depreciation" value={parseInt(accumulated)} max={v.purchasePrice} color="#EF4444"/>
                <DepBar label="Current Book Value" value={v.bookValue} max={v.purchasePrice} color="#22C55E"/>
                <DepBar label="Net Realizable Value" value={v.nrv} max={v.purchasePrice} color="#F59E0B"/>
              </div>
              <div style={{ marginTop: 12, ...S.card }}>
                <div style={{ fontSize: 13, color: "#64748B", marginBottom: 4 }}>Annual Depreciation ({v.depMethod === "straight_line" ? "Straight Line" : "Double Declining"})</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#EF4444" }}>AED {parseInt(dep).toLocaleString()} / yr</div>
              </div>
            </div>
          )}

          {vehicleTab === "documents" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {["Purchase Contract", "Insurance Contract", "Registration Card", "Fire Safety Docs", "IT Infrastructure Allocation"].map((doc, i) => (
                <div key={i} style={{ ...S.card, display: "flex", alignItems: "center", gap: 12 }}>
                  <Icon name="file" size={18} color={i < 2 ? "#3B82F6" : "#475569"}/>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{doc}</div>
                    <div style={{ fontSize: 11, color: i < 2 ? "#22C55E" : "#EF4444", marginTop: 2 }}>{i < 2 ? "✓ Uploaded" : "Not uploaded"}</div>
                  </div>
                  <button style={{ padding: "6px 12px", background: i < 2 ? "rgba(34,197,94,0.1)" : "rgba(59,130,246,0.1)", border: `1px solid ${i < 2 ? "rgba(34,197,94,0.3)" : "rgba(59,130,246,0.3)"}`, borderRadius: 8, color: i < 2 ? "#22C55E" : "#3B82F6", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                    {i < 2 ? "View" : "Upload"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderTrips = () => (
    <div style={S.scroll}>
      <div style={{ padding: "20px 20px 0" }}>
        <span style={S.sectionTitle}>Trip Logs</span>
      </div>

      {/* Live Tracking Card */}
      <div style={{ margin: "14px 20px 0", padding: 18, background: tracking ? "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.06))" : "linear-gradient(135deg, rgba(59,130,246,0.12), rgba(29,78,216,0.06))", border: `1px solid ${tracking ? "rgba(239,68,68,0.3)" : "rgba(59,130,246,0.2)"}`, borderRadius: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, color: tracking ? "#EF4444" : "#3B82F6", fontWeight: 700, marginBottom: 4 }}>{tracking ? "🔴 TRACKING ACTIVE" : "START TRIP"}</div>
            {tracking && <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "0.02em", color: "#EF4444" }}>{fmt(trackingTime)}</div>}
            {tracking && <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>Dubai Marina → Detecting...</div>}
            {!tracking && <div style={{ fontSize: 12, color: "#64748B" }}>Auto-detect or start manually</div>}
          </div>
          <button onClick={() => setTracking(!tracking)} style={{ width: 56, height: 56, borderRadius: "50%", border: "none", cursor: "pointer", background: tracking ? "linear-gradient(135deg,#EF4444,#DC2626)" : "linear-gradient(135deg,#3B82F6,#1D4ED8)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: tracking ? "0 0 20px rgba(239,68,68,0.4)" : "0 0 20px rgba(59,130,246,0.4)" }}>
            <span style={{ fontSize: 20 }}>{tracking ? "⏹" : "▶"}</span>
          </button>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: "flex", gap: 8, padding: "12px 20px 0", overflowX: "auto" }}>
        {["all", "Business", "Personal"].map(f => (
          <button key={f} onClick={() => setTripType(f)} style={{ padding: "7px 16px", borderRadius: 20, border: "none", background: tripType === f ? "rgba(59,130,246,0.9)" : "rgba(255,255,255,0.05)", color: tripType === f ? "white" : "#64748B", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
            {f === "all" ? "All Trips" : f}
          </button>
        ))}
      </div>

      <div style={{ padding: "12px 20px 0", display: "flex", flexDirection: "column", gap: 10 }}>
        {MOCK_TRIPS.filter(t => tripType === "all" || t.type === tripType).map(t => (
          <div key={t.id} style={S.card}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
              <div style={{ width: 40, height: 40, background: t.type === "Business" ? "rgba(59,130,246,0.12)" : "rgba(100,116,139,0.1)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon name="map" size={16} color={t.type === "Business" ? "#3B82F6" : "#64748B"}/>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{t.start}</span>
                  <span style={{ color: "#475569", fontSize: 12 }}>→</span>
                  <span style={{ fontSize: 14, fontWeight: 700 }}>{t.end}</span>
                </div>
                <div style={{ fontSize: 11, color: "#64748B" }}>{t.vehicle} · {t.date}</div>
                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{t.distance} km</span>
                  <span style={{ fontSize: 12, color: "#475569" }}>·</span>
                  <span style={{ fontSize: 12, color: "#64748B" }}>{t.duration} min</span>
                  {t.expense && <><span style={{ fontSize: 12, color: "#475569" }}>·</span><span style={{ fontSize: 12, color: "#60A5FA" }}>{t.expense}</span></>}
                </div>
              </div>
              <span style={S.badge(t.type === "Business" ? "#3B82F6" : "#64748B")}>{t.type}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderExpenses = () => (
    <div style={S.scroll}>
      <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={S.sectionTitle}>Expenses</span>
        <button style={{ width: 36, height: 36, background: "linear-gradient(135deg, #3B82F6, #1D4ED8)", borderRadius: 10, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="plus" size={18} color="white"/>
        </button>
      </div>

      {/* Summary */}
      <div style={{ margin: "14px 20px 0", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
        {[
          { label: "This Month", value: "18,240", color: "#3B82F6" },
          { label: "Last Month", value: "15,900", color: "#64748B" },
          { label: "Change", value: "+14.7%", color: "#EF4444" },
        ].map((s, i) => (
          <div key={i} style={{ ...S.card, textAlign: "center" }}>
            <div style={{ fontSize: 14, fontWeight: 800, color: s.color }}>AED {s.value}</div>
            <div style={{ fontSize: 10, color: "#64748B", marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Categories */}
      <div style={{ margin: "14px 20px 0", ...S.card }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>By Category</div>
        {EXPENSE_BREAKDOWN.map((e, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: e.color }}/>
                <span style={{ fontSize: 12, color: "#94A3B8" }}>{e.category}</span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 600 }}>AED {e.amount.toLocaleString()}</span>
            </div>
            <div style={{ height: 4, background: "#1E293B", borderRadius: 2 }}>
              <div style={{ height: 4, borderRadius: 2, background: e.color, width: `${(e.amount / 6200) * 100}%` }}/>
            </div>
          </div>
        ))}
      </div>

      {/* Expense List */}
      <div style={{ padding: "0 20px", display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
        {MOCK_EXPENSES.map(e => (
          <div key={e.id} style={{ ...S.card, display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 40, height: 40, background: "rgba(59,130,246,0.08)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={e.category === "Fuel" ? "fuel" : e.category === "Insurance" ? "shield" : "wallet"} size={16} color="#3B82F6"/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700 }}>{e.category}</div>
              <div style={{ fontSize: 11, color: "#64748B" }}>{e.vendor} · {e.vehicle}</div>
              <div style={{ fontSize: 11, color: "#64748B" }}>{e.date}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#60A5FA" }}>AED {e.amount}</div>
              <button style={{ fontSize: 10, color: "#3B82F6", background: "rgba(59,130,246,0.1)", border: "none", borderRadius: 4, padding: "2px 8px", cursor: "pointer", marginTop: 4 }}>Receipt</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderReports = () => (
    <div style={S.scroll}>
      <div style={{ padding: "20px 20px 0" }}>
        <span style={S.sectionTitle}>Reports</span>
      </div>
      <div style={{ padding: "14px 20px 0", display: "flex", flexDirection: "column", gap: 10 }}>
        {[
          { title: "Vehicle Summary Report", desc: "Full fleet overview with NRV and depreciation", icon: "car", color: "#3B82F6" },
          { title: "Trip Log Export", desc: "All trips with classification and distances", icon: "map", color: "#60A5FA" },
          { title: "Expense Summary", desc: "Categorized expenses with vendor details", icon: "wallet", color: "#1D4ED8" },
          { title: "Tax Report", desc: "Business mileage and deductible expenses", icon: "file", color: "#22C55E" },
          { title: "Depreciation Schedule", desc: "Annual breakdown per vehicle method", icon: "trending_up", color: "#F59E0B" },
          { title: "Insurance Overview", desc: "All policies with expiry and premiums", icon: "shield", color: "#8B5CF6" },
        ].map((r, i) => (
          <div key={i} style={{ ...S.card, display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
            <div style={{ width: 44, height: 44, background: r.color + "15", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={r.icon} size={20} color={r.color}/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{r.title}</div>
              <div style={{ fontSize: 12, color: "#64748B" }}>{r.desc}</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button style={{ padding: "6px 10px", background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.2)", borderRadius: 8, color: "#3B82F6", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>PDF</button>
              <button style={{ padding: "6px 10px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, color: "#94A3B8", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>CSV</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ── ADD VEHICLE ────────────────────────────────────────────────────────────
  const UploadCard = ({ type, label }) => {
    const state = uploadStates[type];
    const isExtracting = extracting[type];
    const isExtracted = extracted[type];

    return (
      <div style={{ marginTop: 14 }}>
        <label style={S.label}>{label}</label>
        <div style={{ padding: 16, background: isExtracted ? "rgba(34,197,94,0.05)" : "rgba(59,130,246,0.04)", border: `1.5px dashed ${isExtracted ? "rgba(34,197,94,0.4)" : "rgba(59,130,246,0.3)"}`, borderRadius: 14, textAlign: "center", cursor: "pointer" }}
          onClick={() => { if (!state) { setUploadStates(u => ({ ...u, [type]: "contract.pdf" })); simulateExtract(type); } }}>
          {isExtracting ? (
            <div style={{ padding: "8px 0" }}>
              <div style={{ width: 28, height: 28, border: "3px solid rgba(59,130,246,0.3)", borderTopColor: "#3B82F6", borderRadius: "50%", animation: "spin 0.7s linear infinite", margin: "0 auto 8px" }}/>
              <div style={{ fontSize: 13, color: "#3B82F6", fontWeight: 600 }}>Reading document...</div>
            </div>
          ) : isExtracted ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
              <div style={{ width: 28, height: 28, background: "rgba(34,197,94,0.15)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="check" size={14} color="#22C55E"/>
              </div>
              <div>
                <div style={{ fontSize: 13, color: "#22C55E", fontWeight: 700 }}>Details extracted successfully</div>
                <div style={{ fontSize: 11, color: "#64748B" }}>{state}</div>
              </div>
            </div>
          ) : state ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
              <Icon name="file" size={16} color="#3B82F6"/>
              <span style={{ fontSize: 13, color: "#3B82F6" }}>{state}</span>
            </div>
          ) : (
            <div>
              <Icon name="upload" size={24} color="#3B82F6"/>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#3B82F6", marginTop: 8 }}>Tap to upload</div>
              <div style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>PDF, JPG or PNG</div>
            </div>
          )}
        </div>
        <div style={{ fontSize: 11, color: "#475569", marginTop: 6, display: "flex", alignItems: "center", gap: 4 }}>
          <Icon name="sparkle" size={11} color="#3B82F6"/>
          Upload and AutoTracker AI will extract details for you.
        </div>
      </div>
    );
  };

  const AIField = ({ label, field, placeholder, isAI }) => (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
        <label style={{ ...S.label, marginBottom: 0 }}>{label}</label>
        {isAI && addVehicle[field] && <span style={S.tag}>Auto-filled</span>}
      </div>
      <input style={isAI && addVehicle[field] ? S.inputAI : S.input} placeholder={placeholder} value={addVehicle[field] || ""} onChange={e => setAddVehicle(v => ({ ...v, [field]: e.target.value }))}/>
    </div>
  );

  const renderAddVehicle = () => (
    <div style={S.screen}>
      <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => setActiveTab("vehicles")} style={{ width: 36, height: 36, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Icon name="arrow_back" size={16} color="#94A3B8"/>
        </button>
        <div>
          <div style={{ fontSize: 18, fontWeight: 800 }}>Add Vehicle</div>
          <div style={{ fontSize: 12, color: "#64748B" }}>Step {addStep} of 4</div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ padding: "12px 20px 0" }}>
        <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2 }}>
          <div style={{ height: 4, borderRadius: 2, background: "linear-gradient(90deg, #3B82F6, #60A5FA)", width: `${(addStep / 4) * 100}%`, transition: "width 0.4s ease" }}/>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
          {["Basics", "Purchase", "Insurance", "Review"].map((s, i) => (
            <span key={i} style={{ fontSize: 10, color: i + 1 <= addStep ? "#3B82F6" : "#475569", fontWeight: i + 1 === addStep ? 700 : 400 }}>{s}</span>
          ))}
        </div>
      </div>

      <div style={{ ...S.scroll, padding: "16px 20px 100px" }}>
        {addStep === 1 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Vehicle Basics</div>
            <AIField label="Vehicle Name" field="name" placeholder="e.g. Toyota Corolla 2021"/>
            <AIField label="Make" field="make" placeholder="Toyota" isAI={true}/>
            <AIField label="Model" field="model" placeholder="Corolla" isAI={true}/>
            <AIField label="Plate Number" field="plate" placeholder="Dubai A 12345" isAI={true}/>
            <div>
              <label style={S.label}>Year</label>
              <input style={S.input} placeholder="2021" type="number"/>
            </div>
            <div>
              <label style={S.label}>Fuel Type</label>
              <select style={S.input} value={addVehicle.fuel || ""} onChange={e => setAddVehicle(v => ({...v, fuel: e.target.value}))}>
                <option value="">Select fuel type</option>
                <option>Petrol</option><option>Diesel</option><option>Electric</option><option>Hybrid</option>
              </select>
            </div>
          </div>
        )}

        {addStep === 2 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Purchase Details</div>
            <UploadCard type="purchase" label="Upload Purchase Contract"/>
            {extracted.purchase && (
              <div style={{ padding: 10, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 10 }}>
                <div style={{ fontSize: 12, color: "#22C55E", fontWeight: 700, marginBottom: 2 }}>We found contract details and filled in the form for you.</div>
                <div style={{ fontSize: 11, color: "#64748B" }}>Please review and edit any values if needed.</div>
              </div>
            )}
            <AIField label="Purchase Date" field="purchaseDate" placeholder="YYYY-MM-DD" isAI={true}/>
            <AIField label="Purchase Price (AED)" field="purchasePrice" placeholder="85,000" isAI={true}/>
            <div>
              <label style={S.label}>Depreciation Method</label>
              <select style={S.input}>
                <option>Straight Line</option>
                <option>Double Declining</option>
              </select>
            </div>
            <AIField label="Estimated Useful Life (years)" field="usefulLife" placeholder="8" isAI={true}/>
            <div>
              <label style={S.label}>Salvage Value (AED)</label>
              <input style={S.input} placeholder="8,000"/>
            </div>
          </div>
        )}

        {addStep === 3 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Insurance Details</div>
            <UploadCard type="insurance" label="Upload Insurance Contract"/>
            {extracted.insurance && (
              <div style={{ padding: 10, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 10 }}>
                <div style={{ fontSize: 12, color: "#22C55E", fontWeight: 700, marginBottom: 2 }}>Insurance contract scanned successfully.</div>
                <div style={{ fontSize: 11, color: "#64748B" }}>Fields highlighted in blue were auto-filled.</div>
              </div>
            )}
            <AIField label="Insurance Company" field="insurer" placeholder="e.g. AXA Gulf" isAI={true}/>
            <AIField label="Policy Number" field="policy" placeholder="AXA-2024-001" isAI={true}/>
            <AIField label="Effective Date" field="effectiveDate" placeholder="YYYY-MM-DD" isAI={true}/>
            <AIField label="Expiry Date" field="expiryDate" placeholder="YYYY-MM-DD" isAI={true}/>
            <AIField label="Annual Premium (AED)" field="premium" placeholder="3,200" isAI={true}/>
          </div>
        )}

        {addStep === 4 && (
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>Review & Confirm</div>
            {[
              { section: "Vehicle", items: [["Name", addVehicle.name || "—"], ["Make / Model", `${addVehicle.make || "—"} ${addVehicle.model || ""}`], ["Plate", addVehicle.plate || "—"], ["Fuel", addVehicle.fuel || "—"]] },
              { section: "Purchase", items: [["Purchase Date", addVehicle.purchaseDate || "—"], ["Purchase Price", addVehicle.purchasePrice ? `AED ${addVehicle.purchasePrice}` : "—"], ["Useful Life", addVehicle.usefulLife ? `${addVehicle.usefulLife} years` : "—"]] },
              { section: "Insurance", items: [["Company", addVehicle.insurer || "—"], ["Policy No.", addVehicle.policy || "—"], ["Expiry", addVehicle.expiryDate || "—"], ["Premium", addVehicle.premium ? `AED ${addVehicle.premium}` : "—"]] },
            ].map((s, i) => (
              <div key={i} style={{ ...S.card, marginBottom: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#3B82F6", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.section}</div>
                {s.items.map(([k, v], j) => (
                  <div key={j} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: j < s.items.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                    <span style={{ fontSize: 12, color: "#64748B" }}>{k}</span>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer buttons */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 20px 32px", background: "rgba(13,18,32,0.95)", backdropFilter: "blur(20px)", borderTop: "1px solid rgba(255,255,255,0.06)", display: "flex", gap: 10, zIndex: 100 }}>
        {addStep > 1 && <button style={S.btnOutline} onClick={() => setAddStep(s => s - 1)}>Back</button>}
        <button style={S.btn} onClick={() => {
          if (addStep < 4) setAddStep(s => s + 1);
          else { alert("Vehicle added successfully!"); setActiveTab("vehicles"); }
        }}>
          {addStep === 4 ? "Save Vehicle" : "Continue"}
        </button>
      </div>
    </div>
  );

  // Render correct screen
  const renderContent = () => {
    if (activeTab === "vehicleDetail") return renderVehicleDetail();
    if (activeTab === "addVehicle") return renderAddVehicle();
    switch (activeTab) {
      case "dashboard": return renderDashboard();
      case "vehicles": return renderVehicles();
      case "trips": return renderTrips();
      case "expenses": return renderExpenses();
      case "reports": return renderReports();
      default: return renderDashboard();
    }
  };

  const showNav = activeTab !== "vehicleDetail" && activeTab !== "addVehicle";

  return (
    <div style={S.app}>
      <div style={S.phone}>
        {/* Status bar */}
        <div style={{ height: 44, background: "transparent", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 24px", flexShrink: 0 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#E2E8F0" }}>9:41</span>
          <div style={{ width: 120, height: 28, background: "#0D1220", borderRadius: 14, position: "absolute", left: "50%", transform: "translateX(-50%)" }}/>
          <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#E2E8F0" }}>●●●</span>
            <span style={{ fontSize: 11, color: "#E2E8F0" }}>WiFi</span>
            <span style={{ fontSize: 11, color: "#22C55E" }}>87%</span>
          </div>
        </div>

        <div style={{ flex: 1, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
          {renderContent()}

          {showNav && (
            <div style={S.nav}>
              {NAV_ITEMS.map(item => {
                const active = activeTab === item.id;
                return (
                  <div key={item.id} style={S.navItem(active)} onClick={() => setActiveTab(item.id)}>
                    <Icon name={item.icon} size={22} color={active ? "#3B82F6" : "#475569"}/>
                    <span style={S.navLabel(active)}>{item.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar { width: 0 }
        * { -webkit-tap-highlight-color: transparent }
      `}</style>
    </div>
  );
}
