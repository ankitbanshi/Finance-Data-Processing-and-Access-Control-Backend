const { db } = require("../config/db");

function buildFilters(filters, includeDeleted = false) {
  const where = [];
  const params = [];

  if (!includeDeleted) {
    where.push("t.is_deleted = 0");
  }
  if (filters.userId) {
    where.push("t.user_id = ?");
    params.push(filters.userId);
  }
  if (filters.type) {
    where.push("t.type = ?");
    params.push(filters.type);
  }
  if (filters.category) {
    where.push("LOWER(t.category) = LOWER(?)");
    params.push(filters.category);
  }
  if (filters.from) {
    where.push("t.date >= ?");
    params.push(filters.from);
  }
  if (filters.to) {
    where.push("t.date <= ?");
    params.push(filters.to);
  }
  if (filters.search) {
    where.push("LOWER(COALESCE(t.notes, '')) LIKE LOWER(?)");
    params.push(`%${filters.search}%`);
  }

  return {
    whereClause: where.length ? `WHERE ${where.join(" AND ")}` : "",
    params,
  };
}

function createTransaction({ user_id, amount, type, category, date, notes }) {
  const result = db
    .prepare(
      `INSERT INTO transactions (user_id, amount, type, category, date, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(user_id, amount, type, category, date, notes || null);

  return getTransactionById(result.lastInsertRowid, true);
}

function getTransactionById(id, includeDeleted = false) {
  const deletedCondition = includeDeleted ? "" : "AND t.is_deleted = 0";
  return db
    .prepare(
      `SELECT t.*, u.name AS user_name, u.email AS user_email
       FROM transactions t
       JOIN users u ON u.id = t.user_id
       WHERE t.id = ? ${deletedCondition}`,
    )
    .get(id);
}

function listTransactions(filters, pageConfig) {
  const safeSortFields = ["date", "amount", "category", "created_at"];
  const sort = safeSortFields.includes(filters.sort) ? filters.sort : "date";
  const order = filters.order === "asc" ? "ASC" : "DESC";

  const { whereClause, params } = buildFilters(filters);

  const rows = db
    .prepare(
      `SELECT t.*, u.name AS user_name, u.email AS user_email
       FROM transactions t
       JOIN users u ON u.id = t.user_id
       ${whereClause}
       ORDER BY t.${sort} ${order}
       LIMIT ? OFFSET ?`,
    )
    .all(...params, pageConfig.limit, pageConfig.offset);

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) AS total
       FROM transactions t
       ${whereClause}`,
    )
    .get(...params);

  return {
    rows,
    total: totalRow.total,
  };
}

function updateTransaction(id, updates) {
  const fields = [];
  const params = [];

  if (updates.amount !== undefined) {
    fields.push("amount = ?");
    params.push(updates.amount);
  }
  if (updates.type !== undefined) {
    fields.push("type = ?");
    params.push(updates.type);
  }
  if (updates.category !== undefined) {
    fields.push("category = ?");
    params.push(updates.category);
  }
  if (updates.date !== undefined) {
    fields.push("date = ?");
    params.push(updates.date);
  }
  if (updates.notes !== undefined) {
    fields.push("notes = ?");
    params.push(updates.notes);
  }

  if (fields.length === 0) {
    return getTransactionById(id);
  }

  fields.push("updated_at = datetime('now')");

  db.prepare(`UPDATE transactions SET ${fields.join(", ")} WHERE id = ? AND is_deleted = 0`).run(...params, id);
  return getTransactionById(id);
}

function softDeleteTransaction(id) {
  return db
    .prepare("UPDATE transactions SET is_deleted = 1, updated_at = datetime('now') WHERE id = ? AND is_deleted = 0")
    .run(id);
}

function getSummary(userId) {
  const condition = userId ? "AND user_id = ?" : "";
  const params = userId ? [userId] : [];
  return db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
        COUNT(*) AS transaction_count
      FROM transactions
      WHERE is_deleted = 0 ${condition}`,
    )
    .get(...params);
}

function getCategoryTotals(userId) {
  const condition = userId ? "AND user_id = ?" : "";
  const params = userId ? [userId] : [];

  return db
    .prepare(
      `SELECT category, SUM(amount) AS total
       FROM transactions
       WHERE is_deleted = 0 AND type = 'expense' ${condition}
       GROUP BY category
       ORDER BY total DESC`,
    )
    .all(...params);
}

function getRecentTransactions(userId, limit = 10) {
  const condition = userId ? "AND t.user_id = ?" : "";
  const params = userId ? [userId] : [];

  return db
    .prepare(
      `SELECT t.*, u.name AS user_name
       FROM transactions t
       JOIN users u ON u.id = t.user_id
       WHERE t.is_deleted = 0 ${condition}
       ORDER BY t.date DESC, t.created_at DESC
       LIMIT ?`,
    )
    .all(...params, limit);
}

function getMonthlyTrend(userId, months = 6) {
  const condition = userId ? "AND user_id = ?" : "";
  const params = userId ? [userId] : [];
  params.push(months);

  return db
    .prepare(
      `SELECT
        strftime('%Y-%m', date) AS month,
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
       FROM transactions
       WHERE is_deleted = 0 ${condition}
       GROUP BY strftime('%Y-%m', date)
       ORDER BY month DESC
       LIMIT ?`,
    )
    .all(...params)
    .reverse();
}

module.exports = {
  createTransaction,
  getTransactionById,
  listTransactions,
  updateTransaction,
  softDeleteTransaction,
  getSummary,
  getCategoryTotals,
  getRecentTransactions,
  getMonthlyTrend,
};
