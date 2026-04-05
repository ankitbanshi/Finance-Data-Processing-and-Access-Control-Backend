const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), "database", "finflow.db");
const MIGRATION_PATH = path.join(process.cwd(), "migrations", "001_initial_schema.sql");

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

function initDatabase() {
  const migrationSql = fs.readFileSync(MIGRATION_PATH, "utf8");
  db.exec(migrationSql);
}

module.exports = {
  db,
  initDatabase,
};
