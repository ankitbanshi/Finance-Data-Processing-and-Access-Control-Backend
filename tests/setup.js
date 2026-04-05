const path = require("path");

const testDbPath = path.join(process.cwd(), "database", "test.db");
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret";
process.env.JWT_EXPIRES_IN = "1d";
process.env.DB_PATH = testDbPath;
