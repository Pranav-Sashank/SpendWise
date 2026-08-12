import { useEffect, useState } from "react";
import { getExpenses, updateExpense, deleteExpense } from "../services/api";
import "./Expenses.css";

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingExpense, setEditingExpense] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const data = await getExpenses(token);

      setExpenses(data.expenses || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = localStorage.getItem("token");

      await deleteExpense(token, id);

      setExpenses((previous) =>
        previous.filter((expense) => expense.id !== id),
      );
    } catch (err) {
      console.error(err);

      setError(err.message || "Unable to delete expense.");
    }
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditingExpense((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const token = localStorage.getItem("token");

      const updatedData = {
        amount: Number(editingExpense.amount),
        description: editingExpense.description,
        category: editingExpense.category,
        date: editingExpense.date.split("T")[0],
      };

      const data = await updateExpense(token, editingExpense.id, updatedData);

      const updatedExpense = data.expense || data;

      setExpenses((previous) =>
        previous.map((expense) =>
          expense.id === updatedExpense.id ? updatedExpense : expense,
        ),
      );

      setEditingExpense(null);
    } catch (err) {
      console.error(err);

      setError(err.message || "Unable to update expense.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-message">Loading expenses...</div>;
  }

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount),
    0,
  );

  return (
    <div className="page">
      {/* Header */}

      <div className="page-header">
        <div>
          <p className="eyebrow">Transactions</p>

          <h1>Expenses</h1>

          <p className="subtitle">Keep track of where your money goes.</p>
        </div>
      </div>

      {/* Error */}

      {error && <div className="expense-error">{error}</div>}

      {/* Summary */}

      <div className="expense-summary">
        <div className="expense-summary-item">
          <span>Total expenses</span>

          <strong>{expenses.length}</strong>
        </div>

        <div className="expense-summary-item">
          <span>Total spent</span>

          <strong>₹{total.toLocaleString("en-IN")}</strong>
        </div>
      </div>

      {/* Empty state */}

      {expenses.length === 0 ? (
        <div className="empty-expenses">
          <div className="empty-expenses-icon">₹</div>

          <h3>No expenses yet</h3>

          <p>
            Your expenses will appear here once you add your first transaction.
          </p>
        </div>
      ) : (
        <div className="expense-table">
          {/* Table header */}

          <div className="table-header">
            <span>Description</span>
            <span>Category</span>
            <span>Date</span>
            <span>Amount</span>
            <span>Actions</span>
          </div>

          {/* Expenses */}

          {expenses.map((expense) => (
            <div className="table-row" key={expense.id}>
              <div className="expense-description">
                <strong>{expense.description}</strong>
              </div>

              <span className="category-label">{expense.category}</span>

              <span className="expense-date">
                {new Date(expense.date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>

              <strong className="expense-amount">
                ₹{Number(expense.amount).toLocaleString("en-IN")}
              </strong>

              <div className="expense-actions">
                <button
                  className="edit-button"
                  onClick={() =>
                    setEditingExpense({
                      ...expense,
                    })
                  }
                >
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(expense.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}

      {editingExpense && (
        <div className="modal-overlay">
          <div className="expense-modal">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Edit transaction</p>

                <h2>Edit expense</h2>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={() => setEditingExpense(null)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Amount</label>

                <div className="amount-input">
                  <span>₹</span>

                  <input
                    type="number"
                    name="amount"
                    value={editingExpense.amount}
                    onChange={handleEditChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>

                <input
                  type="text"
                  name="description"
                  value={editingExpense.description}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={editingExpense.category}
                  onChange={handleEditChange}
                  required
                >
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
                  value={
                    editingExpense.date ? editingExpense.date.split("T")[0] : ""
                  }
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setEditingExpense(null)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button" disabled={saving}>
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;
