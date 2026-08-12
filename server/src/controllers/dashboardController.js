const prisma = require("../lib/prisma");

// Move a subscription's next payment date into the future
const updateNextPaymentDate = (date, billingCycle) => {
  const nextDate = new Date(date);
  const today = new Date();

  while (nextDate <= today) {
    if (billingCycle === "weekly") {
      nextDate.setDate(nextDate.getDate() + 7);
    } else if (billingCycle === "monthly") {
      nextDate.setMonth(nextDate.getMonth() + 1);
    } else if (billingCycle === "yearly") {
      nextDate.setFullYear(nextDate.getFullYear() + 1);
    } else {
      break;
    }
  }

  return nextDate;
};

const getDashboard = async (req, res) => {
  try {
    const userId = req.user.userId;

    const expenses = await prisma.expense.findMany({
      where: {
        userId,
      },
      orderBy: {
        date: "desc",
      },
    });

    let subscriptions = await prisma.subscription.findMany({
      where: {
        userId,
        status: "active",
      },
      orderBy: {
        nextPaymentDate: "asc",
      },
    });

    // Automatically update overdue subscriptions
    subscriptions = await Promise.all(
      subscriptions.map(async (subscription) => {
        if (subscription.nextPaymentDate <= new Date()) {
          const updatedDate = updateNextPaymentDate(
            subscription.nextPaymentDate,
            subscription.billingCycle,
          );

          return prisma.subscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              nextPaymentDate: updatedDate,
            },
          });
        }

        return subscription;
      }),
    );

    // Keep subscriptions sorted by next payment date
    subscriptions.sort(
      (a, b) => new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate),
    );

    // -------------------------
    // Total spending
    // -------------------------

    const totalSpent = expenses.reduce(
      (total, expense) => total + expense.amount,
      0,
    );

    // -------------------------
    // Spending by category
    // -------------------------

    const categoryTotals = {};

    expenses.forEach((expense) => {
      if (!categoryTotals[expense.category]) {
        categoryTotals[expense.category] = 0;
      }

      categoryTotals[expense.category] += expense.amount;
    });

    // -------------------------
    // Monthly spending
    // -------------------------

    const monthlyTotals = {};

    expenses.forEach((expense) => {
      const date = new Date(expense.date);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");

      const key = `${year}-${month}`;

      if (!monthlyTotals[key]) {
        monthlyTotals[key] = 0;
      }

      monthlyTotals[key] += expense.amount;
    });

    const monthlySpending = Object.entries(monthlyTotals).map(
      ([month, amount]) => ({
        month,
        amount: Number(amount.toFixed(2)),
      }),
    );

    // -------------------------
    // Monthly subscription cost
    // -------------------------

    const monthlySubscriptionCost = subscriptions.reduce(
      (total, subscription) => {
        let monthlyAmount = subscription.amount;

        const cycle = subscription.billingCycle.toLowerCase();

        if (cycle === "yearly") {
          monthlyAmount = subscription.amount / 12;
        }

        if (cycle === "weekly") {
          monthlyAmount = subscription.amount * 4.33;
        }

        return total + monthlyAmount;
      },
      0,
    );

    // -------------------------
    // Response
    // -------------------------

    res.status(200).json({
      summary: {
        totalSpent: Number(totalSpent.toFixed(2)),
        expenseCount: expenses.length,
        activeSubscriptions: subscriptions.length,
        monthlySubscriptionCost: Number(monthlySubscriptionCost.toFixed(2)),
      },

      spendingByCategory: categoryTotals,

      monthlySpending,

      recentExpenses: expenses.slice(0, 5),

      upcomingSubscriptions: subscriptions.slice(0, 5),
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  getDashboard,
};
