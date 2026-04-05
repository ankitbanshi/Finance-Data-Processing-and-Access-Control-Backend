const request = require("supertest");
const app = require("../src/app");
const { resetDatabase, tokenFor, addTransaction } = require("./helpers");

describe("Transactions", () => {
  let ids;

  beforeEach(async () => {
    ids = await resetDatabase();
    addTransaction(ids.admin, 5000, "income", "Salary", "2026-03-01", "Salary credit");
    addTransaction(ids.viewer, 200, "expense", "Food", "2026-03-02", "Dinner");
  });

  test("admin can create transaction", async () => {
    const adminToken = await tokenFor("admin@finflow.com", "Admin@123");

    const response = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        user_id: ids.viewer,
        amount: 300,
        type: "expense",
        category: "Transport",
        date: "2026-03-03",
        notes: "Cab fare",
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.category).toBe("Transport");
  });

  test("viewer sees only own transactions", async () => {
    const viewerToken = await tokenFor("viewer@finflow.com", "Viewer@123");

    const response = await request(app)
      .get("/api/transactions")
      .set("Authorization", `Bearer ${viewerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.length).toBe(1);
    expect(response.body.data[0].user_id).toBe(ids.viewer);
  });
});
