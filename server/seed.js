const prisma = require("./src/lib/prisma");

async function main() {
  // Find our test user
  const user = await prisma.user.findUnique({
    where: {
      email: "test@example.com",
    },
  });

  if (!user) {
    throw new Error(
      "Test user not found. Make sure you registered test@example.com first.",
    );
  }

  // Create demo expenses
  const expenses = [
    {
      amount: 450,
      description: "Dinner",
      category: "Food",
      date: new Date("2026-08-08"),
    },
    {
      amount: 180,
      description: "Auto ride",
      category: "Transport",
      date: new Date("2026-08-06"),
    },
    {
      amount: 1200,
      description: "New clothes",
      category: "Shopping",
      date: new Date("2026-08-03"),
    },
    {
      amount: 300,
      description: "Movie",
      category: "Entertainment",
      date: new Date("2026-07-28"),
    },
    {
      amount: 2500,
      description: "Electricity bill",
      category: "Bills",
      date: new Date("2026-07-20"),
    },
    {
      amount: 650,
      description: "Groceries",
      category: "Food",
      date: new Date("2026-07-15"),
    },
    {
      amount: 220,
      description: "Metro",
      category: "Transport",
      date: new Date("2026-07-10"),
    },
    {
      amount: 1800,
      description: "Online shopping",
      category: "Shopping",
      date: new Date("2026-06-25"),
    },
    {
      amount: 550,
      description: "Restaurant",
      category: "Food",
      date: new Date("2026-06-18"),
    },
    {
      amount: 900,
      description: "Medicine",
      category: "Healthcare",
      date: new Date("2026-06-12"),
    },
    {
      amount: 400,
      description: "Cab",
      category: "Transport",
      date: new Date("2026-05-22"),
    },
    {
      amount: 750,
      description: "Dinner",
      category: "Food",
      date: new Date("2026-05-15"),
    },
  ];

  for (const expense of expenses) {
    await prisma.expense.create({
      data: {
        ...expense,
        userId: user.id,
      },
    });
  }

  console.log("Demo expenses created successfully!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
