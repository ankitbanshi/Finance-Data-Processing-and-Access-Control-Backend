require("dotenv").config();

const bcrypt = require("bcryptjs");
const { db, initDatabase } = require("../src/config/db");
const { ROLES, USER_STATUS } = require("../src/config/constants");

async function seed() {
  initDatabase();

  db.exec("DELETE FROM transactions;");
  db.exec("DELETE FROM users;");

  const users = [
    { name: "Admin User", email: "admin@finflow.com", password: "Admin@123", role: ROLES.ADMIN },
    { name: "Analyst User", email: "analyst@finflow.com", password: "Analyst@123", role: ROLES.ANALYST },
    { name: "Viewer User", email: "viewer@finflow.com", password: "Viewer@123", role: ROLES.VIEWER },
  ];

  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
  );

  const inserted = {};
  for (const user of users) {
    const hash = await bcrypt.hash(user.password, 10);
    const result = insertUser.run(user.name, user.email, hash, user.role, USER_STATUS.ACTIVE);
    inserted[user.role] = result.lastInsertRowid;
  }

  const insertTxn = db.prepare(
    "INSERT INTO transactions (user_id, amount, type, category, date, notes) VALUES (?, ?, ?, ?, ?, ?)",
  );

  const sampleTransactions = [
    [inserted.admin, 6000, "income", "Salary", "2026-03-01", "March salary"],
    [inserted.admin, 1500, "expense", "Rent", "2026-03-03", "Apartment rent"],
    [inserted.admin, 300, "expense", "Food", "2026-03-04", "Groceries"],
    [inserted.analyst, 5200, "income", "Salary", "2026-02-01", "February salary"],
    [inserted.analyst, 400, "expense", "Transport", "2026-02-05", "Monthly pass"],
    [inserted.viewer, 2000, "income", "Freelance", "2026-03-11", "Client payment"],
    [inserted.viewer, 250, "expense", "Food", "2026-03-12", "Dinner"],
    [inserted.viewer, 120, "expense", "Utilities", "2026-03-14", "Internet bill"],
  ];

  for (const txn of sampleTransactions) {
    insertTxn.run(...txn);
  }

  console.log("Seed completed successfully.");
  console.log("Demo credentials:");
  console.log("admin@finflow.com / Admin@123");
  console.log("analyst@finflow.com / Analyst@123");
  console.log("viewer@finflow.com / Viewer@123");
}

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
