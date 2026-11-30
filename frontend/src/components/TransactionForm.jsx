import { useState } from "react";
import { X } from "lucide-react";

const categories = ["Food", "Shopping", "Travel", "Bills", "Education", "Health", "Salary", "Freelance", "Other"];
export default function TransactionForm({ initial, onClose, onSave }) {
  const [form, setForm] = useState({
    title: initial?.title || "", amount: initial?.amount || "", type: initial?.type || "expense",
    category: initial?.category || "Food", date: initial?.date ? new Date(initial.date).toISOString().slice(0,10) : new Date().toISOString().slice(0,10)
  });
  const [error, setError] = useState("");
  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }
  async function submit(e) {
    e.preventDefault();
    try { await onSave({ ...form, amount: Number(form.amount) }); onClose(); }
    catch (err) { setError(err.response?.data?.message || "Could not save transaction."); }
  }
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <form className="modal-card" onSubmit={submit}>
      <div className="modal-heading"><div><span className="eyebrow">MONEY MOVEMENT</span><h2>{initial ? "Edit transaction" : "Add transaction"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div>
      {error && <p className="form-error">{error}</p>}
      <label>Description<input name="title" value={form.title} onChange={change} placeholder="e.g. Monthly salary" maxLength="100" required /></label>
      <div className="form-grid"><label>Amount (₹)<input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={change} placeholder="0.00" required /></label><label>Type<select name="type" value={form.type} onChange={change}><option value="expense">Expense</option><option value="income">Income</option></select></label></div>
      <div className="form-grid"><label>Category<select name="category" value={form.category} onChange={change}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Date<input name="date" type="date" value={form.date} onChange={change} required /></label></div>
      <div className="modal-actions"><button type="button" className="btn-quiet" onClick={onClose}>Cancel</button><button className="btn-primary">{initial ? "Save changes" : "Add transaction"}</button></div>
    </form>
  </div>;
}
