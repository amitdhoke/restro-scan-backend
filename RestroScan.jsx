import { useState, useEffect, useRef } from "react";

const initialOrders = [
  { id: "ORD-1024", table: "T-05", guests: 4, items: "Chicken Biryani ×2, Naan, Lassi", amount: 32.47, status: "Preparing", time: "2:32 PM", category: "Non-Veg" },
  { id: "ORD-1023", table: "T-02", guests: 2, items: "Paneer Masala, Rice, Roti", amount: 26.46, status: "Completed", time: "2:28 PM", category: "Veg" },
  { id: "ORD-1022", table: "T-08", guests: 5, items: "3x Veg Burger, Fries, 2x Coffee", amount: 30.96, status: "New", time: "2:25 PM", category: "Veg" },
  { id: "ORD-1021", table: "T-01", guests: 3, items: "Chicken Curry, 2x Naan, Lassi", amount: 24.49, status: "Completed", time: "2:20 PM", category: "Non-Veg" },
  { id: "ORD-1020", table: "T-06", guests: 6, items: "Dal Makhani, Butter Naan, Raita", amount: 28.75, status: "Completed", time: "2:15 PM", category: "Veg" },
  { id: "ORD-1019", table: "T-03", guests: 2, items: "Margherita Pizza, Coke x2", amount: 19.99, status: "Completed", time: "2:10 PM", category: "Veg" },
];

const initialTables = [
  { id: "T-01", status: "Dining", amount: 24.49, guests: 3, order: "ORD-1021" },
  { id: "T-02", status: "Preparing", amount: 26.46, guests: 2, order: "ORD-1023" },
  { id: "T-03", status: "Available", amount: 0, guests: 0, order: null },
  { id: "T-04", status: "Reserved", amount: 0, guests: 0, order: null },
  { id: "T-05", status: "Dining", amount: 18.99, guests: 4, order: "ORD-1024" },
  { id: "T-06", status: "Dining", amount: 28.75, guests: 6, order: "ORD-1020" },
  { id: "T-07", status: "Available", amount: 0, guests: 0, order: null },
  { id: "T-08", status: "Preparing", amount: 30.96, guests: 5, order: "ORD-1022" },
  { id: "T-09", status: "Available", amount: 0, guests: 0, order: null },
  { id: "T-10", status: "Reserved", amount: 0, guests: 0, order: null },
  { id: "T-11", status: "Available", amount: 0, guests: 0, order: null },
  { id: "T-12", status: "Available", amount: 0, guests: 0, order: null },
];

const menuItemsData = [
  { id: 1, name: "Chicken Biryani", category: "Main Course", price: 12.99, available: true, veg: false, orders: 45 },
  { id: 2, name: "Paneer Masala", category: "Main Course", price: 10.99, available: true, veg: true, orders: 32 },
  { id: 3, name: "Veg Burger", category: "Fast Food", price: 6.99, available: true, veg: true, orders: 28 },
  { id: 4, name: "Dal Makhani", category: "Main Course", price: 9.99, available: true, veg: true, orders: 40 },
  { id: 5, name: "Margherita Pizza", category: "Pizza", price: 11.99, available: false, veg: true, orders: 22 },
  { id: 6, name: "Chicken Curry", category: "Main Course", price: 11.49, available: true, veg: false, orders: 38 },
  { id: 7, name: "Butter Naan", category: "Breads", price: 1.99, available: true, veg: true, orders: 85 },
  { id: 8, name: "Lassi", category: "Beverages", price: 2.99, available: true, veg: true, orders: 60 },
];

const staffData = [
  { id: 1, name: "Amit Sharma", role: "Chef", status: "Active", shift: "Morning", orders: 12 },
  { id: 2, name: "Priya Singh", role: "Waiter", status: "Active", shift: "Morning", orders: 8 },
  { id: 3, name: "Ravi Kumar", role: "Waiter", status: "Break", shift: "Afternoon", orders: 5 },
  { id: 4, name: "Sunita Rao", role: "Cashier", status: "Active", shift: "Morning", orders: 32 },
  { id: 5, name: "Deepak Verma", role: "Chef", status: "Active", shift: "Afternoon", orders: 9 },
];

const categories = ["All", "Main Course", "Fast Food", "Pizza", "Breads", "Beverages"];

const statusColors = {
  Preparing: { bg: "#fff3e0", color: "#e65100", dot: "#ff6d00" },
  Completed: { bg: "#e8f5e9", color: "#2e7d32", dot: "#43a047" },
  New: { bg: "#e3f2fd", color: "#1565c0", dot: "#1e88e5" },
  Dining: { bg: "#fff8e1", color: "#f57f17", dot: "#ffa000" },
  Available: { bg: "#e8f5e9", color: "#2e7d32", dot: "#43a047" },
  Reserved: { bg: "#fce4ec", color: "#880e4f", dot: "#e91e63" },
  Active: { bg: "#e8f5e9", color: "#2e7d32", dot: "#43a047" },
  Break: { bg: "#fff3e0", color: "#e65100", dot: "#ff6d00" },
};

const Badge = ({ status }) => {
  const s = statusColors[status] || { bg: "#f5f5f5", color: "#333", dot: "#999" };
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: "50%", background: s.dot, display: "inline-block" }} />
      {status}
    </span>
  );
};

const Modal = ({ title, onClose, children }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
    <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 480, maxWidth: "95vw", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }} onClick={e => e.stopPropagation()}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1a1a1a" }}>{title}</h2>
        <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#666", lineHeight: 1 }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 5 }}>{label}</label>}
    <input {...props} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box", transition: "border 0.2s", ...props.style }} onFocus={e => e.target.style.borderColor = "#ff6b35"} onBlur={e => e.target.style.borderColor = "#e0e0e0"} />
  </div>
);

const Select = ({ label, children, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 5 }}>{label}</label>}
    <select {...props} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 14, outline: "none", background: "#fff", boxSizing: "border-box" }}>
      {children}
    </select>
  </div>
);

const Btn = ({ children, variant = "primary", style: s, ...props }) => {
  const styles = {
    primary: { background: "#ff6b35", color: "#fff", border: "none" },
    secondary: { background: "#fff", color: "#ff6b35", border: "1.5px solid #ff6b35" },
    ghost: { background: "#f5f5f5", color: "#333", border: "none" },
    danger: { background: "#d32f2f", color: "#fff", border: "none" },
    green: { background: "#2e7d32", color: "#fff", border: "none" },
  };
  return (
    <button {...props} style={{ padding: "9px 18px", borderRadius: 8, fontWeight: 600, fontSize: 13, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, transition: "opacity 0.15s", ...styles[variant], ...s }}>
      {children}
    </button>
  );
};

// ─── PAGES ────────────────────────────────────────────────────────────────────

function Dashboard({ orders, setOrders, tables, setTables, setPage, setModal }) {
  const totalOrders = orders.length + 241;
  const revenue = 3847.50;
  const pendingBills = orders.filter(o => o.status !== "Completed").reduce((a, b) => a + b.amount, 0);
  const activeTables = tables.filter(t => t.status === "Dining" || t.status === "Preparing").length;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#1a1a1a" }}>Dashboard Overview</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>Welcome back! Here's what's happening at your restaurant.</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Btn variant="ghost">📅 Today</Btn>
          <Btn variant="ghost">⬇ Export</Btn>
          <Btn onClick={() => setModal("quickbill")}>+ Quick Bill</Btn>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { icon: "🛍", label: "Total Orders", value: totalOrders, sub: "↑12% vs yesterday", subColor: "#43a047", bg: "#fff3e0", iconBg: "#ff6b35" },
          { icon: "💰", label: "Revenue", value: `$${revenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}`, sub: "↑8.5% vs yesterday", subColor: "#43a047", bg: "#e8f5e9", iconBg: "#43a047" },
          { icon: "📋", label: "Pending Bills", value: `$${pendingBills.toFixed(2)}`, sub: `${orders.filter(o => o.status !== "Completed").length} tables`, subColor: "#f57f17", bg: "#fff8e1", iconBg: "#f57f17" },
          { icon: "🪑", label: "Active Tables", value: `${activeTables} / 12`, sub: `${Math.round(activeTables / 12 * 100)}% occupied`, subColor: "#1e88e5", bg: "#e3f2fd", iconBg: "#1e88e5" },
        ].map(c => (
          <div key={c.label} style={{ background: "#fff", borderRadius: 14, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", alignItems: "flex-start", gap: 14 }}>
            <div style={{ width: 50, height: 50, borderRadius: 14, background: c.iconBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{c.icon}</div>
            <div>
              <div style={{ fontSize: 12, color: "#888", marginBottom: 3 }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#1a1a1a", marginBottom: 2 }}>{c.value}</div>
              <div style={{ fontSize: 12, color: c.subColor, fontWeight: 600 }}>{c.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Mid row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Kitchen */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 18 }}>🍳</span>
              <span style={{ fontWeight: 700, fontSize: 15 }}>Kitchen Module</span>
            </div>
            <span style={{ background: "#e8f5e9", color: "#2e7d32", borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700 }}>3 New</span>
          </div>
          <div style={{ fontSize: 12, color: "#e65100", marginBottom: 14 }}>⚠ Live orders • 2 preparing • {orders.filter(o => o.status === "New").length} pending</div>
          <Btn style={{ width: "100%", justifyContent: "center", marginBottom: 8 }} onClick={() => setPage("kitchen")}>🍽 Open Kitchen Display</Btn>
          <Btn variant="ghost" style={{ width: "100%", justifyContent: "center" }} onClick={() => setPage("orders")}>📋 View All Orders</Btn>
        </div>

        {/* Menu */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 18 }}>📖</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Menu Management</span>
          </div>
          <div style={{ fontSize: 12, color: "#888", marginBottom: 14 }}>📋 {menuItemsData.length} items • 6 categories</div>
          <Btn variant="ghost" style={{ width: "100%", justifyContent: "center", marginBottom: 8 }} onClick={() => setPage("menu")}>✏ Manage Menu</Btn>
          <Btn variant="secondary" style={{ width: "100%", justifyContent: "center" }} onClick={() => setModal("addmenu")}>+ Add New Item</Btn>
        </div>

        {/* Table Status */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Table Status</span>
            <button onClick={() => setPage("tables")} style={{ background: "none", border: "none", color: "#ff6b35", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>View Layout →</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {tables.slice(0, 5).map(t => (
              <div key={t.id} style={{ border: "1.5px solid #f0f0f0", borderRadius: 10, padding: "8px 10px" }}>
                <div style={{ fontSize: 12, color: "#888", marginBottom: 3 }}>≡ {t.id}</div>
                {t.amount > 0 && <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", marginBottom: 2 }}>${t.amount}</div>}
                <Badge status={t.status} />
              </div>
            ))}
            <div style={{ border: "1.5px solid #f0f0f0", borderRadius: 10, padding: "8px 10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <button onClick={() => setPage("tables")} style={{ background: "none", border: "none", color: "#888", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>+{tables.length - 5} more tables</button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        {/* Recent Orders */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>Recent Orders</span>
            <button onClick={() => setPage("orders")} style={{ background: "none", border: "none", color: "#ff6b35", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>View All →</button>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1.5px solid #f0f0f0" }}>
                {["Order", "Table", "Items", "Amount", "Status"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 6px", fontSize: 12, color: "#888", fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 4).map(o => (
                <tr key={o.id} style={{ borderBottom: "1px solid #fafafa" }}>
                  <td style={{ padding: "10px 6px" }}>
                    <div style={{ fontWeight: 700, fontSize: 13, color: "#1a1a1a" }}>#{o.id}</div>
                    <div style={{ fontSize: 11, color: "#aaa" }}>{o.time}</div>
                  </td>
                  <td style={{ padding: "10px 6px" }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{o.table}</div>
                    <div style={{ fontSize: 11, color: "#aaa" }}>{o.guests} guests</div>
                  </td>
                  <td style={{ padding: "10px 6px", fontSize: 12, color: "#555", maxWidth: 160 }}>{o.items}</td>
                  <td style={{ padding: "10px 6px", fontWeight: 700, fontSize: 13 }}>${o.amount.toFixed(2)}</td>
                  <td style={{ padding: "10px 6px" }}><Badge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Payment Summary + Quick Actions */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ fontWeight: 700, fontSize: 15 }}>Payment Summary</span>
              <span style={{ fontSize: 12, color: "#888" }}>Today ▾</span>
            </div>
            {[
              { icon: "💵", label: "Cash", sub: "32 orders", value: "$1,247.00", pct: 45, color: "#43a047" },
              { icon: "💳", label: "Card", sub: "28 orders", value: "$1,856.50", pct: 48, color: "#1e88e5" },
              { icon: "📱", label: "UPI", sub: "15 orders", value: "$744.00", pct: 7, color: "#9c27b0" },
            ].map(p => (
              <div key={p.label} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span>{p.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{p.label}</div>
                  <div style={{ fontSize: 11, color: "#aaa" }}>{p.sub}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{p.value}</div>
                  <span style={{ background: p.color, color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 11, fontWeight: 700 }}>{p.pct}%</span>
                </div>
              </div>
            ))}
            <div style={{ borderTop: "1.5px solid #f0f0f0", marginTop: 8, paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 700 }}>Total Revenue</span>
              <span style={{ fontWeight: 800, fontSize: 16, color: "#ff6b35" }}>$3,847.50</span>
            </div>
          </div>

          <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 14 }}>Quick Actions</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "space-around" }}>
              {[
                { icon: "📋", label: "Generate Bill", action: () => setModal("quickbill") },
                { icon: "🖨", label: "Print KOT", action: () => alert("KOT sent to printer!") },
                { icon: "⬛", label: "Table QR", action: () => setModal("qrcode") },
              ].map(a => (
                <button key={a.label} onClick={a.action} style={{ background: "none", border: "1.5px solid #f0f0f0", borderRadius: 12, padding: "12px 10px", cursor: "pointer", textAlign: "center", flex: 1, transition: "all 0.15s" }} onMouseOver={e => e.currentTarget.style.borderColor = "#ff6b35"} onMouseOut={e => e.currentTarget.style.borderColor = "#f0f0f0"}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{a.icon}</div>
                  <div style={{ fontSize: 11, color: "#555", fontWeight: 600 }}>{a.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function KitchenModule({ orders, setOrders }) {
  const updateStatus = (id, status) => setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  const pending = orders.filter(o => o.status !== "Completed");

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Kitchen Display</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>{pending.length} active orders in queue</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["All", "New", "Preparing", "Completed"].map(f => (
            <Btn key={f} variant="ghost" style={{ fontSize: 12 }}>{f}</Btn>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {orders.map(o => (
          <div key={o.id} style={{ background: "#fff", borderRadius: 14, padding: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", borderTop: `4px solid ${o.status === "New" ? "#1e88e5" : o.status === "Preparing" ? "#ff6b35" : "#43a047"}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>#{o.id}</div>
                <div style={{ fontSize: 12, color: "#888" }}>{o.time} · {o.table} · {o.guests} guests</div>
              </div>
              <Badge status={o.status} />
            </div>
            <div style={{ borderTop: "1px solid #f5f5f5", paddingTop: 10, marginBottom: 12 }}>
              {o.items.split(",").map((item, i) => (
                <div key={i} style={{ fontSize: 13, padding: "4px 0", borderBottom: "1px dashed #f0f0f0", color: "#333" }}>• {item.trim()}</div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {o.status === "New" && <Btn style={{ flex: 1, justifyContent: "center" }} onClick={() => updateStatus(o.id, "Preparing")}>🔥 Start Preparing</Btn>}
              {o.status === "Preparing" && <Btn variant="green" style={{ flex: 1, justifyContent: "center" }} onClick={() => updateStatus(o.id, "Completed")}>✅ Mark Ready</Btn>}
              {o.status === "Completed" && <div style={{ flex: 1, textAlign: "center", color: "#43a047", fontWeight: 600, fontSize: 13 }}>✅ Order Ready</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MenuPage({ setModal }) {
  const [items, setItems] = useState(menuItemsData);
  const [cat, setCat] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = items.filter(i => (cat === "All" || i.category === cat) && i.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Menu Management</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>{items.length} items across 6 categories</p>
        </div>
        <Btn onClick={() => setModal("addmenu")}>+ Add New Item</Btn>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search items..." style={{ padding: "8px 14px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 13, outline: "none", minWidth: 200 }} />
        {categories.map(c => (
          <button key={c} onClick={() => setCat(c)} style={{ padding: "8px 14px", border: "1.5px solid", borderColor: cat === c ? "#ff6b35" : "#e0e0e0", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", background: cat === c ? "#fff3ee" : "#fff", color: cat === c ? "#ff6b35" : "#555" }}>{c}</button>
        ))}
      </div>
      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#fafafa" }}>
            <tr>
              {["Item", "Category", "Price", "Orders", "Available", "Actions"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "12px 16px", fontSize: 12, color: "#888", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => (
              <tr key={item.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.veg ? "#43a047" : "#e53935", display: "inline-block" }} />
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</span>
                  </div>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: "#666" }}>{item.category}</td>
                <td style={{ padding: "12px 16px", fontWeight: 700, fontSize: 14 }}>${item.price.toFixed(2)}</td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: "#666" }}>{item.orders}</td>
                <td style={{ padding: "12px 16px" }}>
                  <div onClick={() => setItems(prev => prev.map(i => i.id === item.id ? { ...i, available: !i.available } : i))} style={{ width: 40, height: 22, borderRadius: 11, background: item.available ? "#ff6b35" : "#e0e0e0", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 2, left: item.available ? 20 : 2, transition: "left 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                  </div>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant="ghost" style={{ padding: "5px 10px", fontSize: 12 }}>✏ Edit</Btn>
                    <Btn variant="danger" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))}>🗑</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TablesPage({ tables, setTables }) {
  const updateTable = (id, status) => setTables(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  const statusOpts = ["Available", "Dining", "Reserved", "Preparing"];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Table Management</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>12 tables · {tables.filter(t => t.status === "Dining" || t.status === "Preparing").length} occupied</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries({ "🟢 Available": "#43a047", "🟡 Dining": "#ffa000", "🔵 Preparing": "#ff6b35", "🔴 Reserved": "#e91e63" }).map(([k, v]) => (
            <span key={k} style={{ fontSize: 12, padding: "5px 12px", background: "#f5f5f5", borderRadius: 20, color: "#555" }}>{k}</span>
          ))}
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
        {tables.map(t => (
          <div key={t.id} style={{ background: "#fff", borderRadius: 14, padding: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", borderLeft: `4px solid ${statusColors[t.status]?.dot || "#999"}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{t.id}</span>
              <Badge status={t.status} />
            </div>
            {t.guests > 0 && <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>👥 {t.guests} guests</div>}
            {t.amount > 0 && <div style={{ fontSize: 18, fontWeight: 800, color: "#ff6b35", marginBottom: 10 }}>${t.amount.toFixed(2)}</div>}
            {t.order && <div style={{ fontSize: 11, color: "#aaa", marginBottom: 10 }}>#{t.order}</div>}
            <select value={t.status} onChange={e => updateTable(t.id, e.target.value)} style={{ width: "100%", padding: "6px 10px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 12, outline: "none", background: "#fff" }}>
              {statusOpts.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersPage({ orders, setOrders }) {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const filtered = orders.filter(o => (filter === "All" || o.status === filter) && (o.id.toLowerCase().includes(search.toLowerCase()) || o.table.toLowerCase().includes(search.toLowerCase())));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Order History</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>{orders.length} orders today</p>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search orders..." style={{ padding: "8px 14px", border: "1.5px solid #e0e0e0", borderRadius: 8, fontSize: 13, outline: "none", minWidth: 200 }} />
        {["All", "New", "Preparing", "Completed"].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ padding: "8px 14px", border: "1.5px solid", borderColor: filter === f ? "#ff6b35" : "#e0e0e0", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", background: filter === f ? "#fff3ee" : "#fff", color: filter === f ? "#ff6b35" : "#555" }}>{f}</button>
        ))}
      </div>
      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#fafafa" }}>
            <tr>
              {["Order ID", "Time", "Table", "Guests", "Items", "Amount", "Status", "Actions"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "12px 14px", fontSize: 12, color: "#888", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(o => (
              <tr key={o.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                <td style={{ padding: "12px 14px", fontWeight: 700, color: "#ff6b35" }}>#{o.id}</td>
                <td style={{ padding: "12px 14px", fontSize: 13, color: "#888" }}>{o.time}</td>
                <td style={{ padding: "12px 14px", fontWeight: 600 }}>{o.table}</td>
                <td style={{ padding: "12px 14px", fontSize: 13 }}>{o.guests}</td>
                <td style={{ padding: "12px 14px", fontSize: 12, color: "#555", maxWidth: 200 }}>{o.items}</td>
                <td style={{ padding: "12px 14px", fontWeight: 700 }}>${o.amount.toFixed(2)}</td>
                <td style={{ padding: "12px 14px" }}><Badge status={o.status} /></td>
                <td style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {o.status !== "Completed" && (
                      <Btn variant="green" style={{ padding: "5px 10px", fontSize: 11 }} onClick={() => setOrders(prev => prev.map(x => x.id === o.id ? { ...x, status: "Completed" } : x))}>✅</Btn>
                    )}
                    <Btn variant="ghost" style={{ padding: "5px 10px", fontSize: 11 }} onClick={() => alert(`Bill for #${o.id}\n${o.items}\nTotal: $${o.amount.toFixed(2)}`)}>🧾 Bill</Btn>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BillingPage({ orders }) {
  const completed = orders.filter(o => o.status === "Completed");
  const total = completed.reduce((a, b) => a + b.amount, 0);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Billing & Payments</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>Today's billing summary</p>
        </div>
        <Btn onClick={() => window.print()}>⬇ Export Report</Btn>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Billed", value: `$${total.toFixed(2)}`, icon: "💰", color: "#ff6b35" },
          { label: "Completed Orders", value: completed.length, icon: "✅", color: "#43a047" },
          { label: "Avg Order Value", value: `$${completed.length ? (total / completed.length).toFixed(2) : "0.00"}`, icon: "📊", color: "#1e88e5" },
        ].map(c => (
          <div key={c.label} style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ fontSize: 28 }}>{c.icon}</div>
            <div>
              <div style={{ fontSize: 12, color: "#888" }}>{c.label}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: c.color }}>{c.value}</div>
            </div>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", borderRadius: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f5f5f5", fontWeight: 700, fontSize: 15 }}>Recent Transactions</div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ background: "#fafafa" }}>
            <tr>
              {["Order", "Table", "Items", "Amount", "Payment", "Status"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 12, color: "#888", fontWeight: 700 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {completed.map((o, i) => (
              <tr key={o.id} style={{ borderTop: "1px solid #f5f5f5" }}>
                <td style={{ padding: "12px 16px", fontWeight: 700, color: "#ff6b35" }}>#{o.id}</td>
                <td style={{ padding: "12px 16px" }}>{o.table}</td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: "#555" }}>{o.items}</td>
                <td style={{ padding: "12px 16px", fontWeight: 700 }}>${o.amount.toFixed(2)}</td>
                <td style={{ padding: "12px 16px", fontSize: 13 }}>{["Cash", "Card", "UPI"][i % 3]}</td>
                <td style={{ padding: "12px 16px" }}><Badge status="Completed" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StaffPage() {
  const [staff, setStaff] = useState(staffData);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", role: "Waiter", shift: "Morning" });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Staff Management</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>{staff.length} staff members</p>
        </div>
        <Btn onClick={() => setShowAdd(true)}>+ Add Staff</Btn>
      </div>
      {showAdd && (
        <Modal title="Add Staff Member" onClose={() => setShowAdd(false)}>
          <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Enter name" />
          <Select label="Role" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            {["Chef", "Waiter", "Cashier", "Manager"].map(r => <option key={r}>{r}</option>)}
          </Select>
          <Select label="Shift" value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
            {["Morning", "Afternoon", "Night"].map(s => <option key={s}>{s}</option>)}
          </Select>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Btn>
            <Btn onClick={() => { if (form.name) { setStaff(prev => [...prev, { id: Date.now(), ...form, status: "Active", orders: 0 }]); setShowAdd(false); setForm({ name: "", role: "Waiter", shift: "Morning" }); } }}>Add Staff</Btn>
          </div>
        </Modal>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16 }}>
        {staff.map(s => (
          <div key={s.id} style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#ff6b35", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 18 }}>{s.name[0]}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: "#888" }}>{s.role} · {s.shift}</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 11, color: "#aaa" }}>Orders today</div>
                <div style={{ fontWeight: 700 }}>{s.orders}</div>
              </div>
              <Badge status={s.status} />
              <Btn variant="danger" style={{ padding: "5px 10px", fontSize: 12 }} onClick={() => setStaff(prev => prev.filter(x => x.id !== s.id))}>Remove</Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportsPage({ orders }) {
  const data = [
    { label: "Mon", value: 180 }, { label: "Tue", value: 240 }, { label: "Wed", value: 190 },
    { label: "Thu", value: 280 }, { label: "Fri", value: 320 }, { label: "Sat", value: 390 }, { label: "Sun", value: 247 },
  ];
  const max = Math.max(...data.map(d => d.value));

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>Reports & Analytics</h1>
          <p style={{ margin: "4px 0 0", color: "#888", fontSize: 14 }}>Weekly performance overview</p>
        </div>
        <Btn variant="ghost">⬇ Export Report</Btn>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 20 }}>Weekly Orders</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 180 }}>
            {data.map(d => (
              <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ fontSize: 11, color: "#888", fontWeight: 600 }}>{d.value}</div>
                <div style={{ width: "100%", background: d.label === "Sun" ? "#ff6b35" : "#ffcdb8", borderRadius: 6, height: `${(d.value / max) * 150}px`, transition: "height 0.3s" }} />
                <div style={{ fontSize: 12, color: "#888" }}>{d.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Best Selling", items: ["Butter Naan (85)", "Lassi (60)", "Chicken Biryani (45)"] },
            { label: "Category Split", items: ["Main Course: 58%", "Beverages: 22%", "Fast Food: 20%"] },
          ].map(card => (
            <div key={card.label} style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>{card.label}</div>
              {card.items.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 24, height: 24, borderRadius: "50%", background: ["#ff6b35", "#ffa000", "#43a047"][i], color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>{i + 1}</div>
                  <span style={{ fontSize: 13, color: "#555" }}>{item}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────

function QuickBillModal({ onClose, tables }) {
  const [table, setTable] = useState("T-01");
  const [items, setItems] = useState([{ name: "", qty: 1, price: "" }]);
  const total = items.reduce((a, b) => a + (parseFloat(b.price) || 0) * b.qty, 0);

  return (
    <Modal title="Generate Quick Bill" onClose={onClose}>
      <Select label="Table" value={table} onChange={e => setTable(e.target.value)}>
        {tables.map(t => <option key={t.id}>{t.id}</option>)}
      </Select>
      <div style={{ marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 8 }}>Items</label>
        {items.map((item, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 60px 80px 30px", gap: 6, marginBottom: 6 }}>
            <input value={item.name} onChange={e => setItems(prev => prev.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} placeholder="Item name" style={{ padding: "7px 10px", border: "1.5px solid #e0e0e0", borderRadius: 7, fontSize: 13, outline: "none" }} />
            <input type="number" value={item.qty} min={1} onChange={e => setItems(prev => prev.map((x, j) => j === i ? { ...x, qty: parseInt(e.target.value) || 1 } : x))} style={{ padding: "7px 8px", border: "1.5px solid #e0e0e0", borderRadius: 7, fontSize: 13, outline: "none" }} />
            <input type="number" value={item.price} onChange={e => setItems(prev => prev.map((x, j) => j === i ? { ...x, price: e.target.value } : x))} placeholder="$0.00" style={{ padding: "7px 8px", border: "1.5px solid #e0e0e0", borderRadius: 7, fontSize: 13, outline: "none" }} />
            <button onClick={() => setItems(prev => prev.filter((_, j) => j !== i))} style={{ background: "#fce4ec", border: "none", borderRadius: 7, cursor: "pointer", color: "#c62828", fontWeight: 700 }}>×</button>
          </div>
        ))}
        <button onClick={() => setItems(prev => [...prev, { name: "", qty: 1, price: "" }])} style={{ background: "none", border: "1.5px dashed #e0e0e0", borderRadius: 7, padding: "6px 12px", fontSize: 12, cursor: "pointer", color: "#888", width: "100%" }}>+ Add Item</button>
      </div>
      <div style={{ background: "#fff8f5", borderRadius: 10, padding: "12px 16px", marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
        <span style={{ fontWeight: 700 }}>Total Amount</span>
        <span style={{ fontWeight: 800, fontSize: 18, color: "#ff6b35" }}>${total.toFixed(2)}</span>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <Btn variant="ghost" style={{ flex: 1, justifyContent: "center" }} onClick={onClose}>Cancel</Btn>
        <Btn style={{ flex: 1, justifyContent: "center" }} onClick={() => { alert(`Bill generated for ${table}!\nTotal: $${total.toFixed(2)}`); onClose(); }}>🖨 Print Bill</Btn>
      </div>
    </Modal>
  );
}

function AddMenuModal({ onClose }) {
  const [form, setForm] = useState({ name: "", category: "Main Course", price: "", veg: true });
  return (
    <Modal title="Add Menu Item" onClose={onClose}>
      <Input label="Item Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Butter Chicken" />
      <Select label="Category" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
        {categories.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
      </Select>
      <Input label="Price ($)" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#555" }}>Type:</span>
        {["Veg", "Non-Veg"].map(t => (
          <button key={t} onClick={() => setForm({ ...form, veg: t === "Veg" })} style={{ padding: "6px 14px", border: "1.5px solid", borderColor: (form.veg ? t === "Veg" : t === "Non-Veg") ? "#ff6b35" : "#e0e0e0", borderRadius: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, background: (form.veg ? t === "Veg" : t === "Non-Veg") ? "#fff3ee" : "#fff", color: (form.veg ? t === "Veg" : t === "Non-Veg") ? "#ff6b35" : "#555" }}>{t}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={() => { if (form.name && form.price) { alert(`"${form.name}" added to menu!`); onClose(); } }}>Add Item</Btn>
      </div>
    </Modal>
  );
}

function QRModal({ onClose }) {
  return (
    <Modal title="Table QR Codes" onClose={onClose}>
      <p style={{ color: "#888", fontSize: 13, marginBottom: 16 }}>Customers can scan this QR to view the menu and place orders.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 16 }}>
        {["T-01","T-02","T-03","T-04","T-05","T-06"].map(t => (
          <div key={t} style={{ border: "1.5px solid #e0e0e0", borderRadius: 10, padding: 12, textAlign: "center" }}>
            <div style={{ width: 60, height: 60, background: "#1a1a1a", borderRadius: 8, margin: "0 auto 6px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 44, height: 44, display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 2 }}>
                {Array.from({length: 25}).map((_, i) => <div key={i} style={{ background: Math.random() > 0.5 ? "#fff" : "#1a1a1a", borderRadius: 1 }} />)}
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{t}</div>
            <button onClick={() => alert(`QR for ${t} downloaded!`)} style={{ background: "none", border: "none", color: "#ff6b35", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>Download</button>
          </div>
        ))}
      </div>
      <Btn style={{ width: "100%", justifyContent: "center" }} onClick={() => { alert("All QR codes downloaded!"); onClose(); }}>⬇ Download All QR Codes</Btn>
    </Modal>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "⊞", section: "MAIN MENU" },
  { id: "kitchen", label: "Kitchen Module", icon: "🍳", badge: 3 },
  { id: "menu", label: "Menu Management", icon: "📖" },
  { id: "tables", label: "Table Management", icon: "🪑" },
  { id: "billing", label: "Billing & Payments", icon: "💳" },
  { id: "orders", label: "Order History", icon: "🕐" },
  { id: "menuitems", label: "Menu Items", icon: "🍽", section: "MANAGEMENT" },
  { id: "qrcodes", label: "Tables & QR Codes", icon: "⬛" },
  { id: "staff", label: "Staff Management", icon: "👥" },
  { id: "reports", label: "Reports & Analytics", icon: "📊" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [orders, setOrders] = useState(initialOrders);
  const [tables, setTables] = useState(initialTables);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const newOrders = orders.filter(o => o.status === "New").length;

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard orders={orders} setOrders={setOrders} tables={tables} setTables={setTables} setPage={setPage} setModal={setModal} />;
      case "kitchen": return <KitchenModule orders={orders} setOrders={setOrders} />;
      case "menu": case "menuitems": return <MenuPage setModal={setModal} />;
      case "tables": case "qrcodes": return <TablesPage tables={tables} setTables={setTables} />;
      case "billing": return <BillingPage orders={orders} />;
      case "orders": return <OrdersPage orders={orders} setOrders={setOrders} />;
      case "staff": return <StaffPage />;
      case "reports": return <ReportsPage orders={orders} />;
      default: return <Dashboard orders={orders} setOrders={setOrders} tables={tables} setTables={setTables} setPage={setPage} setModal={setModal} />;
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#f7f8fa", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{ width: 200, background: "#1a1a2e", color: "#fff", display: "flex", flexDirection: "column", flexShrink: 0, overflowY: "auto" }}>
        <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: "#ff6b35", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🍽</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, letterSpacing: -0.3 }}>RestroScan</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.4)" }}>Restaurant POS</div>
            </div>
          </div>
        </div>
        <nav style={{ padding: "12px 8px", flex: 1 }}>
          {navItems.map((item, i) => (
            <div key={item.id}>
              {item.section && <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", padding: "12px 8px 4px", fontWeight: 700, letterSpacing: 1 }}>{item.section}</div>}
              <button onClick={() => setPage(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 10, border: "none", cursor: "pointer", background: page === item.id ? "rgba(255,107,53,0.2)" : "transparent", color: page === item.id ? "#ff6b35" : "rgba(255,255,255,0.65)", fontSize: 13, fontWeight: page === item.id ? 700 : 400, textAlign: "left", transition: "all 0.15s", marginBottom: 2 }}>
                <span style={{ fontSize: 15 }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && <span style={{ background: "#ff6b35", color: "#fff", borderRadius: 20, padding: "1px 7px", fontSize: 10, fontWeight: 700 }}>{item.badge}</span>}
              </button>
            </div>
          ))}
        </nav>
        <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(255,255,255,0.08)", fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
          RestroScan v2.0 · Admin
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ background: "#fff", borderBottom: "1px solid #f0f0f0", padding: "0 24px", height: 60, display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#aaa", fontSize: 16 }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders, tables, menu items..." style={{ paddingLeft: 36, paddingRight: 12, paddingTop: 8, paddingBottom: 8, border: "1.5px solid #f0f0f0", borderRadius: 10, fontSize: 13, outline: "none", width: "100%", maxWidth: 360, background: "#fafafa", boxSizing: "border-box" }} onFocus={e => e.target.style.borderColor = "#ff6b35"} onBlur={e => e.target.style.borderColor = "#f0f0f0"} />
          </div>
          <div style={{ position: "relative" }}>
            <button onClick={() => setNotifOpen(!notifOpen)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, position: "relative", padding: 4 }}>
              🔔
              {newOrders > 0 && <span style={{ position: "absolute", top: 0, right: 0, background: "#ff6b35", color: "#fff", borderRadius: "50%", width: 16, height: 16, fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{newOrders}</span>}
            </button>
            {notifOpen && (
              <div style={{ position: "absolute", right: 0, top: 44, background: "#fff", border: "1px solid #f0f0f0", borderRadius: 12, padding: 12, width: 260, boxShadow: "0 8px 30px rgba(0,0,0,0.12)", zIndex: 100 }}>
                <div style={{ fontWeight: 700, marginBottom: 10, fontSize: 13 }}>Notifications</div>
                {orders.filter(o => o.status === "New").map(o => (
                  <div key={o.id} style={{ padding: "8px 0", borderBottom: "1px solid #f5f5f5", fontSize: 12, color: "#555" }}>
                    🆕 New order #{o.id} from {o.table}
                  </div>
                ))}
                {newOrders === 0 && <div style={{ fontSize: 12, color: "#aaa", textAlign: "center", padding: 8 }}>All caught up! ✅</div>}
              </div>
            )}
          </div>
          <div style={{ position: "relative" }}>
            <button onClick={() => setShowProfile(!showProfile)} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", padding: "4px 8px", borderRadius: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#ff6b35", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 15 }}>R</div>
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>Rajesh Kumar</div>
                <div style={{ fontSize: 11, color: "#888" }}>Owner · Admin</div>
              </div>
              <span style={{ fontSize: 12, color: "#aaa" }}>▾</span>
            </button>
            {showProfile && (
              <div style={{ position: "absolute", right: 0, top: 52, background: "#fff", border: "1px solid #f0f0f0", borderRadius: 12, padding: 8, width: 180, boxShadow: "0 8px 30px rgba(0,0,0,0.12)", zIndex: 100 }}>
                {[["👤", "Profile"], ["⚙", "Settings"], ["🔒", "Change Password"], ["🚪", "Logout"]].map(([icon, label]) => (
                  <button key={label} onClick={() => { alert(`${label} clicked`); setShowProfile(false); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", border: "none", background: "none", cursor: "pointer", borderRadius: 8, fontSize: 13, color: label === "Logout" ? "#d32f2f" : "#333", fontWeight: 500 }}>{icon} {label}</button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
          {renderPage()}
        </div>
      </div>

      {/* Modals */}
      {modal === "quickbill" && <QuickBillModal onClose={() => setModal(null)} tables={tables} />}
      {modal === "addmenu" && <AddMenuModal onClose={() => setModal(null)} />}
      {modal === "qrcode" && <QRModal onClose={() => setModal(null)} />}
    </div>
  );
}
