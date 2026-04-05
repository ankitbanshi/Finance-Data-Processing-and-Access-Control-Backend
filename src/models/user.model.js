const { db } = require("../config/db");

const USER_SELECT = "id, name, email, role, status, created_at, updated_at";

function findUserByEmail(email) {
  return db.prepare("SELECT * FROM users WHERE email = ?").get(email);
}

function findUserById(id) {
  return db.prepare(`SELECT ${USER_SELECT} FROM users WHERE id = ?`).get(id);
}

function findUserWithPasswordById(id) {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id);
}

function createUser({ name, email, password, role, status }) {
  const stmt = db.prepare(
    `INSERT INTO users (name, email, password, role, status)
     VALUES (?, ?, ?, ?, ?)`,
  );
  const result = stmt.run(name, email, password, role, status);
  return findUserById(result.lastInsertRowid);
}

function listUsers({ role, status, limit, offset }) {
  const conditions = [];
  const params = [];

  if (role) {
    conditions.push("role = ?");
    params.push(role);
  }
  if (status) {
    conditions.push("status = ?");
    params.push(status);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const rows = db
    .prepare(`SELECT ${USER_SELECT} FROM users ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  const totalRow = db.prepare(`SELECT COUNT(*) AS total FROM users ${whereClause}`).get(...params);

  return {
    rows,
    total: totalRow.total,
  };
}

function updateUser(id, updates) {
  const fields = [];
  const params = [];

  if (updates.name !== undefined) {
    fields.push("name = ?");
    params.push(updates.name);
  }
  if (updates.role !== undefined) {
    fields.push("role = ?");
    params.push(updates.role);
  }
  if (updates.status !== undefined) {
    fields.push("status = ?");
    params.push(updates.status);
  }

  if (fields.length === 0) {
    return findUserById(id);
  }

  fields.push("updated_at = datetime('now')");

  db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...params, id);
  return findUserById(id);
}

function deleteUser(id) {
  return db.prepare("DELETE FROM users WHERE id = ?").run(id);
}

module.exports = {
  findUserByEmail,
  findUserById,
  findUserWithPasswordById,
  createUser,
  listUsers,
  updateUser,
  deleteUser,
};
