
import { useEffect, useState } from "react";
import { Plus, Target, Trash2, Pencil, X, Wallet } from "lucide-react";
import api from "../app/api";

const money = n =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(n || 0);

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [contributing, setContributing] = useState(null);
  const [amount, setAmount] = useState("");
  const [form, setForm] = useState({
    name: "",
    targetAmount: "",
    savedAmount: "0",
    dueDate: ""
  });
  const [error, setError] = useState("");

  async function load() {
    try {
      const { data } = await api.get("/goals");
      setGoals(data);
      setError("");
    } catch (e) {
      setError(e.response?.data?.message || "Could not load goals.");
    }
  }

  useEffect(() => {
    load();
  }, []);

  function open(goal = null) {
    setEditing(goal);
    setForm(
      goal
        ? {
            name: goal.name,
            targetAmount: goal.targetAmount,
            savedAmount: goal.savedAmount,
            dueDate: goal.dueDate
              ? new Date(goal.dueDate).toISOString().slice(0, 10)
              : ""
          }
        : {
            name: "",
            targetAmount: "",
            savedAmount: "0",
            dueDate: ""
          }
    );
    setModal(true);
  }

  async function save(e) {
    e.preventDefault();
    setError("");

    try {
      if (editing) {
        await api.put(`/goals/${editing._id}`, form);
      } else {
        await api.post("/goals", form);
      }

      setModal(false);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save goal.");
    }
  }

  // Add money and automatically create a Savings transaction
  async function addMoney(e) {
    e.preventDefault();

    if (!contributing || Number(amount) <= 0) {
      setError("Please enter a valid amount.");
      return;
    }

    try {
      await api.post(`/goals/${contributing._id}/contribute`, {
        amount: Number(amount)
      });

      setContributing(null);
      setAmount("");
      setError("");

      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add money.");
    }
  }

  async function remove(id) {
    if (!confirm("Delete this savings goal?")) return;

    try {
      await api.delete(`/goals/${id}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not delete goal.");
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <span className="eyebrow">PLAN FOR TOMORROW</span>
          <h1>Savings goals</h1>
          <p>Give the things you care about a place in your plan.</p>
        </div>

        <button className="btn-primary" onClick={() => open()}>
          <Plus size={17} /> New goal
        </button>
      </div>

      {error && <div className="notice error">{error}</div>}

      {goals.length === 0 ? (
        <section className="content-card empty-state">
          <div className="empty-icon"><Target /></div>
          <h3>What are you saving for?</h3>
          <p>Create a goal and watch your progress grow.</p>

          <button className="btn-soft" onClick={() => open()}>
            <Plus size={16} /> Create your first goal
          </button>
        </section>
      ) : (
        <div className="goals-grid">
          {goals.map(g => {
            const percent = Math.min(
              100,
              Math.round((g.savedAmount / g.targetAmount) * 100)
            );

            return (
              <article className="goal-card" key={g._id}>
                <div className="goal-card-top">
                  <div className="goal-icon">
                    <Target size={20} />
                  </div>

                  <div className="item-actions">
                    <button className="icon-button" onClick={() => open(g)}>
                      <Pencil size={16} />
                    </button>

                    <button
                      className="icon-button danger-hover"
                      onClick={() => remove(g._id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <h3>{g.name}</h3>

                <div className="goal-numbers">
                  <strong>{money(g.savedAmount)}</strong>
                  <span>of {money(g.targetAmount)}</span>
                </div>

                <div className="progress-track">
                  <div style={{ width: `${percent}%` }} />
                </div>

                <div className="goal-foot">
                  <span>{percent}% saved</span>
                  <span>
                    {g.dueDate
                      ? `Target ${new Date(g.dueDate).toLocaleDateString("en-IN")}`
                      : "Keep going"}
                  </span>
                </div>

                <button
                  className="btn-soft"
                  style={{ width: "100%", marginTop: "18px" }}
                  onClick={() => {
                    setContributing(g);
                    setAmount("");
                    setError("");
                  }}
                >
                  <Wallet size={16} /> Add Money
                </button>
              </article>
            );
          })}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={save}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">A GOAL TO GROW TOWARD</span>
                <h2>{editing ? "Update goal" : "Create a savings goal"}</h2>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <label>
              Goal name
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. New laptop"
                required
              />
            </label>

            <div className="form-grid">
              <label>
                Target amount (₹)
                <input
                  type="number"
                  min="1"
                  value={form.targetAmount}
                  onChange={e =>
                    setForm({ ...form, targetAmount: e.target.value })
                  }
                  required
                />
              </label>

              <label>
                Already saved (₹)
                <input
                  type="number"
                  min="0"
                  value={form.savedAmount}
                  onChange={e =>
                    setForm({ ...form, savedAmount: e.target.value })
                  }
                />
              </label>
            </div>

            <label>
              Target date (optional)
              <input
                type="date"
                value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setModal(false)}
              >
                Cancel
              </button>

              <button className="btn-primary">Save goal</button>
            </div>
          </form>
        </div>
      )}

      {contributing && (
        <div className="modal-backdrop">
          <form className="modal-card" onSubmit={addMoney}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">GROW YOUR SAVINGS</span>
                <h2>Add money</h2>
                <p>{contributing.name}</p>
              </div>

              <button
                type="button"
                className="icon-button"
                onClick={() => setContributing(null)}
              >
                <X size={19} />
              </button>
            </div>

            <p>
              Saved: <strong>{money(contributing.savedAmount)}</strong>
              {" "}of {money(contributing.targetAmount)}
            </p>

            <label>
              Amount to add (₹)
              <input
                type="number"
                min="1"
                max={
                  Number(contributing.targetAmount) -
                  Number(contributing.savedAmount)
                }
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="Enter amount"
                required
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-quiet"
                onClick={() => setContributing(null)}
              >
                Cancel
              </button>

              <button className="btn-primary">Add to savings</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
