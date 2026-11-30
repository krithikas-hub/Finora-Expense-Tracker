import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Wallet, ArrowRight, ShieldCheck } from "lucide-react";
import api from "../app/api";
import { setCredentials } from "../features/auth/authSlice";

export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const { data } = await api.post(`/auth/${signup ? "signup" : "login"}`, form);
      dispatch(setCredentials(data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect. Check that the backend is running.");
    } finally { setLoading(false); }
  }

  return <div className="auth-screen">
    <div className="auth-visual">
      <div className="auth-brand"><span className="brand-mark"><Wallet size={21}/></span> finora</div>
      <div className="visual-copy"><span className="eyebrow light">A CALMER WAY TO MANAGE MONEY</span><h1>Make room for<br/><em>what matters.</em></h1><p>See your spending clearly, build healthy habits, and feel more in control of your money.</p><div className="visual-orb"><div className="orb-inner"><Wallet size={34}/></div></div></div>
      <div className="visual-foot"><ShieldCheck size={16}/> Your financial space, private and secure.</div>
    </div>
    <div className="auth-panel"><div className="auth-form-wrap">
      <span className="eyebrow">{signup ? "GET STARTED" : "WELCOME BACK"}</span>
      <h2>{signup ? "Create your account" : "Good to see you again."}</h2>
      <p className="muted">{signup ? "A clearer picture of your money starts here." : "Sign in to pick up where you left off."}</p>
      <form onSubmit={submit}>
        {signup && <label>Your name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Enter your name" required maxLength="60"/></label>}
        <label>Email address<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" required/></label>
        <label>Password<input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder={signup ? "At least 8 characters" : "Enter your password"} minLength={signup ? 8 : 1} required/></label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn-primary auth-submit" disabled={loading}>{loading ? "Please wait..." : signup ? "Create account" : "Sign in"} <ArrowRight size={17}/></button>
      </form>
      <p className="auth-switch">{signup ? "Already have an account?" : "New to Finora?"} <Link to={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link></p>
    </div></div>
  </div>;
}
