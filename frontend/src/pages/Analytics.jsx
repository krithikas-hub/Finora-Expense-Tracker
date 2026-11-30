
import { useEffect, useMemo, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from "recharts";
import api from "../app/api";

const COLORS = ["#8972c7", "#b3a1df", "#d3c8ed", "#9ab6aa", "#e7bd9e", "#a9bfd7", "#d9a8b7"];

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n || 0);

export default function Analytics() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/transactions")
      .then(r => setItems(r.data))
      .catch(e => setError(e.response?.data?.message || "Could not load analytics."));
  }, []);

  const income = items
    .filter(x => x.type === "income")
    .reduce((s, x) => s + Number(x.amount), 0);

  const expenses = items
    .filter(x => x.type === "expense")
    .reduce((s, x) => s + Number(x.amount), 0);

  const totalSavings = items
    .filter(x => x.type === "expense" && x.category?.toLowerCase() === "savings")
    .reduce((s, x) => s + Number(x.amount), 0);

  const availableBalance = income - expenses;

  const categories = useMemo(() => {
    const map = {};
    items.filter(x => x.type === "expense").forEach(x => {
      map[x.category] = (map[x.category] || 0) + Number(x.amount);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [items]);

  const months = useMemo(() => {
    const map = {};
    items.forEach(x => {
      const d = new Date(x.date);
      const key = d.toLocaleDateString("en-IN", {
        month: "short",
        year: "2-digit"
      });
      map[key] ||= { month: key, income: 0, expenses: 0 };
      map[key][x.type === "income" ? "income" : "expenses"] += Number(x.amount);
    });
    return Object.values(map).slice(-6);
  }, [items]);

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">UNDERSTAND YOUR HABITS</span>
          <h1>Analytics</h1>
          <p>A thoughtful look at where your money goes.</p>
        </div>
      </div>

      {error && <div className="notice error">{error}</div>}

      <div className="stats-grid analytics-stats">
        <div className="mini-stat">
          <span>Income</span>
          <strong className="amount-positive">{money(income)}</strong>
        </div>

        <div className="mini-stat">
          <span>Expenses</span>
          <strong className="amount-negative">{money(expenses - totalSavings)}</strong>
        </div>

        <div className="mini-stat">
          <span>Available Balance</span>
          <strong>{money(availableBalance)}</strong>
        </div>

        <div className="mini-stat">
          <span>Total Savings</span>
          <strong>{money(totalSavings)}</strong>
        </div>
      </div>

      <div className="charts-grid">
        <section className="content-card chart-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SPENDING BREAKDOWN</span>
              <h2>By category</h2>
            </div>
          </div>

          {categories.length === 0 ? (
            <div className="empty-state">Add expense transactions to see this chart.</div>
          ) : (
            <>
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categories}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={94}
                      paddingAngle={3}
                    >
                      {categories.map((e, i) => (
                        <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={v => money(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="legend-list">
                {categories.map((c, i) => (
                  <div key={c.name}>
                    <span>
                      <i style={{ background: COLORS[i % COLORS.length] }} />
                      {c.name}
                    </span>
                    <strong>{money(c.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="content-card chart-card">
          <div className="section-heading">
            <div>
              <span className="eyebrow">MONTHLY OVERVIEW</span>
              <h2>Income vs expenses</h2>
            </div>
          </div>

          {months.length === 0 ? (
            <div className="empty-state">Your monthly activity will appear here.</div>
          ) : (
            <div className="bar-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={months} barGap={7}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eeeaf5" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} width={42} />
                  <Tooltip formatter={v => money(v)} />
                  <Bar dataKey="income" name="Income" fill="#8f7acb" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#d6a8b8" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
