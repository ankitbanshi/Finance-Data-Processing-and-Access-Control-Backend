const bcrypt = require("bcryptjs");
const { db, initDatabase } = require("../src/config/db");
const { ROLES, USER_STATUS } = require("../src/config/constants");
const { loginUser } = require("../src/services/auth.service");

async function resetDatabase() {
  initDatabase();
  db.exec("DELETE FROM transactions;");
  db.exec("DELETE FROM users;");

  const insertUser = db.prepare(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)",
  );

  const users = [
    { name: "Admin", email: "admin@finflow.com", password: "Admin@123", role: ROLES.ADMIN },
    { name: "Analyst", email: "analyst@finflow.com", password: "Analyst@123", role: ROLES.ANALYST },
    { name: "Viewer", email: "viewer@finflow.com", password: "Viewer@123", role: ROLES.VIEWER },
  ];

  const ids = {};
  for (const user of users) {
    const hash = await bcrypt.hash(user.password, 10);
    const result = insertUser.run(user.name, user.email, hash, user.role, USER_STATUS.ACTIVE);
    ids[user.role] = result.lastInsertRowid;
  }

  return ids;
}

async function tokenFor(email, password) {
  const data = await loginUser({ email, password });
  return data.token;
}

function addTransaction(userId, amount, type, category, date, notes) {
  return db
    .prepare(
      "INSERT INTO transactions (user_id, amount, type, category, date, notes) VALUES (?, ?, ?, ?, ?, ?)",
    )
    .run(userId, amount, type, category, date, notes);
}

module.exports = {
  resetDatabase,
  tokenFor,
  addTransaction,
};
