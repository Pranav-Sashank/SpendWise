import { useEffect, useState } from "react";
import "./App.css";

import { getDashboard } from "./services/api";

import SpendingChart from "./components/SpendingChart";
import CategoryBreakdown from "./components/CategoryBreakdown";
import AddExpense from "./components/AddExpense";

import Expenses from "./pages/Expenses";
import Subscriptions from "./pages/Subscriptions";
import Login from "./pages/login";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [showAddExpense, setShowAddExpense] = useState(false);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      if (!token) {
        setIsLoggedIn(false);
        setDashboard(null);
        return;
      }

      const data = await getDashboard(token);

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard error:", err);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setDashboard(null);
      setUser(null);
      setIsLoggedIn(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [isLoggedIn]);

  const handleLogin = () => {
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        setUser(null);
      }
    }

    setDashboard(null);
    setCurrentPage("dashboard");
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setDashboard(null);
    setUser(null);
    setCurrentPage("dashboard");
    setIsLoggedIn(false);
  };

  const userName = user?.name || "User";
  const userEmail = user?.email || "";
  const avatarLetter = userName.charAt(0).toUpperCase();

  /*
   * LOGIN
   */

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  /*
   * LOADING
   */

  if (loading || !dashboard) {
    return <div className="loading">Loading your dashboard...</div>;
  }

  /*
   * SUBSCRIPTIONS PAGE
   */

  if (currentPage === "subscriptions") {
    return (
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <span>SpendWise</span>
          </div>

          <nav className="nav">
            <button
              className="nav-item"
              onClick={() => setCurrentPage("dashboard")}
            >
              Dashboard
            </button>

            <button
              className="nav-item"
              onClick={() => setCurrentPage("expenses")}
            >
              Expenses
            </button>

            <button
              className="nav-item active"
              onClick={() => setCurrentPage("subscriptions")}
            >
              Subscriptions
            </button>
          </nav>

          <div className="sidebar-bottom">
            <div className="user-profile">
              <div className="avatar">{avatarLetter}</div>

              <div>
                <p className="user-name">{userName}</p>

                <p className="user-email">{userEmail}</p>
              </div>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </aside>

        <main className="main-content">
          <Subscriptions />
        </main>
      </div>
    );
  }

  /*
   * EXPENSES PAGE
   */

  if (currentPage === "expenses") {
    return (
      <div className="app">
        <aside className="sidebar">
          <div className="brand">
            <span>SpendWise</span>
          </div>

          <nav className="nav">
            <button
              className="nav-item"
              onClick={() => setCurrentPage("dashboard")}
            >
              Dashboard
            </button>

            <button
              className="nav-item active"
              onClick={() => setCurrentPage("expenses")}
            >
              Expenses
            </button>

            <button
              className="nav-item"
              onClick={() => setCurrentPage("subscriptions")}
            >
              Subscriptions
            </button>
          </nav>

          <div className="sidebar-bottom">
            <div className="user-profile">
              <div className="avatar">{avatarLetter}</div>

              <div>
                <p className="user-name">{userName}</p>

                <p className="user-email">{userEmail}</p>
              </div>
            </div>

            <button className="logout-button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </aside>

        <main className="main-content">
          <Expenses />
        </main>
      </div>
    );
  }

  /*
   * DASHBOARD
   */

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span>SpendWise</span>
        </div>

        <nav className="nav">
          <button
            className="nav-item active"
            onClick={() => setCurrentPage("dashboard")}
          >
            Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => setCurrentPage("expenses")}
          >
            Expenses
          </button>

          <button
            className="nav-item"
            onClick={() => setCurrentPage("subscriptions")}
          >
            Subscriptions
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="user-profile">
            <div className="avatar">{avatarLetter}</div>

            <div>
              <p className="user-name">{userName}</p>

              <p className="user-email">{userEmail}</p>
            </div>
          </div>

          <button className="logout-button" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="main-content">
        {showAddExpense && (
          <AddExpense
            onClose={() => setShowAddExpense(false)}
            onExpenseAdded={async () => {
              await loadDashboard();
            }}
          />
        )}

        <header className="topbar">
          <div>
            <p className="eyebrow">Overview</p>

            <h1>Good evening, {userName}</h1>

            <p className="subtitle">Here's what's happening with your money.</p>
          </div>

          <button
            className="add-button"
            onClick={() => setShowAddExpense(true)}
          >
            + Add expense
          </button>
        </header>

        {/* SUMMARY */}

        <section className="stats-grid">
          <div className="stat-card">
            <p>Total spent</p>

            <h2>₹{dashboard.summary.totalSpent.toLocaleString("en-IN")}</h2>

            <span>All expenses</span>
          </div>

          <div className="stat-card">
            <p>Monthly subscriptions</p>

            <h2>
              ₹
              {dashboard.summary.monthlySubscriptionCost.toLocaleString(
                "en-IN",
              )}
            </h2>

            <span>
              {dashboard.summary.activeSubscriptions} active subscription
              {dashboard.summary.activeSubscriptions !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="stat-card">
            <p>Transactions</p>

            <h2>{dashboard.summary.expenseCount}</h2>

            <span>Across all categories</span>
          </div>
        </section>

        {/* CHARTS */}

        <section className="content-grid">
          <div className="panel large-panel">
            <div className="panel-header">
              <div>
                <h3>Spending over time</h3>

                <p>Your spending by month</p>
              </div>

              <select defaultValue="2026">
                <option value="2026">2026</option>
              </select>
            </div>

            <SpendingChart data={dashboard.monthlySpending} />
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Spending by category</h3>

                <p>Where your money goes</p>
              </div>
            </div>

            <CategoryBreakdown data={dashboard.spendingByCategory} />
          </div>
        </section>

        {/* RECENT EXPENSES + UPCOMING PAYMENTS */}

        <section className="bottom-grid">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Recent expenses</h3>

                <p>Your latest transactions</p>
              </div>

              <button
                className="text-button"
                onClick={() => setCurrentPage("expenses")}
              >
                View all
              </button>
            </div>

            <div className="expense-list">
              {dashboard.recentExpenses &&
              dashboard.recentExpenses.length > 0 ? (
                dashboard.recentExpenses.map((expense) => (
                  <div className="expense-row" key={expense.id}>
                    <div>
                      <strong>{expense.description}</strong>

                      <span>
                        {expense.category} ·{" "}
                        {new Date(expense.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>

                    <strong>
                      ₹{Number(expense.amount).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))
              ) : (
                <p className="empty-text">No expenses yet.</p>
              )}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <div>
                <h3>Upcoming payments</h3>

                <p>Your next subscriptions</p>
              </div>

              <button
                className="text-button"
                onClick={() => setCurrentPage("subscriptions")}
              >
                View all
              </button>
            </div>

            <div className="payment-list">
              {dashboard.upcomingSubscriptions &&
              dashboard.upcomingSubscriptions.length > 0 ? (
                dashboard.upcomingSubscriptions.map((subscription) => (
                  <div className="payment-row" key={subscription.id}>
                    <div>
                      <strong>{subscription.name}</strong>

                      <span>
                        {subscription.category} ·{" "}
                        {new Date(
                          subscription.nextPaymentDate,
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>

                    <strong>
                      ₹{Number(subscription.amount).toLocaleString("en-IN")}
                    </strong>
                  </div>
                ))
              ) : (
                <p className="empty-text">No upcoming payments.</p>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
