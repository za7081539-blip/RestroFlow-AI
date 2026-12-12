"use client";

import { useEffect, useMemo, useState } from "react";
import AuthShell from "@/components/auth/auth-shell";
import {
  LayoutDashboard, ShoppingBag, Utensils, ChefHat, Users, Package,
  CalendarDays, BarChart3, Settings, Bell, Search, Plus, ArrowUpRight, Send, Bot,
  Clock3, CheckCircle2, Truck, MoreHorizontal, Sparkles, Menu, X, LogOut,
  Trash2, Pencil, Save, Wallet, TrendingUp, ClipboardList, CircleDollarSign
} from "lucide-react";
import CreateOrderDialog from "@/components/dashboard/create-order-dialog";

const KEY = "restroflow-app-v1";
const initialMenu = [
  { id: "m1", name: "Chicken Biryani", category: "Main Course", price: 950, stock: 35, available: true },
  { id: "m2", name: "Beef Burger", category: "Fast Food", price: 850, stock: 24, available: true },
  { id: "m3", name: "Zinger Burger", category: "Fast Food", price: 750, stock: 18, available: true },
  { id: "m4", name: "Chicken Karahi", category: "Main Course", price: 1800, stock: 12, available: true },
  { id: "m5", name: "French Fries", category: "Sides", price: 350, stock: 40, available: true },
  { id: "m6", name: "Chicken Tikka", category: "BBQ", price: 650, stock: 20, available: true },
];
const seedOrders = [
  { id: "#RF-1024", customer: "Ahmed Khan", phone: "03001234567", items: "2 items", amount: "Rs. 1,850", total: 1850, status: "Preparing", paymentStatus: "Paid", orderType: "Dine In", orderItems: [{ name: "Chicken Biryani", quantity: 1, price: 950 }, { name: "French Fries", quantity: 1, price: 900 }], createdAt: new Date().toISOString() },
  { id: "#RF-1023", customer: "Sara Ahmed", phone: "03007654321", items: "3 items", amount: "Rs. 2,400", total: 2400, status: "Ready", paymentStatus: "Pending", orderType: "Takeaway", orderItems: [], createdAt: new Date().toISOString() },
  { id: "#RF-1022", customer: "Ali Raza", phone: "03111234567", items: "1 item", amount: "Rs. 950", total: 950, status: "Delivered", paymentStatus: "Paid", orderType: "Delivery", orderItems: [], createdAt: new Date().toISOString() },
];
const nav = [
  ["Dashboard", LayoutDashboard], ["Restro AI", Bot], ["Orders", ShoppingBag], ["POS System", Wallet],
  ["Kitchen", ChefHat], ["Menu Management", Utensils], ["Inventory", Package],
  ["Customers", Users], ["Reservations", CalendarDays], ["Analytics", BarChart3], ["Settings", Settings]
];
const money = n => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;
const today = () => new Date().toISOString().slice(0, 10);

function readData() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; }
}
function Status({ children }) {
  const c = children === "Delivered" || children === "Paid" || children === "Available" ? "bg-green-50 text-green-700" :
    children === "Preparing" || children === "Pending" ? "bg-amber-50 text-amber-700" :
      children === "Ready" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600";
  return <span className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${c}`}>{children}</span>;
}
function Field({ label, ...props }) {
  return <label className="block text-xs font-semibold text-gray-600">{label}<input {...props} className={`mt-2 h-11 w-full rounded-xl border border-[#e8e8e3] bg-white px-3.5 text-sm outline-none focus:border-[#d5a72f] ${props.className || ""}`} /></label>;
}
function Panel({ title, subtitle, action, children }) {
  return <section className="rounded-2xl border border-[#eeeeea] bg-white p-5 shadow-sm md:p-6"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-extrabold">{title}</h3>{subtitle && <p className="mt-1 text-xs text-gray-400">{subtitle}</p>}</div>{action}</div>{children}</section>;
}

function AdminDashboard({ adminRequests, onSignOut, profile }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [data, setData] = useState({ orders: seedOrders, menu: initialMenu, reservations: [], expenses: [], restaurantName: "RestroFlow Restaurant" });
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("Dashboard");
  const [createOpen, setCreateOpen] = useState(false);
  const [modal, setModal] = useState("");
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({});
  const [aiMessages, setAiMessages] = useState([{ role: "model", content: "Assalam-o-alaikum! Main Restro AI hoon. Aap mujhse general questions ya apne restaurant ke orders, sales aur stock ke baare mein pooch sakte hain." }]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  useEffect(() => { const saved = readData(); if (saved) setData(d => ({ ...d, ...saved })); setReady(true); }, []);
  useEffect(() => { if (ready) localStorage.setItem(KEY, JSON.stringify(data)); }, [data, ready]);
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(""), 2800); return () => clearTimeout(t); }, [notice]);
  const orders = data.orders;
  const revenue = orders.filter(o => o.paymentStatus === "Paid").reduce((s, o) => s + (o.total || Number(String(o.amount).replace(/[^\d]/g, "")) || 0), 0);
  const pending = orders.filter(o => !["Delivered", "Cancelled"].includes(o.status)).length;
  const customers = [...new Map(orders.map(o => [o.phone || o.customer, { name: o.customer, phone: o.phone || "—", orders: orders.filter(x => x.phone === o.phone).length }])).values()];
  const filtered = items => items.filter(x => JSON.stringify(x).toLowerCase().includes(search.toLowerCase()));
  const updateOrder = (id, patch) => setData(d => ({ ...d, orders: d.orders.map(o => o.id === id ? { ...o, ...patch } : o) }));
  const addOrder = details => {
    const idNum = Math.max(1024, ...orders.map(o => Number(String(o.id).replace(/\D/g, "")) || 0)) + 1;
    const count = details.items.reduce((n, i) => n + i.quantity, 0);
    const order = { id: `#RF-${idNum}`, customer: details.customerName, phone: details.phone, items: `${count} items`, amount: money(details.total), total: details.total, status: "Preparing", paymentStatus: details.paymentStatus, orderType: details.orderType, orderItems: details.items, createdAt: new Date().toISOString() };
    setData(d => ({ ...d, orders: [order, ...d.orders] })); setNotice("Order created successfully"); return true;
  };
  const openForm = (type, item = null) => { setEditing(item); setForm(item ? { ...item } : {}); setModal(type); };
  const saveMenu = e => { e.preventDefault(); const item = { id: editing?.id || `m${Date.now()}`, name: form.name, category: form.category || "Main Course", price: Number(form.price), stock: Number(form.stock || 0), available: form.available !== false }; setData(d => ({ ...d, menu: editing ? d.menu.map(x => x.id === item.id ? item : x) : [item, ...d.menu] })); setModal(""); setNotice("Menu item saved"); };
  const saveReservation = e => { e.preventDefault(); const item = { id: editing?.id || `R-${Date.now()}`, ...form }; setData(d => ({ ...d, reservations: editing ? d.reservations.map(x => x.id === item.id ? item : x) : [item, ...d.reservations] })); setModal(""); setNotice("Reservation saved"); };
  const deleteItem = (type, id) => { if (!confirm("Are you sure you want to delete this record?")) return; setData(d => ({ ...d, [type]: d[type].filter(x => x.id !== id) })); setNotice("Record deleted"); };
  const btn = "rounded-xl bg-[#f4c542] px-4 py-2.5 text-xs font-bold text-[#171717] transition hover:bg-[#e8bb43]";
  const ghost = "rounded-xl border border-[#e8e8e3] px-3 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50";
  const heading = <div className="mb-7 flex flex-wrap items-center justify-between gap-4"><div><p className="text-xs text-gray-400">Workspace / {view}</p><h1 className="mt-1 text-2xl font-extrabold">{view}</h1></div>{["Dashboard", "Orders", "POS System"].includes(view) && <button className={btn} onClick={() => setCreateOpen(true)}><Plus className="mr-1 inline" size={15} /> Create New Order</button>}</div>;
  const table = (headers, rows) => <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-xs"><thead className="bg-[#fafaf8] text-[10px] uppercase tracking-wider text-gray-400"><tr>{headers.map(h => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>;
  const row = (cells, key) => <tr key={key} className="border-t border-[#eeeeea]">{cells.map((c, i) => <td key={i} className="px-4 py-4 text-gray-600">{c}</td>)}</tr>;
  const dashboard = <>{adminRequests}<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Total Revenue", money(revenue), Wallet], ["Total Orders", orders.length, ShoppingBag], ["Active Customers", customers.length, Users], ["Open Orders", pending, Clock3]].map(([t, v, I]) => <div key={t} className="rounded-2xl border border-[#eeeeea] bg-white p-5"><div className="flex justify-between text-sm text-gray-500">{t}<I size={19} /></div><p className="mt-5 text-2xl font-extrabold">{v}</p><p className="mt-2 text-xs text-gray-400">Live from saved records</p></div>)}</div><div className="mt-6 grid gap-5 xl:grid-cols-3"><div className="xl:col-span-2"><Panel title="Recent Orders" subtitle="Latest restaurant orders" action={<button className={ghost} onClick={() => setView("Orders")}>View all</button>}>{table(["Order ID", "Customer", "Type", "Amount", "Status", "Action"], orders.slice(0, 6).map(o => row([<b>{o.id}</b>, o.customer, o.orderType, money(o.total), <Status>{o.status}</Status>, <button className={ghost} onClick={() => setView("Orders")}>Manage</button>], o.id)))}</Panel></div><Panel title="Quick Actions" subtitle="Common tasks"><div className="space-y-3">{[["Create order", () => setCreateOpen(true)], ["Add menu item", () => openForm("menu")], ["New reservation", () => openForm("reservation")], ["View kitchen", () => setView("Kitchen")]].map(([t, fn]) => <button key={t} onClick={fn} className="w-full rounded-xl border border-[#eeeeea] p-3 text-left text-xs font-bold hover:bg-[#fffaf0]">{t} <ArrowUpRight className="float-right" size={15} /></button>)}</div></Panel></div></>;
  const ordersView = <Panel title="All Orders" subtitle="Update preparation and payment status" action={<input placeholder="Search orders..." value={search} onChange={e => setSearch(e.target.value)} className="rounded-lg border px-3 py-2 text-xs" />}>{table(["Order", "Customer", "Phone", "Items", "Total", "Order type", "Payment", "Kitchen status"], filtered(orders).map(o => row([<b>{o.id}</b>, o.customer, o.phone || "—", o.items, money(o.total), o.orderType, <select className="rounded-lg border p-2" value={o.paymentStatus} onChange={e => updateOrder(o.id, { paymentStatus: e.target.value })}><option>Paid</option><option>Pending</option></select>, <select className="rounded-lg border p-2" value={o.status} onChange={e => updateOrder(o.id, { status: e.target.value })}>{["Preparing", "Ready", "Delivered", "Cancelled"].map(s => <option key={s}>{s}</option>)}</select>], o.id)))}</Panel>;
  const menuView = <Panel title="Restaurant Menu" subtitle="Create, update and manage food items" action={<button className={btn} onClick={() => openForm("menu")}><Plus className="mr-1 inline" size={14} /> Add item</button>}>{table(["Item", "Category", "Price", "Stock", "Availability", "Actions"], filtered(data.menu).map(m => row([<b>{m.name}</b>, m.category, money(m.price), m.stock, <Status>{m.available ? "Available" : "Unavailable"}</Status>, <><button className={ghost} onClick={() => openForm("menu", m)}><Pencil size={13} /></button> <button className={ghost} onClick={() => deleteItem("menu", m.id)}><Trash2 size={13} /></button></>], m.id)))}</Panel>;
  const kitchen = <Panel title="Kitchen Display" subtitle="Move orders through preparation">{orders.filter(o => !["Delivered", "Cancelled"].includes(o.status)).map(o => <div key={o.id} className="mb-3 rounded-xl border p-4"><div className="flex flex-wrap justify-between gap-2"><b>{o.id} · {o.customer}</b><Status>{o.status}</Status></div><p className="my-2 text-xs text-gray-500">{o.orderItems?.map(i => `${i.quantity} × ${i.name}`).join(", ") || o.items} · {o.orderType}</p><div className="flex gap-2"><button className={ghost} onClick={() => updateOrder(o.id, { status: "Preparing" })}>Preparing</button><button className={ghost} onClick={() => updateOrder(o.id, { status: "Ready" })}>Ready</button><button className={btn} onClick={() => updateOrder(o.id, { status: "Delivered" })}>Complete</button></div></div>)}</Panel>;
  const customersView = <Panel title="Customers" subtitle="Automatically collected from orders">{table(["Customer", "Phone", "Orders"], customers.map(c => row([<b>{c.name}</b>, c.phone, c.orders], c.phone)))}</Panel>;
  const reservationsView = <Panel title="Reservations" subtitle="Manage table bookings" action={<button className={btn} onClick={() => openForm("reservation")}><Plus className="mr-1 inline" size={14} /> New reservation</button>}>{data.reservations.length ? table(["Customer", "Phone", "Date", "Time", "Guests", "Status", "Actions"], data.reservations.map(r => row([r.name, r.phone, r.date, r.time, r.guests, <select className="rounded-lg border p-2" value={r.status || "Booked"} onChange={e => setData(d => ({ ...d, reservations: d.reservations.map(x => x.id === r.id ? { ...x, status: e.target.value } : x) }))}><option>Booked</option><option>Seated</option><option>Completed</option><option>Cancelled</option></select>, <button className={ghost} onClick={() => deleteItem("reservations", r.id)}><Trash2 size={13} /></button>], r.id))) : <p className="text-sm text-gray-500">No reservations yet. Create your first booking.</p>}</Panel>;
  const inventory = <Panel title="Inventory" subtitle="Track stock levels and adjust quantities">{table(["Item", "Current stock", "Stock status", "Adjust stock"], data.menu.map(m => row([m.name, m.stock, <Status>{m.stock < 10 ? "Low stock" : "In stock"}</Status>, <div className="flex gap-2"><button className={ghost} onClick={() => setData(d => ({ ...d, menu: d.menu.map(x => x.id === m.id ? { ...x, stock: Math.max(0, x.stock - 1) } : x) }))}>−</button><button className={ghost} onClick={() => setData(d => ({ ...d, menu: d.menu.map(x => x.id === m.id ? { ...x, stock: x.stock + 1 } : x) }))}>+</button></div>], m.id)))}</Panel>;
  const analytics = <div className="grid gap-5 md:grid-cols-2"><Panel title="Sales summary"><p className="text-3xl font-extrabold">{money(revenue)}</p><p className="mt-2 text-xs text-gray-500">Revenue from paid orders</p></Panel><Panel title="Order summary"><p className="text-3xl font-extrabold">{orders.length}</p><p className="mt-2 text-xs text-gray-500">{pending} orders currently open</p></Panel><Panel title="Payment breakdown"><p className="text-sm">Paid: {orders.filter(o => o.paymentStatus === "Paid").length}</p><p className="mt-2 text-sm">Pending: {orders.filter(o => o.paymentStatus === "Pending").length}</p></Panel><Panel title="Popular menu items"><p className="text-sm text-gray-600">{data.menu.slice(0, 5).map(m => m.name).join(" · ")}</p></Panel></div>;
  const sendAiMessage = async (event) => {
    event?.preventDefault();
    const question = aiInput.trim();
    if (!question || aiLoading) return;
    const next = [...aiMessages, { role: "user", content: question }];
    setAiMessages(next); setAiInput(""); setAiError(""); setAiLoading(true);
    const restaurantData = { restaurantName: data.restaurantName, summary: { totalOrders: orders.length, paidRevenue: revenue, openOrders: pending, paidOrders: orders.filter(o => o.paymentStatus === "Paid").length, pendingPayments: orders.filter(o => o.paymentStatus === "Pending").length }, orders: orders.slice(0, 100).map(o => ({ id: o.id, customer: o.customer, total: o.total, status: o.status, paymentStatus: o.paymentStatus, orderType: o.orderType, items: o.orderItems || o.items, createdAt: o.createdAt })), menu: data.menu.map(m => ({ name: m.name, category: m.category, price: m.price, stock: m.stock, available: m.available })), reservations: data.reservations };
    try {
      const response = await fetch("/api/restro-ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next.slice(-12), restaurantData }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "AI request failed");
      setAiMessages(current => [...current, { role: "model", content: result.answer }]);
    } catch (error) { setAiError(error.message || "AI se connection nahi ho saka."); }
    finally { setAiLoading(false); }
  };
  const restroAI = <div className="mx-auto max-w-4xl"><Panel title="Restro AI Assistant" subtitle="Gemini-powered chatbot with your current restaurant records"><div className="mb-4 flex items-center gap-3 rounded-xl bg-[#fff8e5] p-4"><div className="rounded-xl bg-[#f4c542] p-3"><Bot size={22} /></div><div><p className="text-sm font-bold">Ask anything about your restaurant</p><p className="mt-1 text-xs text-gray-500">Orders, paid sales, pending payments, menu, stock — or general questions.</p></div></div><div className="mb-4 max-h-[480px] min-h-[260px] space-y-3 overflow-y-auto rounded-xl border border-[#eeeeea] bg-[#fafaf8] p-4">{aiMessages.map((message, index) => <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "bg-[#171717] text-white" : "border border-[#eeeeea] bg-white text-gray-700"}`}>{message.content}</div></div>)}{aiLoading && <div className="text-xs text-gray-500">Restro AI is thinking...</div>}</div>{aiError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">{aiError}</p>}<form onSubmit={sendAiMessage} className="flex gap-2"><input value={aiInput} onChange={e => setAiInput(e.target.value)} placeholder="Ask Restro AI anything..." className="min-w-0 flex-1 rounded-xl border border-[#e8e8e3] px-4 py-3 text-sm outline-none focus:border-[#d5a72f]" /><button disabled={aiLoading || !aiInput.trim()} className="rounded-xl bg-[#f4c542] px-5 py-3 text-sm font-bold disabled:opacity-50"><Send size={17} /></button></form><p className="mt-3 text-[11px] text-gray-400">AI answers can be inaccurate. Verify important business decisions against your records.</p></Panel></div>;
  const settings = <Panel title="Restaurant Settings" subtitle="Update the name shown in your workspace"><form className="max-w-lg space-y-4" onSubmit={e => { e.preventDefault(); setNotice("Settings saved"); }}><Field label="Restaurant name" value={data.restaurantName} onChange={e => setData(d => ({ ...d, restaurantName: e.target.value }))} /><button className={btn}>Save settings</button><p className="text-xs text-gray-400">Your data is saved in this browser using local storage.</p></form></Panel>;
  const pos = <Panel title="Point of Sale" subtitle="Start a counter sale"><p className="mb-4 text-sm text-gray-600">Create a dine-in, takeaway or delivery order using the order form.</p><button className={btn} onClick={() => setCreateOpen(true)}><Plus className="mr-1 inline" size={14} /> Start new sale</button></Panel>;
  const viewContent = { "Restro AI": restroAI, "Dashboard": dashboard, "Orders": ordersView, "POS System": pos, "Kitchen": kitchen, "Menu Management": menuView, "Inventory": inventory, "Customers": customersView, "Reservations": reservationsView, "Analytics": analytics, "Settings": settings }[view];
  return <div id="admin-workspace" className="min-h-screen bg-[#f7f7f4] text-[#171717]"><aside className="fixed inset-y-0 left-0 z-30 hidden w-[255px] flex-col border-r border-[#eeeeea] bg-white lg:flex"><div className="flex h-[78px] items-center gap-3 border-b px-6"><div className="rounded-xl bg-[#f4c542] p-3"><Utensils size={20} /></div><div><b>RestroFlow <span className="text-[#d5a72f]">AI</span></b><p className="text-[10px] uppercase tracking-widest text-gray-400">Restaurant OS</p></div></div><p className="px-5 pb-2 pt-7 text-[10px] font-bold uppercase tracking-widest text-gray-400">Workspace</p><nav className="flex-1 space-y-1 overflow-y-auto px-3">{nav.map(([label, Icon]) => <button key={label} onClick={() => { setView(label); setSearch(""); }} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[13px] font-semibold ${view === label ? "bg-[#fff5d6] text-[#171717]" : "text-gray-500 hover:bg-gray-50"}`}><Icon size={18} />{label}{label === "Orders" && <span className="ml-auto rounded-full bg-[#f4c542] px-2 py-0.5 text-[10px]">{pending}</span>}</button>)}</nav><div className="m-4 rounded-2xl bg-[#171717] p-4 text-white"><div className="mb-2 flex items-center gap-2"><Sparkles size={16} className="text-[#f4c542]" /><b className="text-sm">Restro AI</b></div><p className="text-xs leading-5 text-gray-400">Ask questions about your restaurant or chat about anything.</p><button onClick={() => setView("Restro AI")} className="mt-3 w-full rounded-lg bg-[#f4c542] px-3 py-2 text-xs font-bold text-[#171717]">Open AI Assistant</button></div><div className="border-t p-4 text-xs font-semibold">Restaurant Admin <span className="block mt-1 font-normal text-gray-400">Owner Account</span></div></aside><main className="min-h-screen lg:ml-[255px]"><header className="sticky top-0 z-20 flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b bg-white/95 px-5 py-3 backdrop-blur md:px-8"><div><p className="text-xs text-gray-400">{data.restaurantName}</p><b className="text-sm">{view}</b></div><div className="flex flex-wrap items-center gap-3"><input aria-label="Search current section" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="w-32 rounded-lg border px-3 py-2 text-xs sm:w-52" /><div className="relative">
  <button
    onClick={() => setProfileOpen(!profileOpen)}
    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f4c542] font-bold"
  >
    {(profile?.full_name || profile?.email || "A").charAt(0).toUpperCase()}
  </button>

  {profileOpen && (
    <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border bg-white p-4 shadow-xl">
      <p className="font-bold text-gray-900">
        {profile?.full_name || "User"}
      </p>
      <p className="mt-1 break-all text-xs text-gray-500">
        {profile?.email || "Email unavailable"}
      </p>
      <p className="mt-2 text-xs font-semibold capitalize text-amber-600">
        {profile?.role || "User"}
      </p>
      <button
        onClick={onSignOut}
        className="mt-4 w-full rounded-lg bg-gray-100 px-3 py-2 text-xs font-bold"
      >
        Logout
      </button>
    </div>
  )}
</div><button onClick={onSignOut} className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50"><LogOut size={14} /> Sign out</button></div></header><div className="mx-auto max-w-[1500px] p-5 md:p-8">{heading}{viewContent}</div><footer className="px-8 py-6 text-center text-xs text-gray-400">© {new Date().getFullYear()} RestroFlow AI · Restaurant Management System</footer></main>{createOpen && <CreateOrderDialog onClose={() => setCreateOpen(false)} onCreate={addOrder} error="" />}{modal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"><form onSubmit={modal === "menu" ? saveMenu : saveReservation} className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-2xl"><div className="flex justify-between"><h2 className="text-lg font-extrabold">{editing ? "Edit" : "Add"} {modal === "menu" ? "Menu Item" : "Reservation"}</h2><button type="button" onClick={() => setModal("")}><X size={20} /></button></div>{modal === "menu" ? <><Field label="Item name" required value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /><Field label="Category" required value={form.category || ""} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} /><div className="grid grid-cols-2 gap-3"><Field label="Price (Rs.)" type="number" min="0" required value={form.price || ""} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /><Field label="Stock quantity" type="number" min="0" value={form.stock ?? 0} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} /></div></> : <><Field label="Customer name" required value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /><Field label="Phone" required value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /><div className="grid grid-cols-2 gap-3"><Field label="Date" type="date" required min={today()} value={form.date || today()} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /><Field label="Time" type="time" required value={form.time || ""} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} /></div><Field label="Number of guests" type="number" min="1" required value={form.guests || 2} onChange={e => setForm(f => ({ ...f, guests: e.target.value }))} /></>}<div className="flex justify-end gap-2"><button type="button" className={ghost} onClick={() => setModal("")}>Cancel</button><button className={btn}>Save</button></div></form></div>}{notice && <div role="status" className="fixed bottom-5 right-5 z-[60] rounded-xl bg-[#171717] px-5 py-3 text-sm font-semibold text-white shadow-xl">{notice}</div>}</div>;
}

export default function Home() {
  return <AuthShell AdminDashboard={AdminDashboard} />;
}
