import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, ArrowDownRight, ArrowUpRight } from "lucide-react";
import api from "../app/api";
import TransactionForm from "../components/TransactionForm";

const money=(n)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(n||0);
export default function Transactions() {
  const [items,setItems]=useState([]); const [query,setQuery]=useState(""); const [filter,setFilter]=useState("all");
  const [modal,setModal]=useState(false); const [editing,setEditing]=useState(null); const [error,setError]=useState("");
  async function load(){try{const {data}=await api.get("/transactions");setItems(data);setError("");}catch(e){setError(e.response?.data?.message||"Unable to load transactions.");}}
  useEffect(()=>{load();},[]);
  async function save(payload){if(editing) await api.put(`/transactions/${editing._id}`,payload); else await api.post("/transactions",payload);setEditing(null);await load();}
  async function remove(id){if(!window.confirm("Delete this transaction?"))return;try{await api.delete(`/transactions/${id}`);await load();}catch(e){setError(e.response?.data?.message||"Could not delete transaction.");}}
  const visible=items.filter(t=>(filter==="all"||t.type===filter)&&`${t.title} ${t.category}`.toLowerCase().includes(query.toLowerCase()));
  function openEdit(t){setEditing(t);setModal(true);}
  return <div><div className="page-heading"><div><span className="eyebrow">YOUR MONEY, ORGANIZED</span><h1>Transactions</h1><p>Every little detail, all in one place.</p></div><button className="btn-primary" onClick={()=>{setEditing(null);setModal(true)}}><Plus size={17}/> Add transaction</button></div>
    {error&&<div className="notice error">{error}</div>}
    <section className="content-card"><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search transactions"/></div><select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All types</option><option value="income">Income</option><option value="expense">Expenses</option></select></div>
      {visible.length===0?<div className="empty-state"><p>No matching transactions yet.</p></div>:<div className="transaction-list">{visible.map(t=><div className="transaction-item" key={t._id}><div className={`transaction-symbol ${t.type}`}>{t.type==="income"?<ArrowDownRight size={18}/>:<ArrowUpRight size={18}/>}</div><div className="transaction-description"><strong>{t.title}</strong><small>{t.category} · {new Date(t.date).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</small></div><strong className={t.type==="income"?"amount-positive":"amount-negative"}>{t.type==="income"?"+":"−"}{money(t.amount)}</strong><div className="item-actions"><button className="icon-button" title="Edit" onClick={()=>openEdit(t)}><Pencil size={16}/></button><button className="icon-button danger-hover" title="Delete" onClick={()=>remove(t._id)}><Trash2 size={16}/></button></div></div>)}</div>}
    </section>{modal&&<TransactionForm initial={editing} onClose={()=>{setModal(false);setEditing(null)}} onSave={save}/>}</div>;
}
