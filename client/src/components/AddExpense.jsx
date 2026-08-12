import { useState } from "react";
import { createExpense } from "../services/api";

function AddExpense({ onClose, onExpenseAdded }) {
  const [form, setForm] = useState({
    amount: "",
    description: "",
    category: "",
    date: new Date().toISOString().split("T")[0],
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!form.amount || !form.description || !form.category || !form.date) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      await createExpense(token, {
        amount: Number(form.amount),
        description: form.description,
        category: form.category,
        date: form.date,
      });

      onExpenseAdded();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to create expense.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="expense-modal">
        <div className="modal-header">
          <div>
            <p className="eyebrow">New transaction</p>
            <h2>Add expense</h2>
          </div>

          <button className="close-button" onClick={onClose} type="button">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Amount</label>

            <div className="amount-input">
              <span>₹</span>

              <input
                type="number"
                name="amount"
                placeholder="0"
                value={form.amount}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>

            <input
              type="text"
              name="description"
              placeholder="e.g. Dinner"
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Category</label>

            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              <option value="">Select a category</option>
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Shopping">Shopping</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Bills">Bills</option>
              <option value="Health">Health</option>
              <option value="Education">Education</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Date</label>

            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
            />
          </div>

          {error && <p className="form-error">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" className="save-button" disabled={saving}>
              {saving ? "Saving..." : "Save expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddExpense;
