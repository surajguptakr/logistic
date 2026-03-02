import { useState, useEffect, useRef } from "react";

// ─── Icons (inline SVG components) ───────────────────────────────────────────
const Icon = ({ path, size = 20, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d={path} />
  </svg>
);

const icons = {
  package: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12",
  truck: "M1 3h15v13H1z M16 8h4l3 3v5h-7V8z M5.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M18.5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  check: "M20 6L9 17l-5-5",
  search: "M11 17.25a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5z M16 16l4.5 4.5",
  map: "M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  chart: "M18 20V10 M12 20V4 M6 20v-6",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  hub: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  bell: "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3",
  qr: "M5 3H3v2h2V3z M3 3h6v6H3V3z M7 7H5V5h2v2z M21 3h-6v6h6V3z M17 7h-2V5h2v2z M3 21h6v-6H3v6z M7 19H5v-2h2v2z M15 15h2v2h-2z M19 15h2v2h-2z M15 19h2v2h-2z M19 19h2v2h-2z",
  scan: "M4 7V4h3 M17 4h3v3 M4 17v3h3 M20 17v3h-3 M9 10h6v4H9z",
  cod: "M12 1v22 M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9",
  menu: "M3 12h18 M3 6h18 M3 18h18",
  x: "M18 6L6 18 M6 6l12 12",
  arrow: "M5 12h14 M12 5l7 7-7 7",
  refresh: "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z M12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  plus: "M12 5v14 M5 12h14",
  filter: "M22 3H2l8 9.46V19l4 2v-8.54z",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  wallet: "M21 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z M16 12a1 1 0 1 0 2 0 1 1 0 0 0-2 0z",
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const MOCK_SHIPMENTS = [
  {
    id: "1",
    tracking_id: "SK2024KTM000123",
    order_id: "ORD-78901",
    current_status: "out_for_delivery",
    sender_name: "Rajesh Sharma",
    sender_city: "Kathmandu",
    receiver_name: "Priya Thapa",
    receiver_city: "Pokhara",
    receiver_mobile: "9841234567",
    content_description: "Electronics",
    weight: 2.5,
    shipping_charge: 350,
    is_cod: true,
    cod_amount: 5500,
    estimated_delivery: "2024-12-20",
    created_at: "2024-12-17",
    timeline: [
      { status: "booked", label: "Order Booked", time: "Dec 17, 2024 - 10:30 AM", location: "Kathmandu Hub", done: true },
      { status: "picked", label: "Picked Up", time: "Dec 17, 2024 - 2:15 PM", location: "Thamel, Kathmandu", done: true },
      { status: "arrived_hub", label: "Arrived at Hub", time: "Dec 17, 2024 - 6:00 PM", location: "KTM-HUB-01", done: true },
      { status: "in_transit", label: "In Transit", time: "Dec 18, 2024 - 8:00 AM", location: "Kathmandu → Pokhara", done: true },
      { status: "out_for_delivery", label: "Out for Delivery", time: "Dec 20, 2024 - 9:00 AM", location: "Pokhara", done: true },
      { status: "delivered", label: "Delivered", time: "Pending", location: "Destination", done: false },
    ],
  },
  {
    id: "2",
    tracking_id: "SK2024PKR000456",
    order_id: "ORD-78902",
    current_status: "delivered",
    sender_name: "Sita Rai",
    sender_city: "Pokhara",
    receiver_name: "Bikash Tamang",
    receiver_city: "Biratnagar",
    receiver_mobile: "9807654321",
    content_description: "Clothing",
    weight: 1.2,
    shipping_charge: 450,
    is_cod: false,
    estimated_delivery: "2024-12-19",
    created_at: "2024-12-16",
    timeline: [
      { status: "booked", label: "Order Booked", time: "Dec 16, 2024 - 9:00 AM", location: "Pokhara Hub", done: true },
      { status: "picked", label: "Picked Up", time: "Dec 16, 2024 - 11:30 AM", location: "Lakeside, Pokhara", done: true },
      { status: "arrived_hub", label: "Arrived at Hub", time: "Dec 16, 2024 - 3:00 PM", location: "PKR-HUB-01", done: true },
      { status: "in_transit", label: "In Transit", time: "Dec 17, 2024 - 7:00 AM", location: "Pokhara → Biratnagar", done: true },
      { status: "out_for_delivery", label: "Out for Delivery", time: "Dec 19, 2024 - 8:30 AM", location: "Biratnagar", done: true },
      { status: "delivered", label: "Delivered", time: "Dec 19, 2024 - 2:45 PM", location: "Biratnagar", done: true },
    ],
  },
  {
    id: "3",
    tracking_id: "SK2024BRT000789",
    order_id: "ORD-78903",
    current_status: "in_transit",
    sender_name: "Anita Gurung",
    sender_city: "Biratnagar",
    receiver_name: "Manish KC",
    receiver_city: "Butwal",
    receiver_mobile: "9865432109",
    content_description: "Books & Stationery",
    weight: 3.0,
    shipping_charge: 520,
    is_cod: true,
    cod_amount: 2200,
    estimated_delivery: "2024-12-22",
    created_at: "2024-12-18",
    timeline: [
      { status: "booked", label: "Order Booked", time: "Dec 18, 2024 - 11:00 AM", location: "Biratnagar Hub", done: true },
      { status: "picked", label: "Picked Up", time: "Dec 18, 2024 - 3:00 PM", location: "Biratnagar", done: true },
      { status: "arrived_hub", label: "Arrived at Hub", time: "Dec 18, 2024 - 7:00 PM", location: "BRT-HUB-01", done: true },
      { status: "in_transit", label: "In Transit", time: "Dec 19, 2024 - 6:00 AM", location: "Biratnagar → Butwal", done: true },
      { status: "out_for_delivery", label: "Out for Delivery", time: "Pending", location: "Butwal", done: false },
      { status: "delivered", label: "Delivered", time: "Pending", location: "Destination", done: false },
    ],
  },
];

const ANALYTICS = {
  today: { total: 342, delivered: 189, in_transit: 98, failed: 12, pending: 43 },
  week: { total: 2341, delivered: 1892, in_transit: 312, failed: 87, pending: 50 },
  revenue: { today: 119700, week: 819350, cod_pending: 234500 },
  top_routes: [
    { route: "Kathmandu → Pokhara", count: 523 },
    { route: "Pokhara → Biratnagar", count: 341 },
    { route: "Kathmandu → Chitwan", count: 289 },
    { route: "Biratnagar → Butwal", count: 198 },
  ],
};

// ─── Status Config ────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  booked: { label: "Booked", color: "#6366f1", bg: "rgba(99,102,241,0.12)" },
  picked: { label: "Picked Up", color: "#f59e0b", bg: "rgba(245,158,11,0.12)" },
  arrived_hub: { label: "At Hub", color: "#8b5cf6", bg: "rgba(139,92,246,0.12)" },
  in_transit: { label: "In Transit", color: "#3b82f6", bg: "rgba(59,130,246,0.12)" },
  out_for_delivery: { label: "Out for Delivery", color: "#f97316", bg: "rgba(249,115,22,0.12)" },
  delivered: { label: "Delivered", color: "#22c55e", bg: "rgba(34,197,94,0.12)" },
  failed: { label: "Failed", color: "#ef4444", bg: "rgba(239,68,68,0.12)" },
  rto: { label: "Return to Origin", color: "#6b7280", bg: "rgba(107,114,128,0.12)" },
};

// ─── Reusable Components ──────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.booked;
  return (
    <span style={{
      background: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.color}40`,
      padding: "3px 10px",
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      letterSpacing: "0.02em",
      fontFamily: "inherit",
    }}>
      {cfg.label}
    </span>
  );
};

const StatCard = ({ label, value, sub, color = "#6366f1", icon }) => (
  <div style={{
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    backdropFilter: "blur(10px)",
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, fontWeight: 500 }}>{label}</span>
      {icon && (
        <div style={{ background: `${color}20`, borderRadius: 10, padding: 8, color }}>
          <Icon path={icons[icon]} size={16} />
        </div>
      )}
    </div>
    <div style={{ fontSize: 28, fontWeight: 700, color: "#fff", fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
      {value}
    </div>
    {sub && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>{sub}</div>}
  </div>
);

const Timeline = ({ events }) => (
  <div style={{ padding: "8px 0" }}>
    {events.map((event, i) => (
      <div key={i} style={{ display: "flex", gap: 16, marginBottom: i < events.length - 1 ? 4 : 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
          <div style={{
            width: 32, height: 32, borderRadius: "50%",
            background: event.done ? "linear-gradient(135deg, #22c55e, #16a34a)" : "rgba(255,255,255,0.08)",
            border: event.done ? "none" : "2px solid rgba(255,255,255,0.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0, transition: "all 0.3s",
          }}>
            {event.done ? (
              <Icon path={icons.check} size={14} className="" style={{ color: "#fff" }} />
            ) : (
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "rgba(255,255,255,0.3)" }} />
            )}
          </div>
          {i < events.length - 1 && (
            <div style={{
              width: 2, flexGrow: 1, minHeight: 32,
              background: event.done ? "linear-gradient(to bottom, #22c55e, rgba(34,197,94,0.2))" : "rgba(255,255,255,0.08)",
              margin: "4px 0",
            }} />
          )}
        </div>
        <div style={{ paddingBottom: i < events.length - 1 ? 16 : 0 }}>
          <div style={{ fontWeight: 600, color: event.done ? "#fff" : "rgba(255,255,255,0.4)", fontSize: 14 }}>
            {event.label}
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 2 }}>{event.location}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 2 }}>{event.time}</div>
        </div>
      </div>
    ))}
  </div>
);

// ─── Views ────────────────────────────────────────────────────────────────────

function LandingView({ onNavigate }) {
  const [trackInput, setTrackInput] = useState("");
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState(null);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = () => {
    if (!trackInput.trim()) return;
    const found = MOCK_SHIPMENTS.find(
      s => s.tracking_id.toLowerCase() === trackInput.toLowerCase() ||
           s.order_id.toLowerCase() === trackInput.toLowerCase()
    );
    setSearched(true);
    if (found) { setResult(found); setNotFound(false); }
    else { setResult(null); setNotFound(true); }
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #0f0f1a 0%, #1a0a2e 40%, #0a1628 100%)",
        padding: "80px 20px 100px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative blobs */}
        <div style={{ position: "absolute", top: -100, left: "10%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: -100, right: "5%", width: 350, height: 350, borderRadius: "50%", background: "radial-gradient(circle, rgba(249,115,22,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ maxWidth: 700, margin: "0 auto", position: "relative" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)",
            borderRadius: 20, padding: "6px 16px", marginBottom: 28,
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
            <span style={{ fontSize: 12, color: "#a5b4fc", fontWeight: 500 }}>Nepal's Fastest Courier Network</span>
          </div>

          <h1 style={{
            fontSize: "clamp(36px, 6vw, 64px)",
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            lineHeight: 1.1,
            marginBottom: 20,
            background: "linear-gradient(135deg, #ffffff 0%, #a5b4fc 50%, #f97316 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
            Swift Delivery<br />Across Nepal
          </h1>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 18, lineHeight: 1.7, marginBottom: 40 }}>
            Track parcels in real-time, from Kathmandu to every corner of Nepal.
            Powering 10,000+ deliveries daily.
          </p>

          {/* Track Box */}
          <div style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 16,
            padding: 8,
            display: "flex",
            gap: 8,
            maxWidth: 560,
            margin: "0 auto",
            backdropFilter: "blur(20px)",
          }}>
            <input
              value={trackInput}
              onChange={e => setTrackInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleTrack()}
              placeholder="Enter Tracking ID or Order ID…"
              style={{
                flex: 1, background: "transparent", border: "none", outline: "none",
                color: "#fff", fontSize: 15, padding: "12px 16px",
                fontFamily: "inherit",
              }}
            />
            <button
              onClick={handleTrack}
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none", borderRadius: 10, color: "#fff",
                padding: "12px 24px", cursor: "pointer", fontSize: 14, fontWeight: 600,
                display: "flex", alignItems: "center", gap: 8, fontFamily: "inherit",
                whiteSpace: "nowrap",
              }}
            >
              <Icon path={icons.search} size={16} />
              Track Now
            </button>
          </div>
          <p style={{ color: "rgba(255,255,255,0.25)", fontSize: 12, marginTop: 12 }}>
            Try: SK2024KTM000123 or SK2024PKR000456
          </p>
        </div>
      </div>

      {/* Track Result */}
      {searched && (
        <div style={{ maxWidth: 720, margin: "-40px auto 40px", padding: "0 20px" }}>
          {notFound ? (
            <div style={{
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
              borderRadius: 16, padding: 32, textAlign: "center",
            }}>
              <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
              <div style={{ color: "#fca5a5", fontWeight: 600, marginBottom: 8 }}>Shipment Not Found</div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Check your tracking ID and try again.</div>
            </div>
          ) : result && (
            <div style={{
              background: "rgba(15,15,26,0.95)",
              border: "1px solid rgba(99,102,241,0.3)",
              borderRadius: 20,
              overflow: "hidden",
              boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
              backdropFilter: "blur(20px)",
            }}>
              <div style={{
                background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))",
                padding: "24px 28px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>TRACKING ID</div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, color: "#fff", letterSpacing: "0.05em" }}>
                      {result.tracking_id}
                    </div>
                  </div>
                  <StatusBadge status={result.current_status} />
                </div>
                <div style={{ display: "flex", gap: 24, marginTop: 20, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>FROM</div>
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{result.sender_name}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{result.sender_city}</div>
                  </div>
                  <div style={{ color: "rgba(255,255,255,0.2)", fontSize: 20, alignSelf: "center" }}>→</div>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>TO</div>
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{result.receiver_name}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{result.receiver_city}</div>
                  </div>
                  {result.is_cod && (
                    <div style={{ marginLeft: "auto" }}>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 2 }}>COD AMOUNT</div>
                      <div style={{ color: "#f97316", fontWeight: 700, fontSize: 16 }}>NPR {result.cod_amount?.toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ padding: "24px 28px" }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "rgba(255,255,255,0.4)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 20 }}>
                  Shipment Journey
                </div>
                <Timeline events={result.timeline} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Features */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 20px" }}>
        <h2 style={{ textAlign: "center", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 32, marginBottom: 48, color: "#fff" }}>
          Why SwiftKargo?
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
          {[
            { icon: "map", title: "Real-time Tracking", desc: "Live GPS updates as your parcel moves across Nepal", color: "#6366f1" },
            { icon: "bell", title: "SMS & Email Alerts", desc: "Automatic notifications at every status change via Sparrow SMS", color: "#f97316" },
            { icon: "cod", title: "COD Management", desc: "Cash on delivery with digital reconciliation", color: "#22c55e" },
            { icon: "truck", title: "Last Mile Delivery", desc: "Network across 77 districts of Nepal", color: "#8b5cf6" },
            { icon: "scan", title: "Barcode & QR", desc: "Auto-generated labels and scan-to-update workflow", color: "#f59e0b" },
            { icon: "chart", title: "Analytics Dashboard", desc: "Real-time insights for business decisions", color: "#3b82f6" },
          ].map((f, i) => (
            <div key={i} style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.07)",
              borderRadius: 16,
              padding: 24,
              transition: "all 0.3s",
            }}
              onMouseEnter={e => {
                e.currentTarget.style.background = `rgba(${f.color === "#6366f1" ? "99,102,241" : f.color === "#f97316" ? "249,115,22" : "34,197,94"},0.08)`;
                e.currentTarget.style.border = `1px solid ${f.color}30`;
                e.currentTarget.style.transform = "translateY(-4px)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                e.currentTarget.style.border = "1px solid rgba(255,255,255,0.07)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ color: f.color, marginBottom: 16 }}><Icon path={icons[f.icon]} size={28} /></div>
              <div style={{ fontWeight: 700, color: "#fff", marginBottom: 8, fontSize: 16 }}>{f.title}</div>
              <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))",
        border: "1px solid rgba(99,102,241,0.15)",
        margin: "0 20px 60px",
        borderRadius: 24,
        padding: "60px 40px",
        textAlign: "center",
        maxWidth: 800,
        marginLeft: "auto",
        marginRight: "auto",
      }}>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 32, color: "#fff", marginBottom: 16 }}>
          Join SwiftKargo Today
        </h2>
        <p style={{ color: "rgba(255,255,255,0.5)", marginBottom: 32, fontSize: 16 }}>
          Whether you're a business shipping daily or a customer tracking your first parcel.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => onNavigate("auth", "customer")}
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              border: "none", borderRadius: 12, color: "#fff",
              padding: "14px 32px", cursor: "pointer", fontSize: 15, fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Customer Portal
          </button>
          <button
            onClick={() => onNavigate("auth", "partner")}
            style={{
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              borderRadius: 12, color: "#fff",
              padding: "14px 32px", cursor: "pointer", fontSize: 15, fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Partner Login
          </button>
          <button
            onClick={() => onNavigate("auth", "admin")}
            style={{
              background: "rgba(249,115,22,0.15)", border: "1px solid rgba(249,115,22,0.3)",
              borderRadius: 12, color: "#f97316",
              padding: "14px 32px", cursor: "pointer", fontSize: 15, fontWeight: 600,
              fontFamily: "inherit",
            }}
          >
            Admin Login
          </button>
        </div>
      </div>
    </div>
  );
}

function AuthView({ role, onLogin }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ mobile: "", email: "", password: "", name: "", otp: "" });
  const [otpSent, setOtpSent] = useState(false);

  const roleConfig = {
    customer: { color: "#6366f1", label: "Customer", icon: "users" },
    partner: { color: "#f97316", label: "Delivery Partner", icon: "truck" },
    admin: { color: "#22c55e", label: "Admin", icon: "star" },
  };
  const rc = roleConfig[role] || roleConfig.customer;

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20,
      background: "radial-gradient(ellipse at 30% 20%, rgba(99,102,241,0.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(249,115,22,0.06) 0%, transparent 60%)",
    }}>
      <div style={{
        width: "100%", maxWidth: 440,
        background: "rgba(15,15,26,0.95)",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: 24,
        padding: "40px 36px",
        backdropFilter: "blur(20px)",
        boxShadow: "0 40px 80px rgba(0,0,0,0.4)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: `${rc.color}20`, border: `1px solid ${rc.color}40`,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px", color: rc.color,
          }}>
            <Icon path={icons[rc.icon]} size={24} />
          </div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 24, color: "#fff", marginBottom: 8 }}>
            {rc.label} Portal
          </h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>SwiftKargo Nepal</p>
        </div>

        {role === "customer" && (
          <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login", "register", "otp"].map(t => (
              <button key={t}
                onClick={() => setTab(t)}
                style={{
                  flex: 1, padding: "8px 0", borderRadius: 8, border: "none",
                  background: tab === t ? rc.color : "transparent",
                  color: tab === t ? "#fff" : "rgba(255,255,255,0.5)",
                  cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit",
                  textTransform: "capitalize",
                }}
              >{t === "otp" ? "OTP Login" : t}</button>
            ))}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {(tab === "register") && (
            <input
              placeholder="Full Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              style={inputStyle}
            />
          )}
          {(tab !== "otp") && (
            <input
              placeholder={tab === "otp" ? "Mobile Number" : "Email or Mobile"}
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={inputStyle}
            />
          )}
          {tab === "otp" && (
            <>
              <input
                placeholder="Mobile Number (98XXXXXXXX)"
                value={form.mobile}
                onChange={e => setForm({ ...form, mobile: e.target.value })}
                style={inputStyle}
              />
              {!otpSent ? (
                <button
                  onClick={() => setOtpSent(true)}
                  style={{ ...btnStyle, background: `linear-gradient(135deg, ${rc.color}, ${rc.color}cc)` }}
                >
                  Send OTP via SMS
                </button>
              ) : (
                <>
                  <div style={{ fontSize: 12, color: "#22c55e", textAlign: "center" }}>✓ OTP sent to {form.mobile}</div>
                  <input
                    placeholder="Enter 6-digit OTP"
                    value={form.otp}
                    onChange={e => setForm({ ...form, otp: e.target.value })}
                    style={inputStyle}
                    maxLength={6}
                  />
                </>
              )}
            </>
          )}
          {(tab === "login" || tab === "register") && (
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              style={inputStyle}
            />
          )}
          {(tab !== "otp" || otpSent) && (
            <button
              onClick={() => onLogin(role)}
              style={{ ...btnStyle, background: `linear-gradient(135deg, ${rc.color}, ${rc.color}cc)` }}
            >
              {tab === "login" ? "Login" : tab === "register" ? "Create Account" : "Verify & Login"}
            </button>
          )}
        </div>

        <div style={{ textAlign: "center", marginTop: 20, color: "rgba(255,255,255,0.25)", fontSize: 13 }}>
          Demo: click button to enter as {role}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "rgba(255,255,255,0.05)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10,
  padding: "12px 16px",
  color: "#fff",
  fontSize: 14,
  outline: "none",
  fontFamily: "inherit",
  width: "100%",
  boxSizing: "border-box",
};

const btnStyle = {
  border: "none",
  borderRadius: 10,
  color: "#fff",
  padding: "13px 24px",
  cursor: "pointer",
  fontSize: 15,
  fontWeight: 700,
  fontFamily: "inherit",
  letterSpacing: "0.02em",
};

function CustomerDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("track");
  const [trackId, setTrackId] = useState("");
  const [trackResult, setTrackResult] = useState(null);

  const handleTrack = () => {
    const found = MOCK_SHIPMENTS.find(
      s => s.tracking_id.toLowerCase() === trackId.toLowerCase() ||
           s.order_id.toLowerCase() === trackId.toLowerCase()
    );
    setTrackResult(found || null);
  };

  return (
    <DashboardLayout role="customer" activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout}
      tabs={[
        { id: "track", label: "Track", icon: "search" },
        { id: "shipments", label: "My Orders", icon: "package" },
        { id: "history", label: "History", icon: "refresh" },
      ]}
    >
      {activeTab === "track" && (
        <div>
          <SectionHeader title="Track Your Parcel" subtitle="Enter tracking or order ID" />
          <div style={{ maxWidth: 520, display: "flex", gap: 10, marginBottom: 32 }}>
            <input
              value={trackId}
              onChange={e => setTrackId(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleTrack()}
              placeholder="e.g. SK2024KTM000123"
              style={{ ...inputStyle, flex: 1 }}
            />
            <button onClick={handleTrack} style={{ ...btnStyle, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", padding: "12px 20px" }}>
              <Icon path={icons.search} size={16} />
            </button>
          </div>
          {trackResult ? (
            <div style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, overflow: "hidden",
            }}>
              <div style={{ padding: "24px 28px", background: "rgba(99,102,241,0.08)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>TRACKING ID</div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 20, color: "#fff" }}>{trackResult.tracking_id}</div>
                  </div>
                  <StatusBadge status={trackResult.current_status} />
                </div>
                <div style={{ display: "flex", gap: 32, marginTop: 20, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>CONTENT</div>
                    <div style={{ color: "#fff", fontSize: 13, marginTop: 2 }}>{trackResult.content_description}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>WEIGHT</div>
                    <div style={{ color: "#fff", fontSize: 13, marginTop: 2 }}>{trackResult.weight} kg</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>EXPECTED</div>
                    <div style={{ color: "#fff", fontSize: 13, marginTop: 2 }}>{trackResult.estimated_delivery}</div>
                  </div>
                  {trackResult.is_cod && (
                    <div>
                      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>COD</div>
                      <div style={{ color: "#f97316", fontSize: 13, fontWeight: 600, marginTop: 2 }}>NPR {trackResult.cod_amount?.toLocaleString()}</div>
                    </div>
                  )}
                </div>
              </div>
              <div style={{ padding: "24px 28px" }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", marginBottom: 20 }}>Journey</div>
                <Timeline events={trackResult.timeline} />
              </div>
            </div>
          ) : trackId && (
            <EmptyState icon="search" title="Not Found" sub="Try SK2024KTM000123" />
          )}
          {!trackId && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", marginBottom: 16 }}>Recent Shipments</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {MOCK_SHIPMENTS.slice(0, 2).map(s => <ShipmentCard key={s.id} shipment={s} onClick={() => { setTrackId(s.tracking_id); setTrackResult(s); }} />)}
              </div>
            </div>
          )}
        </div>
      )}
      {activeTab === "shipments" && (
        <div>
          <SectionHeader title="My Orders" subtitle={`${MOCK_SHIPMENTS.length} total shipments`} />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK_SHIPMENTS.map(s => <ShipmentCard key={s.id} shipment={s} />)}
          </div>
        </div>
      )}
      {activeTab === "history" && (
        <div>
          <SectionHeader title="Delivery History" subtitle="All completed shipments" />
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK_SHIPMENTS.filter(s => s.current_status === "delivered").map(s => <ShipmentCard key={s.id} shipment={s} />)}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function PartnerDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [updateStatus, setUpdateStatus] = useState({});
  const [scanInput, setScanInput] = useState("");
  const [scanned, setScanned] = useState(null);

  const stats = [
    { label: "Assigned Today", value: "18", icon: "package", color: "#6366f1" },
    { label: "Delivered", value: "11", icon: "check", color: "#22c55e" },
    { label: "Pending", value: "7", icon: "truck", color: "#f97316" },
    { label: "COD Collected", value: "NPR 45,200", icon: "cod", color: "#f59e0b" },
  ];

  const handleScan = () => {
    const found = MOCK_SHIPMENTS.find(s => s.tracking_id === scanInput);
    setScanned(found || "not_found");
  };

  const handleStatusUpdate = (shipmentId, newStatus) => {
    setUpdateStatus(prev => ({ ...prev, [shipmentId]: newStatus }));
  };

  return (
    <DashboardLayout role="partner" activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout}
      tabs={[
        { id: "overview", label: "Overview", icon: "chart" },
        { id: "shipments", label: "My Parcels", icon: "package" },
        { id: "scan", label: "Scan & Update", icon: "scan" },
        { id: "cod", label: "COD", icon: "cod" },
      ]}
    >
      {activeTab === "overview" && (
        <div>
          <SectionHeader title="Partner Dashboard" subtitle="Rajan Lama • KTM-HUB-01 • Bike" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
            {stats.map((s, i) => <StatCard key={i} {...s} />)}
          </div>
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24 }}>
            <div style={{ fontWeight: 700, color: "#fff", marginBottom: 20 }}>Today's Route</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {MOCK_SHIPMENTS.map((s, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: 16,
                  padding: "12px 16px",
                  background: "rgba(255,255,255,0.03)", borderRadius: 10,
                  border: "1px solid rgba(255,255,255,0.06)",
                }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%",
                    background: "#6366f120", color: "#6366f1",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700,
                  }}>{i + 1}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>{s.receiver_name}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>{s.receiver_city} • {s.tracking_id}</div>
                  </div>
                  <StatusBadge status={updateStatus[s.id] || s.current_status} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {activeTab === "shipments" && (
        <div>
          <SectionHeader title="My Parcels" subtitle="Update delivery status" />
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {MOCK_SHIPMENTS.map(s => (
              <div key={s.id} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16, padding: "20px 24px",
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
                  <div>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#fff", fontSize: 16 }}>{s.tracking_id}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginTop: 2 }}>{s.receiver_name} • {s.receiver_city} • 📞 {s.receiver_mobile}</div>
                  </div>
                  <StatusBadge status={updateStatus[s.id] || s.current_status} />
                </div>
                {s.is_cod && (
                  <div style={{
                    background: "rgba(249,115,22,0.1)", border: "1px solid rgba(249,115,22,0.2)",
                    borderRadius: 8, padding: "8px 14px", marginBottom: 14, display: "inline-flex", gap: 8, alignItems: "center",
                  }}>
                    <Icon path={icons.cod} size={14} style={{ color: "#f97316" }} />
                    <span style={{ color: "#f97316", fontSize: 13, fontWeight: 600 }}>COD: NPR {s.cod_amount?.toLocaleString()}</span>
                  </div>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["picked", "out_for_delivery", "delivered", "failed"].map(st => (
                    <button key={st}
                      onClick={() => handleStatusUpdate(s.id, st)}
                      style={{
                        padding: "7px 14px",
                        borderRadius: 8,
                        border: `1px solid ${(updateStatus[s.id] || s.current_status) === st ? STATUS_CONFIG[st]?.color : "rgba(255,255,255,0.1)"}`,
                        background: (updateStatus[s.id] || s.current_status) === st ? `${STATUS_CONFIG[st]?.color}20` : "transparent",
                        color: (updateStatus[s.id] || s.current_status) === st ? STATUS_CONFIG[st]?.color : "rgba(255,255,255,0.5)",
                        cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
                      }}
                    >
                      {STATUS_CONFIG[st]?.label}
                    </button>
                  ))}
                  <button style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "rgba(255,255,255,0.4)", cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>
                    📷 Upload POD
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {activeTab === "scan" && (
        <div>
          <SectionHeader title="Scan & Update" subtitle="Scan barcode or enter tracking ID" />
          <div style={{
            background: "rgba(255,255,255,0.03)", border: "2px dashed rgba(255,255,255,0.1)",
            borderRadius: 20, padding: 40, textAlign: "center", marginBottom: 24,
          }}>
            <Icon path={icons.scan} size={48} style={{ color: "rgba(255,255,255,0.2)", margin: "0 auto 16px", display: "block" }} />
            <div style={{ color: "rgba(255,255,255,0.5)", marginBottom: 8 }}>Camera scanning (mobile app feature)</div>
            <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 13 }}>Or enter tracking ID manually below</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 24 }}>
            <input
              value={scanInput}
              onChange={e => setScanInput(e.target.value)}
              placeholder="Enter Tracking ID..."
              style={{ ...inputStyle, flex: 1 }}
            />
            <button onClick={handleScan} style={{ ...btnStyle, background: "linear-gradient(135deg, #f97316, #ea580c)", padding: "12px 20px" }}>
              Search
            </button>
          </div>
          {scanned && scanned !== "not_found" && (
            <div style={{ background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 16, padding: 24 }}>
              <div style={{ color: "#22c55e", fontWeight: 700, marginBottom: 12 }}>✓ Shipment Found</div>
              <div style={{ color: "#fff", fontSize: 15 }}>{scanned.tracking_id}</div>
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, marginTop: 4 }}>{scanned.receiver_name} → {scanned.receiver_city}</div>
            </div>
          )}
          {scanned === "not_found" && (
            <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 16, padding: 24, textAlign: "center", color: "#fca5a5" }}>
              Shipment not found. Check ID and retry.
            </div>
          )}
        </div>
      )}
      {activeTab === "cod" && (
        <div>
          <SectionHeader title="COD Collection" subtitle="Cash on delivery management" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
            <StatCard label="Total COD" value="NPR 78,500" color="#f59e0b" icon="cod" />
            <StatCard label="Collected" value="NPR 45,200" color="#22c55e" icon="check" />
            <StatCard label="Pending" value="NPR 33,300" color="#f97316" icon="wallet" />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK_SHIPMENTS.filter(s => s.is_cod).map(s => (
              <div key={s.id} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14, padding: "16px 20px",
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
              }}>
                <div>
                  <div style={{ color: "#fff", fontWeight: 600 }}>{s.receiver_name}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 2 }}>{s.tracking_id} • {s.receiver_city}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: "#f97316", fontWeight: 700, fontSize: 16 }}>NPR {s.cod_amount?.toLocaleString()}</span>
                  <button style={{
                    background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)",
                    borderRadius: 8, color: "#22c55e", padding: "6px 14px", cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
                  }}>Mark Collected</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState("analytics");
  const [newShipment, setNewShipment] = useState({ sender: "", receiver: "", city_from: "", city_to: "", weight: "", cod: "" });

  const tabs = [
    { id: "analytics", label: "Analytics", icon: "chart" },
    { id: "shipments", label: "Shipments", icon: "package" },
    { id: "partners", label: "Partners", icon: "truck" },
    { id: "hubs", label: "Hubs", icon: "hub" },
    { id: "create", label: "New Shipment", icon: "plus" },
    { id: "reports", label: "Reports", icon: "download" },
  ];

  const PARTNERS = [
    { name: "Rajan Lama", code: "P-0012", hub: "KTM-HUB-01", vehicle: "Bike", status: "active", delivered: 892 },
    { name: "Suresh Pokhrel", code: "P-0013", hub: "PKR-HUB-01", vehicle: "Van", status: "active", delivered: 634 },
    { name: "Binod Karki", code: "P-0014", hub: "BRT-HUB-01", vehicle: "Bike", status: "inactive", delivered: 412 },
  ];

  const HUBS = [
    { name: "Kathmandu Hub", code: "KTM-HUB-01", city: "Kathmandu", partners: 12, active: true },
    { name: "Pokhara Hub", code: "PKR-HUB-01", city: "Pokhara", partners: 7, active: true },
    { name: "Biratnagar Hub", code: "BRT-HUB-01", city: "Biratnagar", partners: 5, active: true },
    { name: "Butwal Hub", code: "BTW-HUB-01", city: "Butwal", partners: 4, active: false },
  ];

  const barData = [
    { day: "Mon", orders: 289, delivered: 241 },
    { day: "Tue", orders: 312, delivered: 278 },
    { day: "Wed", orders: 298, delivered: 265 },
    { day: "Thu", orders: 342, delivered: 302 },
    { day: "Fri", orders: 378, delivered: 334 },
    { day: "Sat", orders: 401, delivered: 356 },
    { day: "Sun", orders: 267, delivered: 234 },
  ];
  const maxOrders = Math.max(...barData.map(d => d.orders));

  return (
    <DashboardLayout role="admin" activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} tabs={tabs}>
      {activeTab === "analytics" && (
        <div>
          <SectionHeader title="Analytics Dashboard" subtitle="Today's performance overview" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
            <StatCard label="Total Orders Today" value={ANALYTICS.today.total} icon="package" color="#6366f1" sub="+12% vs yesterday" />
            <StatCard label="Delivered" value={ANALYTICS.today.delivered} icon="check" color="#22c55e" sub={`${Math.round(ANALYTICS.today.delivered/ANALYTICS.today.total*100)}% success rate`} />
            <StatCard label="In Transit" value={ANALYTICS.today.in_transit} icon="truck" color="#3b82f6" />
            <StatCard label="Failed" value={ANALYTICS.today.failed} icon="x" color="#ef4444" sub="3.5% failure rate" />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 28 }}>
            <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24 }}>
              <div style={{ fontWeight: 700, color: "#fff", marginBottom: 24, fontSize: 15 }}>Weekly Orders vs Delivered</div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height: 140 }}>
                {barData.map((d, i) => (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div style={{ width: "100%", display: "flex", gap: 2, alignItems: "flex-end", height: 120 }}>
                      <div style={{
                        flex: 1, borderRadius: "4px 4px 0 0",
                        background: "rgba(99,102,241,0.5)",
                        height: `${(d.orders / maxOrders) * 100}%`,
                        minHeight: 4,
                      }} title={`Orders: ${d.orders}`} />
                      <div style={{
                        flex: 1, borderRadius: "4px 4px 0 0",
                        background: "rgba(34,197,94,0.5)",
                        height: `${(d.delivered / maxOrders) * 100}%`,
                        minHeight: 4,
                      }} title={`Delivered: ${d.delivered}`} />
                    </div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>{d.day}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 20, marginTop: 12 }}>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(99,102,241,0.7)" }} />
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Orders</span>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(34,197,94,0.7)" }} />
                  <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>Delivered</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <StatCard label="Revenue Today" value={`NPR ${ANALYTICS.revenue.today.toLocaleString()}`} icon="cod" color="#f59e0b" />
              <StatCard label="COD Pending" value={`NPR ${ANALYTICS.revenue.cod_pending.toLocaleString()}`} icon="wallet" color="#f97316" />
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 16 }}>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 12 }}>Delivery Rate</div>
                <div style={{ height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 8, overflow: "hidden", marginBottom: 8 }}>
                  <div style={{ height: "100%", width: "89%", background: "linear-gradient(90deg, #22c55e, #16a34a)", borderRadius: 8 }} />
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#22c55e", fontFamily: "'Syne', sans-serif" }}>89%</div>
              </div>
            </div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 24 }}>
            <div style={{ fontWeight: 700, color: "#fff", marginBottom: 20, fontSize: 15 }}>Top Routes This Week</div>
            {ANALYTICS.top_routes.map((r, i) => (
              <div key={i} style={{ marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 13 }}>{r.route}</span>
                  <span style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{r.count}</span>
                </div>
                <div style={{ height: 4, background: "rgba(255,255,255,0.08)", borderRadius: 4 }}>
                  <div style={{
                    height: "100%",
                    width: `${(r.count / ANALYTICS.top_routes[0].count) * 100}%`,
                    background: `linear-gradient(90deg, #6366f1, #8b5cf6)`,
                    borderRadius: 4,
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "shipments" && (
        <div>
          <SectionHeader title="All Shipments" subtitle={`${MOCK_SHIPMENTS.length} total`}>
            <button style={{ ...btnStyle, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", padding: "10px 20px", fontSize: 13 }}>
              + New Shipment
            </button>
          </SectionHeader>
          <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
            {["All", "In Transit", "Delivered", "Failed", "Out for Delivery"].map(f => (
              <button key={f} style={{
                padding: "6px 16px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.1)",
                background: f === "All" ? "rgba(99,102,241,0.2)" : "transparent",
                color: f === "All" ? "#a5b4fc" : "rgba(255,255,255,0.5)",
                cursor: "pointer", fontSize: 13, fontFamily: "inherit",
              }}>{f}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {MOCK_SHIPMENTS.map(s => (
              <div key={s.id} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 12, padding: "16px 20px",
                display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: 16, alignItems: "center",
              }}>
                <div>
                  <div style={{ fontWeight: 700, color: "#fff", fontSize: 13, fontFamily: "'Syne', sans-serif" }}>{s.tracking_id}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 2 }}>{s.order_id}</div>
                </div>
                <div style={{ fontSize: 13 }}>
                  <div style={{ color: "rgba(255,255,255,0.7)" }}>{s.sender_city} → {s.receiver_city}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 1 }}>{s.content_description} • {s.weight}kg</div>
                </div>
                <div style={{ fontSize: 13 }}>
                  <div style={{ color: "#fff" }}>NPR {s.shipping_charge}</div>
                  {s.is_cod && <div style={{ color: "#f97316", fontSize: 12 }}>COD: {s.cod_amount?.toLocaleString()}</div>}
                </div>
                <StatusBadge status={s.current_status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "partners" && (
        <div>
          <SectionHeader title="Delivery Partners" subtitle={`${PARTNERS.length} registered`}>
            <button style={{ ...btnStyle, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", padding: "10px 20px", fontSize: 13 }}>+ Onboard Partner</button>
          </SectionHeader>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {PARTNERS.map((p, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 14, padding: "18px 22px",
                display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
              }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: "50%",
                    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "#fff", fontWeight: 700, fontSize: 16,
                  }}>{p.name.charAt(0)}</div>
                  <div>
                    <div style={{ color: "#fff", fontWeight: 600 }}>{p.name}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 2 }}>{p.code} • {p.hub} • {p.vehicle}</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ color: "#22c55e", fontWeight: 700, fontSize: 16 }}>{p.delivered}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>Delivered</div>
                  </div>
                  <span style={{
                    padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: p.status === "active" ? "rgba(34,197,94,0.15)" : "rgba(239,68,68,0.15)",
                    color: p.status === "active" ? "#22c55e" : "#ef4444",
                    border: `1px solid ${p.status === "active" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`,
                  }}>{p.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "hubs" && (
        <div>
          <SectionHeader title="Hub & Warehouse Management" subtitle={`${HUBS.length} hubs`}>
            <button style={{ ...btnStyle, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", padding: "10px 20px", fontSize: 13 }}>+ Add Hub</button>
          </SectionHeader>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {HUBS.map((h, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", border: `1px solid ${h.active ? "rgba(255,255,255,0.08)" : "rgba(239,68,68,0.15)"}`,
                borderRadius: 16, padding: 22,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                  <div style={{ color: "#6366f1" }}><Icon path={icons.hub} size={24} /></div>
                  <span style={{
                    padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                    background: h.active ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)",
                    color: h.active ? "#22c55e" : "#ef4444",
                    border: `1px solid ${h.active ? "rgba(34,197,94,0.25)" : "rgba(239,68,68,0.25)"}`,
                  }}>{h.active ? "Active" : "Inactive"}</span>
                </div>
                <div style={{ fontWeight: 700, color: "#fff", marginBottom: 4 }}>{h.name}</div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13, marginBottom: 16 }}>{h.code} • {h.city}</div>
                <div style={{ color: "#a5b4fc", fontSize: 20, fontWeight: 700 }}>{h.partners}</div>
                <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>Active Partners</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "create" && (
        <div>
          <SectionHeader title="Create New Shipment" subtitle="Book a new parcel manually" />
          <div style={{ maxWidth: 640 }}>
            <div style={{
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 20, padding: 28,
            }}>
              <div style={{ fontWeight: 600, color: "#fff", marginBottom: 20, display: "flex", gap: 8, alignItems: "center" }}>
                <Icon path={icons.arrow} size={16} style={{ color: "#6366f1" }} />
                Sender Details
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 28 }}>
                {[
                  { label: "Sender Name", key: "sender_name" },
                  { label: "Sender Mobile", key: "sender_mobile" },
                  { label: "Sender City", key: "sender_city" },
                  { label: "Sender Address", key: "sender_address" },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>{f.label}</div>
                    <input style={inputStyle} placeholder={f.label} />
                  </div>
                ))}
              </div>

              <div style={{ fontWeight: 600, color: "#fff", marginBottom: 20, display: "flex", gap: 8, alignItems: "center" }}>
                <Icon path={icons.map} size={16} style={{ color: "#f97316" }} />
                Receiver Details
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 28 }}>
                {[
                  { label: "Receiver Name", key: "receiver_name" },
                  { label: "Receiver Mobile", key: "receiver_mobile" },
                  { label: "Receiver City", key: "receiver_city" },
                  { label: "Receiver Address", key: "receiver_address" },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>{f.label}</div>
                    <input style={inputStyle} placeholder={f.label} />
                  </div>
                ))}
              </div>

              <div style={{ fontWeight: 600, color: "#fff", marginBottom: 20, display: "flex", gap: 8, alignItems: "center" }}>
                <Icon path={icons.package} size={16} style={{ color: "#22c55e" }} />
                Parcel Details
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 24 }}>
                {[
                  { label: "Weight (kg)", key: "weight" },
                  { label: "Declared Value (NPR)", key: "value" },
                  { label: "Content", key: "content" },
                ].map(f => (
                  <div key={f.key}>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 6 }}>{f.label}</div>
                    <input style={inputStyle} placeholder={f.label} />
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 24 }}>
                <label style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
                  <input type="checkbox" style={{ width: 16, height: 16, accentColor: "#f97316" }} />
                  <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>Cash on Delivery (COD)</span>
                </label>
                <input style={{ ...inputStyle, maxWidth: 160 }} placeholder="COD Amount (NPR)" />
              </div>

              <button style={{ ...btnStyle, background: "linear-gradient(135deg, #6366f1, #8b5cf6)", width: "100%", fontSize: 15 }}>
                📦 Book Shipment & Generate Label
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <div>
          <SectionHeader title="Reports & Exports" subtitle="Generate business reports" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {[
              { title: "Daily Shipment Report", desc: "All shipments for selected date", color: "#6366f1", format: "Excel + PDF" },
              { title: "COD Reconciliation", desc: "Cash collection vs pending", color: "#f97316", format: "Excel" },
              { title: "Partner Performance", desc: "Delivery rate per partner", color: "#22c55e", format: "PDF" },
              { title: "Route Analysis", desc: "Top routes and volume data", color: "#3b82f6", format: "Excel + PDF" },
              { title: "Failed Deliveries", desc: "Failed with reasons", color: "#ef4444", format: "Excel" },
              { title: "Revenue Summary", desc: "Revenue breakdown by district", color: "#f59e0b", format: "PDF" },
            ].map((r, i) => (
              <div key={i} style={{
                background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 16, padding: 24,
              }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, color: "#fff", marginBottom: 8 }}>{r.title}</div>
                  <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 13 }}>{r.desc}</div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <div style={{ fontSize: 11, color: r.color, background: `${r.color}15`, border: `1px solid ${r.color}30`, padding: "3px 10px", borderRadius: 20 }}>
                    {r.format}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                  <input type="date" style={{ ...inputStyle, fontSize: 13, flex: 1 }} defaultValue="2024-12-20" />
                  <button style={{
                    background: `${r.color}20`, border: `1px solid ${r.color}40`,
                    borderRadius: 8, color: r.color, padding: "8px 14px",
                    cursor: "pointer", fontSize: 13, fontFamily: "inherit", fontWeight: 600,
                    display: "flex", alignItems: "center", gap: 6,
                  }}>
                    <Icon path={icons.download} size={14} /> Export
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

// ─── Layout & Helpers ─────────────────────────────────────────────────────────

function ShipmentCard({ shipment: s, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
      borderRadius: 14, padding: "16px 20px", cursor: onClick ? "pointer" : "default",
      transition: "all 0.2s",
    }}
      onMouseEnter={e => onClick && (e.currentTarget.style.border = "1px solid rgba(99,102,241,0.3)")}
      onMouseLeave={e => onClick && (e.currentTarget.style.border = "1px solid rgba(255,255,255,0.07)")}
    >
      <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, color: "#fff", fontSize: 15, letterSpacing: "0.03em" }}>
            {s.tracking_id}
          </div>
          <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 3 }}>
            {s.sender_city} → {s.receiver_city} • {s.content_description} • {s.weight}kg
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          {s.is_cod && (
            <span style={{ fontSize: 11, color: "#f97316", background: "rgba(249,115,22,0.12)", border: "1px solid rgba(249,115,22,0.25)", padding: "3px 8px", borderRadius: 20 }}>
              COD
            </span>
          )}
          <StatusBadge status={s.current_status} />
        </div>
      </div>
      <div style={{ display: "flex", gap: 20, marginTop: 12, fontSize: 12 }}>
        <span style={{ color: "rgba(255,255,255,0.3)" }}>📅 Booked {s.created_at}</span>
        <span style={{ color: "rgba(255,255,255,0.3)" }}>🏠 {s.receiver_name}</span>
        {s.is_cod && <span style={{ color: "#f97316" }}>NPR {s.cod_amount?.toLocaleString()}</span>}
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, children }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
      <div>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 22, color: "#fff", margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, marginTop: 4, margin: 0 }}>{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign: "center", padding: 60, color: "rgba(255,255,255,0.3)" }}>
      <Icon path={icons[icon]} size={48} />
      <div style={{ fontWeight: 600, marginTop: 16, color: "rgba(255,255,255,0.4)" }}>{title}</div>
      {sub && <div style={{ fontSize: 13, marginTop: 8 }}>{sub}</div>}
    </div>
  );
}

function DashboardLayout({ role, activeTab, setActiveTab, onLogout, tabs, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const roleConfig = {
    customer: { color: "#6366f1", label: "Customer", initial: "C" },
    partner: { color: "#f97316", label: "Partner", initial: "P" },
    admin: { color: "#22c55e", label: "Admin", initial: "A" },
  };
  const rc = roleConfig[role];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#0a0a14" }}>
      {/* Sidebar */}
      <div style={{
        width: 220, background: "rgba(255,255,255,0.02)", borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0,
        position: "sticky", top: 0, height: "100vh", overflowY: "auto",
      }}>
        <div style={{ padding: "0 20px", marginBottom: 32 }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 18, color: "#fff", letterSpacing: "0.02em" }}>
            Swift<span style={{ color: rc.color }}>Kargo</span>
          </div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 4 }}>Nepal Logistics</div>
        </div>

        <div style={{ flex: 1, padding: "0 10px", display: "flex", flexDirection: "column", gap: 2 }}>
          {tabs.map(tab => (
            <button key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 14px", borderRadius: 10, border: "none",
                background: activeTab === tab.id ? `${rc.color}18` : "transparent",
                color: activeTab === tab.id ? rc.color : "rgba(255,255,255,0.45)",
                cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit",
                textAlign: "left", width: "100%",
                borderLeft: activeTab === tab.id ? `3px solid ${rc.color}` : "3px solid transparent",
                transition: "all 0.2s",
              }}
            >
              <Icon path={icons[tab.icon]} size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ padding: "16px 14px", borderTop: "1px solid rgba(255,255,255,0.06)", marginTop: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: `linear-gradient(135deg, ${rc.color}, ${rc.color}99)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: 13,
            }}>{rc.initial}</div>
            <div>
              <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>Demo {rc.label}</div>
              <div style={{ color: "rgba(255,255,255,0.3)", fontSize: 11 }}>{role}@swiftkargo.np</div>
            </div>
          </div>
          <button
            onClick={onLogout}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)",
              background: "transparent", color: "rgba(255,255,255,0.4)",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit", width: "100%",
            }}
          >
            <Icon path={icons.logout} size={14} /> Logout
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, padding: "32px 32px", overflowY: "auto", minWidth: 0 }}>
        {children}
      </div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [view, setView] = useState("landing");
  const [authRole, setAuthRole] = useState(null);
  const [loggedInRole, setLoggedInRole] = useState(null);

  useEffect(() => {
    // Load Syne font
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&display=swap";
    document.head.appendChild(link);
  }, []);

  const handleNavigate = (target, role) => {
    setView(target);
    if (role) setAuthRole(role);
  };

  const handleLogin = (role) => {
    setLoggedInRole(role);
    setView(`${role}-dashboard`);
  };

  const handleLogout = () => {
    setLoggedInRole(null);
    setAuthRole(null);
    setView("landing");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a14",
      color: "#fff",
      fontFamily: "'Syne', -apple-system, BlinkMacSystemFont, sans-serif",
    }}>
      {/* Nav Bar */}
      {view === "landing" && (
        <nav style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "16px 32px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          position: "sticky", top: 0, zIndex: 100,
          background: "rgba(10,10,20,0.85)",
          backdropFilter: "blur(20px)",
        }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, letterSpacing: "0.02em" }}>
            Swift<span style={{ color: "#6366f1" }}>Kargo</span>
            <span style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginLeft: 8, fontWeight: 400 }}>Nepal</span>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { label: "Customer", role: "customer", color: "#6366f1" },
              { label: "Partner", role: "partner", color: "#f97316" },
              { label: "Admin", role: "admin", color: "#22c55e" },
            ].map(p => (
              <button key={p.role}
                onClick={() => handleNavigate("auth", p.role)}
                style={{
                  padding: "8px 16px", borderRadius: 8,
                  border: `1px solid ${p.color}40`,
                  background: `${p.color}10`,
                  color: p.color, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "inherit",
                }}
              >{p.label}</button>
            ))}
          </div>
        </nav>
      )}

      {view === "landing" && <LandingView onNavigate={handleNavigate} />}
      {view === "auth" && <AuthView role={authRole} onLogin={handleLogin} />}
      {view === "customer-dashboard" && <CustomerDashboard onLogout={handleLogout} />}
      {view === "partner-dashboard" && <PartnerDashboard onLogout={handleLogout} />}
      {view === "admin-dashboard" && <AdminDashboard onLogout={handleLogout} />}
    </div>
  );
}
