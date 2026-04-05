const request = require("supertest");
const app = require("../src/app");
const { resetDatabase } = require("./helpers");

describe("Auth endpoints", () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  test("POST /api/auth/login returns token for valid credentials", async () => {
    const response = await request(app).post("/api/auth/login").send({
      email: "admin@finflow.com",
      password: "Admin@123",
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.token).toBeTruthy();
    expect(response.body.data.user.role).toBe("admin");
  });

  test("POST /api/auth/register creates viewer user", async () => {
    const response = await request(app).post("/api/auth/register").send({
      name: "New User",
      email: "new@finflow.com",
      password: "Password@123",
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data.role).toBe("viewer");
  });
});
