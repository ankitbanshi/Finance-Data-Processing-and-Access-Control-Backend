require("dotenv").config();

const { initDatabase } = require("../src/config/db");

try {
  initDatabase();
  console.log("Migration completed successfully.");
} catch (error) {
  console.error("Migration failed:", error.message);
  process.exit(1);
}
