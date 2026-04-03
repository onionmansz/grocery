import { useState, useEffect, useRef, useMemo } from "react";

// ─── Mock Data ───────────────────────────────────────────────
const STORES = [
  { id: "s1", name: "No Frills", banner: "Loblaws", color: "#FFD700", lat: 43.6532, lng: -79.3832, address: "280 Queen St W, Toronto" },
  { id: "s2", name: "Loblaws", banner: "Loblaws", color: "#E31837", lat: 43.6612, lng: -79.3954, address: "585 Queen St W, Toronto" },
  { id: "s3", name: "Metro", banner: "Metro", color: "#003DA5", lat: 43.6455, lng: -79.3801, address: "250 Front St W, Toronto" },
  { id: "s4", name: "Walmart", banner: "Walmart", color: "#0071CE", lat: 43.6370, lng: -79.4289, address: "900 Dufferin St, Toronto" },
  { id: "s5", name: "FreshCo", banner: "Sobeys", color: "#00843D", lat: 43.6598, lng: -79.3472, address: "145 Parliament St, Toronto" },
  { id: "s6", name: "Food Basics", banner: "Metro", color: "#FF6600", lat: 43.6721, lng: -79.4130, address: "777 Bathurst St, Toronto" },
];

const CATEGORIES = ["Produce", "Dairy", "Meat", "Bakery", "Pantry", "Frozen", "Beverages", "Snacks"];

const ITEMS = [
  { id: "i1", name: "Bananas", brand: "", category: "Produce", unit: "kg", size: "1 kg", img: "🍌" },
  { id: "i2", name: "2% Milk", brand: "Neilson", category: "Dairy", unit: "L", size: "4 L", img: "🥛" },
  { id: "i3", name: "Chicken Breast", brand: "", category: "Meat", unit: "kg", size: "1 kg", img: "🍗" },
  { id: "i4", name: "White Bread", brand: "Dempster's", category: "Bakery", unit: "loaf", size: "675 g", img: "🍞" },
  { id: "i5", name: "Large Eggs", brand: "Gray Ridge", category: "Dairy", unit: "doz", size: "12 pk", img: "🥚" },
  { id: "i6", name: "Cheddar Cheese", brand: "Black Diamond", category: "Dairy", unit: "block", size: "400 g", img: "🧀" },
  { id: "i7", name: "Pasta", brand: "Barilla", category: "Pantry", unit: "box", size: "454 g", img: "🍝" },
  { id: "i8", name: "Tomato Sauce", brand: "Rao's", category: "Pantry", unit: "jar", size: "660 mL", img: "🫙" },
  { id: "i9", name: "Frozen Pizza", brand: "Dr. Oetker", category: "Frozen", unit: "each", size: "410 g", img: "🍕" },
  { id: "i10", name: "Orange Juice", brand: "Tropicana", category: "Beverages", unit: "carton", size: "1.75 L", img: "🧃" },
  { id: "i11", name: "Greek Yogurt", brand: "Oikos", category: "Dairy", unit: "tub", size: "750 g", img: "🥄" },
  { id: "i12", name: "Ground Beef", brand: "", category: "Meat", unit: "kg", size: "1 kg", img: "🥩" },
  { id: "i13", name: "Avocados", brand: "", category: "Produce", unit: "each", size: "1 pc", img: "🥑" },
  { id: "i14", name: "Butter", brand: "Lactantia", category: "Dairy", unit: "block", size: "454 g", img: "🧈" },
  { id: "i15", name: "Rice", brand: "Uncle Ben's", category: "Pantry", unit: "bag", size: "2 kg", img: "🍚" },
  { id: "i16", name: "Potato Chips", brand: "Lay's", category: "Snacks", unit: "bag", size: "235 g", img: "🥔" },
  { id: "i17", name: "Apples", brand: "Honeycrisp", category: "Produce", unit: "kg", size: "1 kg", img: "🍎" },
  { id: "i18", name: "Broccoli", brand: "", category: "Produce", unit: "head", size: "1 head", img: "🥦" },
  { id: "i19", name: "Bacon", brand: "Maple Leaf", category: "Meat", unit: "pkg", size: "375 g", img: "🥓" },
  { id: "i20", name: "Cereal", brand: "Cheerios", category: "Pantry", unit: "box", size: "430 g", img: "🥣" },
];

// Seeded price generation for consistency
function generatePrices() {
  const prices = {};
  const basePrices = {
    i1: 1.52, i2: 5.99, i3: 13.49, i4: 3.49, i5: 4.29,
    i6: 7.99, i7: 2.49, i8: 9.49, i9: 5.99, i10: 5.49,
    i11: 6.49, i12: 9.99, i13: 2.49, i14: 6.99, i15: 7.49,
    i16: 4.49, i17: 5.49, i18: 3.29, i19: 7.49, i20: 5.99
  };
  const storeVariance = { s1: -0.12, s2: 0.08, s3: 0.05, s4: -0.08, s5: -0.06, s6: -0.10 };
  const onSale = { "i3-s1": true, "i7-s4": true, "i10-s5": true, "i14-s2": true, "i5-s6": true, "i9-s3": true, "i16-s1": true, "i20-s4": true };
  
  ITEMS.forEach(item => {
    prices[item.id] = {};
    STORES.forEach(store => {
      const base = basePrices[item.id];
      const variance = storeVariance[store.id];
      const jitter = ((item.id.charCodeAt(1) * store.id.charCodeAt(1)) % 50 - 25) / 100;
      let price = base * (1 + variance + jitter);
      const isSale = onSale[`${item.id}-${store.id}`];
      if (isSale) price *= 0.75;
      prices[item.id][store.id] = {
        price: Math.round(price * 100) / 100,
        onSale: !!isSale,
        source: isSale ? "flyer" : Math.random() > 0.3 ? "retailer" : "community",
        freshness: isSale ? "Today" : Math.random() > 0.5 ? "Today" : "2d ago"
      };
    });
  });
  return prices;
}

function generateHistory(basePrice) {
  const points = [];
  let price = basePrice * 0.92;
  for (let i = 90; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    price += (Math.random() - 0.45) * 0.15;
    price = Math.max(basePrice * 0.7, Math.min(basePrice * 1.2, price));
    points.push({ date: d.toISOString().slice(0, 10), price: Math.round(price * 100) / 100 });
  }
  return points;
}

const PRICES = generatePrices();

// ─── Helpers ─────────────────────────────────────────────────
const fmt = (n) => `$${n.toFixed(2)}`;

function getTrend(itemId) {
  const prices = Object.values(PRICES[itemId]).map(p => p.price);
  const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
  const min = Math.min(...prices);
  if (min < avg * 0.82) return { label: "On Sale", color: "#16a34a", bg: "#dcfce7" };
  if (min < avg * 0.92) return { label: "Below Avg", color: "#2563eb", bg: "#dbeafe" };
  return { label: "Stable", color: "#6b7280", bg: "#f3f4f6" };
}

function optimizeMultiStore(list) {
  // For each item, find the cheapest store
  const assignments = {};
  let totalSavings = 0;
  list.forEach(({ itemId, qty }) => {
    const storePrices = PRICES[itemId];
    let cheapest = null;
    let cheapestPrice = Infinity;
    Object.entries(storePrices).forEach(([storeId, data]) => {
      if (data.price < cheapestPrice) {
        cheapestPrice = data.price;
        cheapest = storeId;
      }
    });
    if (!assignments[cheapest]) assignments[cheapest] = [];
    assignments[cheapest].push({ itemId, qty, price: cheapestPrice });

    // Find most expensive to calc savings
    const maxPrice = Math.max(...Object.values(storePrices).map(d => d.price));
    totalSavings += (maxPrice - cheapestPrice) * qty;
  });
  return { assignments, totalSavings: Math.round(totalSavings * 100) / 100 };
}

// ─── Styles ──────────────────────────────────────────────────
const font = `'DM Sans', system-ui, -apple-system, sans-serif`;
const monoFont = `'JetBrains Mono', 'SF Mono', monospace`;

const theme = {
  bg: "#FAFAF8",
  surface: "#FFFFFF",
  surfaceAlt: "#F5F5F0",
  border: "#E8E8E3",
  borderFocus: "#2D6A4F",
  text: "#1A1A18",
  textSec: "#6B6B66",
  textTert: "#9B9B96",
  accent: "#2D6A4F",
  accentLight: "#E8F5E9",
  accentDark: "#1B4332",
  sale: "#D64933",
  saleBg: "#FFF0ED",
  premium: "#7C5CFC",
  premiumBg: "#F0EDFF",
  premiumLight: "#E8E3FF",
  warn: "#E6A817",
  warnBg: "#FFF8E1",
};

// ─── Components ──────────────────────────────────────────────
function Badge({ children, color, bg }) {
  return (
    <span style={{
      display: "inline-block", padding: "2px 8px", borderRadius: 99,
      fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
      color, backgroundColor: bg, whiteSpace: "nowrap"
    }}>{children}</span>
  );
}

function SourceBadge({ source }) {
  const map = {
    retailer: { label: "Retailer", color: theme.accent, bg: theme.accentLight },
    flyer: { label: "Flyer", color: theme.sale, bg: theme.saleBg },
    community: { label: "Community", color: theme.warn, bg: theme.warnBg },
  };
  const s = map[source] || map.retailer;
  return <Badge color={s.color} bg={s.bg}>{s.label}</Badge>;
}

function Tab({ active, children, onClick, badge }) {
  return (
    <button onClick={onClick} style={{
      padding: "10px 16px", border: "none", cursor: "pointer",
      background: "transparent", fontFamily: font, fontSize: 14, fontWeight: 500,
      color: active ? theme.accent : theme.textSec,
      borderBottom: active ? `2px solid ${theme.accent}` : "2px solid transparent",
      display: "flex", alignItems: "center", gap: 6, transition: "all 0.15s",
    }}>
      {children}
      {badge != null && badge > 0 && (
        <span style={{
          background: theme.accent, color: "#fff", borderRadius: 99,
          fontSize: 11, fontWeight: 700, padding: "1px 7px", minWidth: 18,
          textAlign: "center", lineHeight: "18px"
        }}>{badge}</span>
      )}
    </button>
  );
}

function MiniChart({ data, width = 120, height = 36 }) {
  if (!data || data.length < 2) return null;
  const prices = data.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((d.price - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  const trending = prices[prices.length - 1] > prices[Math.floor(prices.length / 2)];
  return (
    <svg width={width} height={height} style={{ display: "block" }}>
      <polyline points={points} fill="none" stroke={trending ? theme.sale : theme.accent}
        strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PriceHistoryChart({ data, width = 600, height = 200 }) {
  if (!data || data.length < 2) return null;
  const prices = data.map(d => d.price);
  const min = Math.min(...prices) * 0.95;
  const max = Math.max(...prices) * 1.05;
  const range = max - min || 1;
  const padL = 50, padR = 16, padT = 16, padB = 32;
  const cw = width - padL - padR;
  const ch = height - padT - padB;

  const points = data.map((d, i) => {
    const x = padL + (i / (data.length - 1)) * cw;
    const y = padT + ch - ((d.price - min) / range) * ch;
    return { x, y, ...d };
  });
  const line = points.map(p => `${p.x},${p.y}`).join(" ");
  const areaPath = `M${points[0].x},${padT + ch} ${points.map(p => `L${p.x},${p.y}`).join(" ")} L${points[points.length-1].x},${padT + ch} Z`;

  const yTicks = 5;
  const yLines = Array.from({ length: yTicks }, (_, i) => {
    const val = min + (range / (yTicks - 1)) * i;
    const y = padT + ch - ((val - min) / range) * ch;
    return { val, y };
  });

  const monthLabels = [];
  let lastMonth = "";
  points.forEach(p => {
    const m = p.date.slice(0, 7);
    if (m !== lastMonth) { monthLabels.push(p); lastMonth = m; }
  });

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", maxWidth: width, height: "auto" }}>
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.accent} stopOpacity={0.15} />
          <stop offset="100%" stopColor={theme.accent} stopOpacity={0} />
        </linearGradient>
      </defs>
      {yLines.map((yl, i) => (
        <g key={i}>
          <line x1={padL} x2={width - padR} y1={yl.y} y2={yl.y} stroke={theme.border} strokeWidth={1} />
          <text x={padL - 8} y={yl.y + 4} textAnchor="end" fill={theme.textTert} fontSize={10} fontFamily={monoFont}>{fmt(yl.val)}</text>
        </g>
      ))}
      {monthLabels.map((ml, i) => (
        <text key={i} x={ml.x} y={height - 8} textAnchor="middle" fill={theme.textTert} fontSize={10} fontFamily={font}>
          {new Date(ml.date).toLocaleDateString("en-CA", { month: "short" })}
        </text>
      ))}
      <path d={areaPath} fill="url(#areaGrad)" />
      <polyline points={line} fill="none" stroke={theme.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points[points.length-1].x} cy={points[points.length-1].y} r={4} fill={theme.accent} />
    </svg>
  );
}

// ─── Search View ─────────────────────────────────────────────
function SearchView({ onAddToList, listItems }) {
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("price");
  const [historyStore, setHistoryStore] = useState(null);
  const inputRef = useRef(null);

  const results = useMemo(() => {
    let items = ITEMS;
    if (category !== "All") items = items.filter(i => i.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(i =>
        i.name.toLowerCase().includes(q) || i.brand.toLowerCase().includes(q) || i.category.toLowerCase().includes(q)
      );
    }
    return items;
  }, [query, category]);

  const itemPrices = selectedItem
    ? STORES.map(store => ({ store, ...PRICES[selectedItem.id][store.id] }))
        .sort((a, b) => sortBy === "price" ? a.price - b.price : a.store.name.localeCompare(b.store.name))
    : [];

  const inList = (itemId) => listItems.some(li => li.itemId === itemId);

  if (selectedItem) {
    const cheapest = Math.min(...itemPrices.map(p => p.price));
    const trend = getTrend(selectedItem.id);
    const historyData = generateHistory(itemPrices[0].price);

    return (
      <div>
        <button onClick={() => setSelectedItem(null)} style={{
          background: "none", border: "none", color: theme.accent, fontFamily: font,
          fontSize: 14, cursor: "pointer", padding: "0 0 12px", display: "flex", alignItems: "center", gap: 4
        }}>← Back to results</button>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 40 }}>{selectedItem.img}</span>
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: theme.text }}>{selectedItem.name}</h2>
            <p style={{ margin: "2px 0 0", color: theme.textSec, fontSize: 13 }}>
              {selectedItem.brand && `${selectedItem.brand} · `}{selectedItem.size} · {selectedItem.category}
            </p>
          </div>
          <div style={{ marginLeft: "auto" }}>
            <Badge color={trend.color} bg={trend.bg}>{trend.label}</Badge>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button onClick={() => setSortBy("price")} style={{
            padding: "6px 14px", borderRadius: 8, border: `1px solid ${sortBy === "price" ? theme.accent : theme.border}`,
            background: sortBy === "price" ? theme.accentLight : theme.surface, color: sortBy === "price" ? theme.accent : theme.textSec,
            fontFamily: font, fontSize: 13, fontWeight: 500, cursor: "pointer"
          }}>Sort: Price</button>
          <button onClick={() => setSortBy("name")} style={{
            padding: "6px 14px", borderRadius: 8, border: `1px solid ${sortBy === "name" ? theme.accent : theme.border}`,
            background: sortBy === "name" ? theme.accentLight : theme.surface, color: sortBy === "name" ? theme.accent : theme.textSec,
            fontFamily: font, fontSize: 13, fontWeight: 500, cursor: "pointer"
          }}>Sort: Store</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {itemPrices.map(({ store, price, onSale, source, freshness }, idx) => (
            <div key={store.id} style={{
              display: "flex", alignItems: "center", padding: "12px 14px",
              background: idx === 0 && sortBy === "price" ? theme.accentLight : theme.surface,
              borderRadius: 10, border: `1px solid ${idx === 0 && sortBy === "price" ? theme.borderFocus : theme.border}`,
              gap: 12, transition: "all 0.15s"
            }}>
              <div style={{
                width: 8, height: 36, borderRadius: 4, background: store.color, flexShrink: 0
              }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>{store.name}</div>
                <div style={{ fontSize: 12, color: theme.textTert, marginTop: 1 }}>{store.address}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  {onSale && <Badge color={theme.sale} bg={theme.saleBg}>SALE</Badge>}
                  <span style={{
                    fontFamily: monoFont, fontWeight: 700, fontSize: 18,
                    color: price === cheapest ? theme.accent : theme.text
                  }}>{fmt(price)}</span>
                </div>
                <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                  <SourceBadge source={source} />
                  <span style={{ fontSize: 11, color: theme.textTert }}>{freshness}</span>
                </div>
              </div>
              {!inList(selectedItem.id) && (
                <button onClick={() => onAddToList(selectedItem.id)} style={{
                  padding: "6px 10px", borderRadius: 8, border: `1px solid ${theme.border}`,
                  background: theme.surface, cursor: "pointer", fontFamily: font, fontSize: 18,
                  color: theme.accent, lineHeight: 1
                }} title="Add to list">+</button>
              )}
              {inList(selectedItem.id) && (
                <span style={{ fontSize: 12, color: theme.accent, fontWeight: 600, padding: "6px 8px" }}>✓ Listed</span>
              )}
            </div>
          ))}
        </div>

        {/* Price History */}
        <div style={{ marginTop: 24, padding: 16, background: theme.surface, borderRadius: 12, border: `1px solid ${theme.border}` }}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600, color: theme.text }}>90-Day Price History</h3>
          <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
            <button onClick={() => setHistoryStore(null)} style={{
              padding: "4px 10px", borderRadius: 6, border: `1px solid ${!historyStore ? theme.accent : theme.border}`,
              background: !historyStore ? theme.accentLight : "transparent", fontFamily: font, fontSize: 12,
              color: !historyStore ? theme.accent : theme.textSec, cursor: "pointer", fontWeight: 500
            }}>All Stores</button>
            {STORES.slice(0, 4).map(s => (
              <button key={s.id} onClick={() => setHistoryStore(s.id)} style={{
                padding: "4px 10px", borderRadius: 6, border: `1px solid ${historyStore === s.id ? s.color : theme.border}`,
                background: historyStore === s.id ? s.color + "18" : "transparent", fontFamily: font, fontSize: 12,
                color: historyStore === s.id ? s.color : theme.textSec, cursor: "pointer", fontWeight: 500
              }}>{s.name}</button>
            ))}
          </div>
          <PriceHistoryChart data={historyData} />
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: theme.textTert }}>
            <span>90-day low: <strong style={{ color: theme.accent }}>{fmt(Math.min(...historyData.map(d => d.price)))}</strong></span>
            <span>90-day high: <strong style={{ color: theme.sale }}>{fmt(Math.max(...historyData.map(d => d.price)))}</strong></span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Search bar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, background: theme.surface,
        border: `1.5px solid ${theme.border}`, borderRadius: 12, padding: "10px 14px",
        marginBottom: 14, transition: "border 0.15s",
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={theme.textTert} strokeWidth="2.5" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="7"/><line x1="16" y1="16" x2="21" y2="21"/></svg>
        <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search groceries..." style={{
            flex: 1, border: "none", outline: "none", fontFamily: font, fontSize: 15,
            color: theme.text, background: "transparent", fontWeight: 500
          }} />
        {query && <button onClick={() => { setQuery(""); inputRef.current?.focus(); }} style={{
          background: theme.surfaceAlt, border: "none", borderRadius: 99, width: 22, height: 22,
          cursor: "pointer", fontSize: 12, color: theme.textSec, lineHeight: "22px"
        }}>✕</button>}
      </div>

      {/* Categories */}
      <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 12, marginBottom: 4 }}>
        {["All", ...CATEGORIES].map(cat => (
          <button key={cat} onClick={() => setCategory(cat)} style={{
            padding: "5px 14px", borderRadius: 99, whiteSpace: "nowrap",
            border: `1px solid ${category === cat ? theme.accent : theme.border}`,
            background: category === cat ? theme.accent : theme.surface,
            color: category === cat ? "#fff" : theme.textSec,
            fontFamily: font, fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.15s"
          }}>{cat}</button>
        ))}
      </div>

      {/* Results */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {results.map(item => {
          const prices = PRICES[item.id];
          const allPrices = Object.values(prices).map(p => p.price);
          const lowest = Math.min(...allPrices);
          const highest = Math.max(...allPrices);
          const anySale = Object.values(prices).some(p => p.onSale);
          const cheapestStore = STORES.find(s => prices[s.id].price === lowest);
          const trend = getTrend(item.id);
          const historyData = generateHistory(lowest);

          return (
            <div key={item.id} onClick={() => setSelectedItem(item)} style={{
              display: "flex", alignItems: "center", padding: "12px 14px",
              background: theme.surface, borderRadius: 10, border: `1px solid ${theme.border}`,
              cursor: "pointer", gap: 12, transition: "border 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = theme.borderFocus}
            onMouseLeave={e => e.currentTarget.style.borderColor = theme.border}>
              <span style={{ fontSize: 28, lineHeight: 1 }}>{item.img}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>
                  {item.name}
                  {anySale && <span style={{ color: theme.sale, fontSize: 11, fontWeight: 700, marginLeft: 6 }}>SALE</span>}
                </div>
                <div style={{ fontSize: 12, color: theme.textTert, marginTop: 1 }}>
                  {item.brand && `${item.brand} · `}{item.size} · Lowest at {cheapestStore?.name}
                </div>
              </div>
              <MiniChart data={historyData} width={64} height={28} />
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontFamily: monoFont, fontWeight: 700, fontSize: 16, color: theme.accent }}>{fmt(lowest)}</div>
                <div style={{ fontSize: 11, color: theme.textTert }}>{fmt(highest)} high</div>
              </div>
            </div>
          );
        })}
        {results.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: theme.textTert, fontSize: 14 }}>
            No items match "{query}"
          </div>
        )}
      </div>
    </div>
  );
}

// ─── List View ───────────────────────────────────────────────
function ListView({ list, setList, onRemove }) {
  const [showOptimizer, setShowOptimizer] = useState(false);

  const storeTotals = useMemo(() => {
    return STORES.map(store => {
      const total = list.reduce((sum, { itemId, qty }) => {
        return sum + PRICES[itemId][store.id].price * qty;
      }, 0);
      return { store, total: Math.round(total * 100) / 100 };
    }).sort((a, b) => a.total - b.total);
  }, [list]);

  const optimized = useMemo(() => optimizeMultiStore(list), [list]);

  const updateQty = (itemId, delta) => {
    setList(prev => prev.map(li =>
      li.itemId === itemId ? { ...li, qty: Math.max(1, li.qty + delta) } : li
    ));
  };

  if (list.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🛒</div>
        <h3 style={{ margin: "0 0 8px", color: theme.text, fontSize: 18, fontWeight: 600 }}>Your list is empty</h3>
        <p style={{ color: theme.textSec, fontSize: 14, margin: 0 }}>Search for items and add them to your list to compare store totals.</p>
      </div>
    );
  }

  return (
    <div>
      {/* List items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
        {list.map(({ itemId, qty }) => {
          const item = ITEMS.find(i => i.id === itemId);
          const cheapest = Math.min(...Object.values(PRICES[itemId]).map(p => p.price));
          return (
            <div key={itemId} style={{
              display: "flex", alignItems: "center", padding: "10px 14px",
              background: theme.surface, borderRadius: 10, border: `1px solid ${theme.border}`, gap: 10,
            }}>
              <span style={{ fontSize: 24 }}>{item.img}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>{item.name}</div>
                <div style={{ fontSize: 12, color: theme.textTert }}>{item.brand && `${item.brand} · `}{item.size}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button onClick={() => updateQty(itemId, -1)} style={{
                  width: 28, height: 28, borderRadius: 8, border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt, cursor: "pointer", fontSize: 16, fontWeight: 700,
                  color: theme.textSec, display: "flex", alignItems: "center", justifyContent: "center"
                }}>−</button>
                <span style={{ fontFamily: monoFont, fontWeight: 600, fontSize: 14, width: 20, textAlign: "center" }}>{qty}</span>
                <button onClick={() => updateQty(itemId, 1)} style={{
                  width: 28, height: 28, borderRadius: 8, border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt, cursor: "pointer", fontSize: 16, fontWeight: 700,
                  color: theme.textSec, display: "flex", alignItems: "center", justifyContent: "center"
                }}>+</button>
              </div>
              <span style={{ fontFamily: monoFont, fontWeight: 700, fontSize: 14, color: theme.text, minWidth: 52, textAlign: "right" }}>
                {fmt(cheapest * qty)}
              </span>
              <button onClick={() => onRemove(itemId)} style={{
                background: "none", border: "none", cursor: "pointer", color: theme.textTert, fontSize: 16, padding: 4
              }}>✕</button>
            </div>
          );
        })}
      </div>

      {/* Single-store totals (FREE) */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: theme.text }}>Single-Store Totals</h3>
          <Badge color={theme.accent} bg={theme.accentLight}>FREE</Badge>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {storeTotals.map(({ store, total }, idx) => (
            <div key={store.id} style={{
              display: "flex", alignItems: "center", padding: "10px 14px",
              background: idx === 0 ? theme.accentLight : theme.surface, borderRadius: 10,
              border: `1px solid ${idx === 0 ? theme.borderFocus : theme.border}`, gap: 10,
            }}>
              <div style={{ width: 6, height: 28, borderRadius: 3, background: store.color, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>{store.name}</div>
                <div style={{ fontSize: 12, color: theme.textTert }}>{store.address}</div>
              </div>
              <span style={{ fontFamily: monoFont, fontWeight: 700, fontSize: 18, color: idx === 0 ? theme.accent : theme.text }}>
                {fmt(total)}
              </span>
              {idx === 0 && <Badge color={theme.accent} bg="#fff">Cheapest</Badge>}
            </div>
          ))}
        </div>
        {storeTotals.length > 1 && (
          <p style={{ fontSize: 12, color: theme.textTert, margin: "8px 0 0", textAlign: "center" }}>
            Savings vs. most expensive store: <strong style={{ color: theme.accent }}>{fmt(storeTotals[storeTotals.length-1].total - storeTotals[0].total)}</strong>
          </p>
        )}
      </div>

      {/* Multi-store optimizer (PREMIUM) */}
      <div style={{
        background: theme.premiumBg, borderRadius: 14, border: `1.5px solid ${theme.premium}44`,
        overflow: "hidden", position: "relative"
      }}>
        <div style={{ padding: "16px 16px 12px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 18 }}>✨</span>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: theme.premium }}>Multi-Store Optimizer</h3>
            <Badge color={theme.premium} bg={theme.premiumLight}>PRO</Badge>
          </div>
          <p style={{ fontSize: 13, color: theme.textSec, margin: "0 0 12px", lineHeight: 1.5 }}>
            Split your list across {Object.keys(optimized.assignments).length} stores and save an additional <strong style={{ color: theme.premium }}>{fmt(optimized.totalSavings)}</strong> beyond the cheapest single store.
          </p>
        </div>

        {/* Blurred teaser */}
        <div style={{ position: "relative" }}>
          <div style={{
            padding: "0 16px 16px",
            filter: showOptimizer ? "none" : "blur(6px)",
            pointerEvents: showOptimizer ? "auto" : "none",
            userSelect: showOptimizer ? "auto" : "none",
            transition: "filter 0.3s"
          }}>
            {Object.entries(optimized.assignments).map(([storeId, items]) => {
              const store = STORES.find(s => s.id === storeId);
              const storeTotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
              return (
                <div key={storeId} style={{
                  marginBottom: 8, padding: "10px 12px", background: "rgba(255,255,255,0.7)",
                  borderRadius: 10, border: `1px solid ${theme.premium}22`
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <div style={{ width: 6, height: 20, borderRadius: 3, background: store?.color }} />
                    <span style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>{store?.name}</span>
                    <span style={{ marginLeft: "auto", fontFamily: monoFont, fontWeight: 700, fontSize: 14, color: theme.premium }}>{fmt(storeTotal)}</span>
                  </div>
                  <div style={{ fontSize: 12, color: theme.textSec }}>
                    {items.map(i => ITEMS.find(it => it.id === i.itemId)?.name).join(", ")}
                  </div>
                </div>
              );
            })}
            <div style={{
              display: "flex", justifyContent: "space-between", padding: "10px 0 0",
              borderTop: `1px solid ${theme.premium}33`, marginTop: 4
            }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: theme.text }}>Optimized Total</span>
              <span style={{ fontFamily: monoFont, fontWeight: 700, fontSize: 18, color: theme.premium }}>
                {fmt(Object.values(optimized.assignments).flat().reduce((sum, i) => sum + i.price * i.qty, 0))}
              </span>
            </div>
          </div>

          {/* Overlay CTA */}
          {!showOptimizer && (
            <div style={{
              position: "absolute", inset: 0, display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center", gap: 12,
              background: `linear-gradient(to bottom, transparent 0%, ${theme.premiumBg}dd 40%)`,
            }}>
              <button onClick={() => setShowOptimizer(true)} style={{
                padding: "12px 28px", borderRadius: 12, border: "none",
                background: `linear-gradient(135deg, ${theme.premium}, ${theme.premium}dd)`,
                color: "#fff", fontFamily: font, fontSize: 15, fontWeight: 700,
                cursor: "pointer", boxShadow: `0 4px 16px ${theme.premium}44`,
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = `0 6px 20px ${theme.premium}55`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = `0 4px 16px ${theme.premium}44`; }}>
                Unlock for $3.99/mo
              </button>
              <span style={{ fontSize: 12, color: theme.textSec }}>Pays for itself in one trip</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── App Shell ───────────────────────────────────────────────
export default function GroceryScan() {
  const [tab, setTab] = useState("search");
  const [list, setList] = useState([]);

  const addToList = (itemId) => {
    setList(prev => {
      if (prev.some(li => li.itemId === itemId)) return prev;
      return [...prev, { itemId, qty: 1 }];
    });
  };

  const removeFromList = (itemId) => {
    setList(prev => prev.filter(li => li.itemId !== itemId));
  };

  return (
    <div style={{
      fontFamily: font, background: theme.bg, minHeight: "100vh",
      maxWidth: 520, margin: "0 auto", paddingBottom: 32,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        padding: "20px 16px 0", background: theme.bg,
        position: "sticky", top: 0, zIndex: 10
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10, background: theme.accent,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, color: "#fff"
            }}>🔍</div>
            <span style={{ fontSize: 20, fontWeight: 700, color: theme.text, letterSpacing: -0.5 }}>GroceryScan</span>
          </div>
          <div style={{
            padding: "4px 10px", borderRadius: 8, background: theme.surfaceAlt,
            fontSize: 12, color: theme.textSec, fontWeight: 500
          }}>📍 Toronto, ON</div>
        </div>

        {/* Tabs */}
        <div style={{
          display: "flex", borderBottom: `1px solid ${theme.border}`,
          gap: 0, background: theme.bg,
        }}>
          <Tab active={tab === "search"} onClick={() => setTab("search")}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="7"/><line x1="16" y1="16" x2="21" y2="21"/></svg>
            Search
          </Tab>
          <Tab active={tab === "list"} onClick={() => setTab("list")} badge={list.length}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
            My List
          </Tab>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "16px 16px 0" }}>
        {tab === "search" && <SearchView onAddToList={addToList} listItems={list} />}
        {tab === "list" && <ListView list={list} setList={setList} onRemove={removeFromList} />}
      </div>
    </div>
  );
}
