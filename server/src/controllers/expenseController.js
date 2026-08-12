const prisma = require("../lib/prisma");

// Create an expense
const createExpense = async (req, res) => {
  try {
    const { amount, description, category, date } = req.body;

    if (!amount || !description || !category || !date) {
      return res.status(400).json({
        message: "Amount, description, category and date are required",
      });
    }

    const expense = await prisma.expense.create({
      data: {
        amount: Number(amount),
        description,
        category,
        date: new Date(date),
        userId: req.user.userId,
      },
    });

    res.status(201).json({
      message: "Expense created successfully",
      expense,
    });
  } catch (error) {
    console.error("Create expense error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get all expenses for logged-in user
const getExpenses = async (req, res) => {
  try {
    const expenses = await prisma.expense.findMany({
      where: {
        userId: req.user.userId,
      },
      orderBy: {
        date: "desc",
      },
    });

    res.status(200).json({
      expenses,
    });
  } catch (error) {
    console.error("Get expenses error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Get one expense
const getExpense = async (req, res) => {
  try {
    const expenseId = Number(req.params.id);

    const expense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        userId: req.user.userId,
      },
    });

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    res.status(200).json({
      expense,
    });
  } catch (error) {
    console.error("Get expense error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Update an expense
const updateExpense = async (req, res) => {
  try {
    const expenseId = Number(req.params.id);
    const { amount, description, category, date } = req.body;

    const existingExpense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        userId: req.user.userId,
      },
    });

    if (!existingExpense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    const expense = await prisma.expense.update({
      where: {
        id: expenseId,
      },
      data: {
        amount: amount !== undefined ? Number(amount) : undefined,
        description,
        category,
        date: date ? new Date(date) : undefined,
      },
    });

    res.status(200).json({
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    console.error("Update expense error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

// Delete an expense
const deleteExpense = async (req, res) => {
  try {
    const expenseId = Number(req.params.id);

    const existingExpense = await prisma.expense.findFirst({
      where: {
        id: expenseId,
        userId: req.user.userId,
      },
    });

    if (!existingExpense) {
      return res.status(404).json({
        message: "Expense not found",
      });
    }

    await prisma.expense.delete({
      where: {
        id: expenseId,
      },
    });

    res.status(200).json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    res.status(500).json({
      message: "Something went wrong",
    });
  }
};

module.exports = {
  createExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
};
