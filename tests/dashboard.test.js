const request = require("supertest");
const app = require("../src/app");
const { resetDatabase, tokenFor, addTransaction } = require("./helpers");

describe("Dashboard", () => {
  let ids;

  beforeEach(async () => {
    ids = await resetDatabase();

    addTransaction(ids.admin, 8000, "income", "Salary", "2026-03-01", "Salary");
    addTransaction(ids.admin, 1500, "expense", "Rent", "2026-03-05", "Rent");
    addTransaction(ids.admin, 400, "expense", "Food", "2026-03-08", "Groceries");
    addTransaction(ids.viewer, 1000, "income", "Freelance", "2026-03-03", "Client");
    addTransaction(ids.viewer, 300, "expense", "Food", "2026-03-09", "Meals");
  });

  test("admin summary includes all records", async () => {
    const adminToken = await tokenFor("admin@finflow.com", "Admin@123");

    const response = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.total_income).toBe(9000);
    expect(response.body.data.total_expenses).toBe(2200);
    expect(response.body.data.net_balance).toBe(6800);
  });

  test("viewer summary is user-scoped", async () => {
    const viewerToken = await tokenFor("viewer@finflow.com", "Viewer@123");

    const response = await request(app)
      .get("/api/dashboard/summary")
      .set("Authorization", `Bearer ${viewerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.total_income).toBe(1000);
    expect(response.body.data.total_expenses).toBe(300);
  });
});
