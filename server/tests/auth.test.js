import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { pool, query } = await import("../src/db/pool.js");

const TEMP_PARENT_EMAIL = "test.parent.integration@srms-academy.edu";

describe("Health & JWT Auth API", () => {
  before(async () => {
    await query("DELETE FROM users WHERE email = $1", [TEMP_PARENT_EMAIL]);
  });

  after(async () => {
    await query("DELETE FROM users WHERE email = $1", [TEMP_PARENT_EMAIL]);
    await pool.end();
  });

  it("GET /api/v1/health confirms DB connectivity", async () => {
    const res = await request(app).get("/api/v1/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.status, "ok");
    assert.equal(res.body.database, "connected");
  });

  it("POST /api/v1/auth/login authenticates admin with email", async () => {
    const res = await request(app).post("/api/v1/auth/login").send({
      identifier: "admin@srms-academy.edu",
      password: "Password123!",
      role: "admin",
    });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, "admin");
    assert.equal(res.body.user.email, "admin@srms-academy.edu");
  });

  it("POST /api/v1/auth/login authenticates student with student_code", async () => {
    const res = await request(app).post("/api/v1/auth/login").send({
      identifier: "ST/4536/7",
      password: "Password123!",
      role: "student",
    });

    assert.equal(res.status, 200);
    assert.ok(res.body.token);
    assert.equal(res.body.user.role, "student");
    assert.equal(res.body.user.studentProfile.studentCode, "ST/4536/7");
  });

  it("POST /api/v1/auth/login rejects mismatched role or wrong password", async () => {
    const wrongRole = await request(app).post("/api/v1/auth/login").send({
      identifier: "admin@srms-academy.edu",
      password: "Password123!",
      role: "teacher",
    });
    assert.equal(wrongRole.status, 401);

    const wrongPassword = await request(app).post("/api/v1/auth/login").send({
      identifier: "admin@srms-academy.edu",
      password: "WrongPassword!",
    });
    assert.equal(wrongPassword.status, 401);
  });

  it("GET /api/v1/auth/me rejects unauthenticated requests and returns user with valid JWT", async () => {
    const unauth = await request(app).get("/api/v1/auth/me");
    assert.equal(unauth.status, 401);

    const login = await request(app).post("/api/v1/auth/login").send({
      identifier: "teacher@srms-academy.edu",
      password: "Password123!",
    });
    const me = await request(app)
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${login.body.token}`);

    assert.equal(me.status, 200);
    assert.equal(me.body.user.role, "teacher");
    assert.equal(me.body.user.teacherProfile.subject, "Physics");
  });

  it("POST /api/v1/auth/register-parent validates linked student and registers parent", async () => {
    const missingStudent = await request(app)
      .post("/api/v1/auth/register-parent")
      .send({
        fullName: "Test Parent",
        email: TEMP_PARENT_EMAIL,
        password: "Password123!",
        studentFirstName: "Abebe",
        studentId: "ST/9999/9",
      });
    assert.equal(missingStudent.status, 404);

    const created = await request(app)
      .post("/api/v1/auth/register-parent")
      .send({
        fullName: "Test Parent",
        email: TEMP_PARENT_EMAIL,
        password: "Password123!",
        studentFirstName: "Abebe",
        studentId: "ST/4536/7",
      });
    assert.equal(created.status, 201);
    assert.equal(created.body.user.role, "parent");
    assert.equal(created.body.user.linkedStudent.studentCode, "ST/4536/7");

    const duplicate = await request(app)
      .post("/api/v1/auth/register-parent")
      .send({
        fullName: "Test Parent",
        email: TEMP_PARENT_EMAIL,
        password: "Password123!",
        studentFirstName: "Abebe",
        studentId: "ST/4536/7",
      });
    assert.equal(duplicate.status, 409);
  });
});
