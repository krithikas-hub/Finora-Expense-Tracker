import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
const icons = { balance: Wallet, income: TrendingUp, expense: TrendingDown, saved: PiggyBank };
export default function StatCard({ label, value, kind, hint }) {
  const Icon = icons[kind] || Wallet;
  return <article className={`stat-card ${kind}`}><div className="stat-top"><span>{label}</span><span className="stat-icon"><Icon size={19}/></span></div><strong>{value}</strong><small>{hint}</small></article>;
}
