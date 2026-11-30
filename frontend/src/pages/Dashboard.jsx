import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight, ArrowDownRight, ArrowRight, CalendarDays } from "lucide-react";
import api from "../app/api";
import StatCard from "../components/StatCard";
import TransactionForm from "../components/TransactionForm";

const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n || 0);
export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  async function load() { try { const {data}=await api.get("/transactions"); setItems(data); setError(""); } catch(e) { setError(e.response?.data?.message || "Could not load your transactions."); } finally { setLoading(false); } }
  useEffect(()=>{load();},[]);
  const totals = useMemo(()=>items.reduce((a,t)=>{ if(t.type==="income") a.income+=t.amount; else a.expense+=t.amount; return a; },{income:0,expense:0}),[items]);
  const recent = items.slice(0,5);
  async function add(payload) { await api.post("/transactions",payload); await load(); }
  return <div>
    <div className="page-heading"><div><span className="eyebrow">YOUR FINANCIAL SNAPSHOT</span><h1>Overview</h1><p>A little clarity can make a big difference.</p></div><button className="btn-primary" onClick={()=>setShowForm(true)}><Plus size={17}/> Add transaction</button></div>
    {error && <div className="notice error">{error}</div>}
    <section className="stats-grid">
      <StatCard kind="balance" label="Available balance" value={money(totals.income-totals.expense)} hint="Income minus expenses"/>
      <StatCard kind="income" label="Total income" value={money(totals.income)} hint="All recorded income"/>
      <StatCard kind="expense" label="Total expenses" value={money(totals.expense)} hint="All recorded expenses"/>
    </section>
    <section className="content-card recent-card">
      <div className="section-heading"><div><span className="eyebrow">LATEST ACTIVITY</span><h2>Recent transactions</h2></div><Link className="text-link" to="/transactions">View all <ArrowRight size={15}/></Link></div>
      {loading ? <p className="empty-state">Loading your activity...</p> : recent.length===0 ? <div className="empty-state"><div className="empty-icon"><CalendarDays/></div><h3>Your story starts here</h3><p>Add your first transaction to see your money overview.</p><button className="btn-soft" onClick={()=>setShowForm(true)}><Plus size={16}/> Add first transaction</button></div> :
      <div className="transaction-list">{recent.map(t=><div className="transaction-item" key={t._id}><div className={`transaction-symbol ${t.type}`}>{t.type==="income"?<ArrowDownRight size={18}/>:<ArrowUpRight size={18}/>}</div><div className="transaction-description"><strong>{t.title}</strong><small>{t.category} · {new Date(t.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</small></div><strong className={t.type==="income"?"amount-positive":"amount-negative"}>{t.type==="income"?"+":"−"}{money(t.amount)}</strong></div>)}</div>}
    </section>
    <div className="gentle-note"><span>✦</span><p>Small steps count. Keep showing up for your financial goals.</p></div>
    {showForm && <TransactionForm onClose={()=>setShowForm(false)} onSave={add}/>}
  </div>;
}
