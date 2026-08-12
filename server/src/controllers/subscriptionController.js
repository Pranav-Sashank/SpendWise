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
      // Unknown billing cycle
      break;
    }
  }

  return nextDate;
};

// Create subscription
const createSubscription = async (req, res) => {
  try {
    const { name, amount, billingCycle, nextPaymentDate, category } = req.body;

    if (!name || !amount || !billingCycle || !nextPaymentDate || !category) {
      return res.status(400).json({
        message:
          "Name, amount, billing cycle, next payment date and category are required",
      });
    }

    const subscription = await prisma.subscription.create({
      data: {
        name,
        amount: Number(amount),
        billingCycle,
        nextPaymentDate: new Date(nextPaymentDate),
        category,
        userId: req.user.userId,
      },
    });

    res.status(201).json({
      message: "Subscription created successfully",
      subscription,
    });
  } catch (error) {
    console.error("Create subscription error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get all subscriptions
const getSubscriptions = async (req, res) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: {
        nextPaymentDate: "asc",
      },
    });

    // Automatically move overdue active subscriptions forward
    const updatedSubscriptions = await Promise.all(
      subscriptions.map(async (subscription) => {
        if (
          subscription.status !== "active" ||
          subscription.nextPaymentDate > new Date()
        ) {
          return subscription;
        }

        const updatedDate = updateNextPaymentDate(
          subscription.nextPaymentDate,
          subscription.billingCycle,
        );

        if (updatedDate.getTime() !== subscription.nextPaymentDate.getTime()) {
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

    // Keep the returned list sorted by next payment date
    updatedSubscriptions.sort(
      (a, b) => new Date(a.nextPaymentDate) - new Date(b.nextPaymentDate),
    );

    res.status(200).json({
      subscriptions: updatedSubscriptions,
    });
  } catch (error) {
    console.error("Get subscriptions error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get one subscription
const getSubscription = async (req, res) => {
  try {
    const subscriptionId = Number(req.params.id);

    const subscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: req.user.userId,
      },
    });

    if (!subscription) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    // Automatically update overdue active subscription
    if (
      subscription.status === "active" &&
      subscription.nextPaymentDate <= new Date()
    ) {
      const updatedDate = updateNextPaymentDate(
        subscription.nextPaymentDate,
        subscription.billingCycle,
      );

      const updatedSubscription = await prisma.subscription.update({
        where: {
          id: subscription.id,
        },
        data: {
          nextPaymentDate: updatedDate,
        },
      });

      return res.status(200).json({
        subscription: updatedSubscription,
      });
    }

    res.status(200).json({
      subscription,
    });
  } catch (error) {
    console.error("Get subscription error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Update subscription
const updateSubscription = async (req, res) => {
  try {
    const subscriptionId = Number(req.params.id);

    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: req.user.userId,
      },
    });

    if (!existingSubscription) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    const { name, amount, billingCycle, nextPaymentDate, category, status } =
      req.body;

    const subscription = await prisma.subscription.update({
      where: {
        id: subscriptionId,
      },
      data: {
        name,
        amount: amount !== undefined ? Number(amount) : undefined,
        billingCycle,
        nextPaymentDate: nextPaymentDate
          ? new Date(nextPaymentDate)
          : undefined,
        category,
        status,
      },
    });

    res.status(200).json({
      message: "Subscription updated successfully",
      subscription,
    });
  } catch (error) {
    console.error("Update subscription error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Delete subscription
const deleteSubscription = async (req, res) => {
  try {
    const subscriptionId = Number(req.params.id);

    const existingSubscription = await prisma.subscription.findFirst({
      where: {
        id: subscriptionId,
        userId: req.user.userId,
      },
    });

    if (!existingSubscription) {
      return res.status(404).json({
        message: "Subscription not found",
      });
    }

    await prisma.subscription.delete({
      where: {
        id: subscriptionId,
      },
    });

    res.status(200).json({
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    console.error("Delete subscription error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  createSubscription,
  getSubscriptions,
  getSubscription,
  updateSubscription,
  deleteSubscription,
};
