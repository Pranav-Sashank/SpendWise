import { useEffect, useState } from "react";
import {
  getSubscriptions,
  createSubscription,
  updateSubscription,
  deleteSubscription,
} from "../services/api";
import "./Subscriptions.css";

function Subscriptions() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    amount: "",
    billingCycle: "monthly",
    nextPaymentDate: "",
    category: "",
    status: "active",
  });

  const loadSubscriptions = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const data = await getSubscriptions(token);

      setSubscriptions(data.subscriptions || data);
    } catch (err) {
      console.error(err);
      setError("Unable to load subscriptions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const resetForm = () => {
    setForm({
      name: "",
      amount: "",
      billingCycle: "monthly",
      nextPaymentDate: "",
      category: "",
      status: "active",
    });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    resetForm();
    setEditingSubscription(null);
    setShowForm(true);
  };

  const openEditForm = (subscription) => {
    setForm({
      name: subscription.name,
      amount: subscription.amount,
      billingCycle: subscription.billingCycle,
      nextPaymentDate: subscription.nextPaymentDate.split("T")[0],
      category: subscription.category,
      status: subscription.status,
    });

    setEditingSubscription(subscription);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingSubscription(null);
    resetForm();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const token = localStorage.getItem("token");

      const subscriptionData = {
        name: form.name,
        amount: Number(form.amount),
        billingCycle: form.billingCycle,
        nextPaymentDate: form.nextPaymentDate,
        category: form.category,
        status: form.status,
      };

      if (editingSubscription) {
        await updateSubscription(
          token,
          editingSubscription.id,
          subscriptionData,
        );
      } else {
        await createSubscription(token, subscriptionData);
      }

      await loadSubscriptions();
      closeForm();
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to save subscription.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this subscription?",
    );

    if (!confirmed) {
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await deleteSubscription(token, id);

      setSubscriptions((previous) =>
        previous.filter((subscription) => subscription.id !== id),
      );
    } catch (err) {
      console.error(err);
      setError(err.message || "Unable to delete subscription.");
    }
  };

  if (loading) {
    return <div className="page-message">Loading subscriptions...</div>;
  }

  const activeSubscriptions = subscriptions.filter(
    (subscription) => subscription.status === "active",
  );

  const monthlyCost = activeSubscriptions.reduce((total, subscription) => {
    const amount = Number(subscription.amount);

    if (subscription.billingCycle === "yearly") {
      return total + amount / 12;
    }

    if (subscription.billingCycle === "weekly") {
      return total + amount * 4.33;
    }

    return total + amount;
  }, 0);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Recurring payments</p>

          <h1>Subscriptions</h1>

          <p className="subtitle">Keep track of your recurring expenses.</p>
        </div>

        <button className="add-button" onClick={openAddForm}>
          + Add subscription
        </button>
      </div>

      {error && <div className="expense-error">{error}</div>}

      <div className="expense-summary">
        <div>
          <span>Active subscriptions</span>

          <strong>{activeSubscriptions.length}</strong>
        </div>

        <div>
          <span>Monthly cost</span>

          <strong>₹{Math.round(monthlyCost).toLocaleString("en-IN")}</strong>
        </div>
      </div>

      {subscriptions.length === 0 ? (
        <div className="empty-expenses">
          <h3>No subscriptions yet</h3>

          <p>Add your recurring payments to keep track of them in one place.</p>

          <button className="add-button" onClick={openAddForm}>
            + Add subscription
          </button>
        </div>
      ) : (
        <div className="subscription-list">
          {subscriptions.map((subscription) => (
            <div className="subscription-card" key={subscription.id}>
              <div className="subscription-main">
                <div className="subscription-icon">
                  {subscription.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h3>{subscription.name}</h3>

                  <p>{subscription.category}</p>
                </div>
              </div>

              <div className="subscription-details">
                <div>
                  <span>Amount</span>

                  <strong>
                    ₹{Number(subscription.amount).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Billing</span>

                  <strong>{subscription.billingCycle}</strong>
                </div>

                <div>
                  <span>Next payment</span>

                  <strong>
                    {new Date(subscription.nextPaymentDate).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </strong>
                </div>
              </div>

              <div className="subscription-end">
                <span className={`status-badge ${subscription.status}`}>
                  {subscription.status}
                </span>

                <div className="expense-actions">
                  <button
                    className="edit-button"
                    onClick={() => openEditForm(subscription)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => handleDelete(subscription.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="expense-modal">
            <div className="modal-header">
              <div>
                <p className="eyebrow">
                  {editingSubscription
                    ? "Update subscription"
                    : "New recurring payment"}
                </p>

                <h2>
                  {editingSubscription
                    ? "Edit subscription"
                    : "Add subscription"}
                </h2>
              </div>

              <button
                className="close-button"
                type="button"
                onClick={closeForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Netflix"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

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
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Billing cycle</label>

                <select
                  name="billingCycle"
                  value={form.billingCycle}
                  onChange={handleChange}
                >
                  <option value="monthly">Monthly</option>

                  <option value="yearly">Yearly</option>

                  <option value="weekly">Weekly</option>
                </select>
              </div>

              <div className="form-group">
                <label>Next payment date</label>

                <input
                  type="date"
                  name="nextPaymentDate"
                  value={form.nextPaymentDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a category</option>

                  <option value="Entertainment">Entertainment</option>

                  <option value="Software">Software</option>

                  <option value="Education">Education</option>

                  <option value="Health">Health</option>

                  <option value="Shopping">Shopping</option>

                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Status</label>

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="active">Active</option>

                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className="save-button" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingSubscription
                      ? "Save changes"
                      : "Add subscription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Subscriptions;
