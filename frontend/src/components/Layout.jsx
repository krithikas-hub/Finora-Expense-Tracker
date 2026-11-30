import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";
import { Wallet, LayoutDashboard, ReceiptText, ChartNoAxesCombined, Target, LogOut, Sparkles } from "lucide-react";

export default function Layout() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  function signOut() {
    dispatch(logout());
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Wallet size={21} /></span><span>finora</span></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          <NavLink to="/" end><LayoutDashboard size={18}/> Overview</NavLink>
          <NavLink to="/transactions"><ReceiptText size={18}/> Transactions</NavLink>
          <NavLink to="/analytics"><ChartNoAxesCombined size={18}/> Analytics</NavLink>
          <NavLink to="/goals"><Target size={18}/> Savings goals</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note"><Sparkles size={17}/><span>A little progress each day adds up.</span></div>
          <button className="logout-link" onClick={signOut}><LogOut size={18}/> Sign out</button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="mobile-brand"><Wallet size={19}/> finora</div>
          <div className="topbar-right">
            <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
            <div><strong>{user?.name || "Your account"}</strong><small>Personal account</small></div>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
