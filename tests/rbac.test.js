const request = require("supertest");
const app = require("../src/app");
const { resetDatabase, tokenFor } = require("./helpers");

describe("RBAC", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test("viewer cannot create transaction", async () => {
    const viewerToken = await tokenFor("viewer@finflow.com", "Viewer@123");

    const response = await request(app)
      .post("/api/transactions")
      .set("Authorization", `Bearer ${viewerToken}`)
      .send({
        amount: 100,
        type: "expense",
        category: "Food",
        date: "2026-04-01",
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test("admin can list users", async () => {
    const adminToken = await tokenFor("admin@finflow.com", "Admin@123");

    const response = await request(app)
      .get("/api/users")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});
