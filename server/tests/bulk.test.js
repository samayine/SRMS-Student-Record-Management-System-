import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { pool, query } = await import("../src/db/pool.js");

const BULK_EMAILS = [
  "bulk.one@srms-academy.edu",
  "bulk.two@srms-academy.edu",
  "bulk.atomic@srms-academy.edu",
];

async function loginAs(identifier, role) {
  const res = await request(app).post("/api/v1/auth/login").send({
    identifier,
    password: "Password123!",
    role,
  });
  assert.equal(res.status, 200);
  return res.body.token;
}

describe("Bulk Student Import API", () => {
  let adminToken;
  let teacherToken;

  before(async () => {
    await query("DELETE FROM users WHERE email = ANY($1::text[])", [BULK_EMAILS]);
    adminToken = await loginAs("admin@srms-academy.edu", "admin");
    teacherToken = await loginAs("teacher@srms-academy.edu", "teacher");
  });

  after(async () => {
    await query("DELETE FROM users WHERE email = ANY($1::text[])", [BULK_EMAILS]);
    await pool.end();
  });

  it("enforces admin RBAC and schema validation on POST /api/v1/admin/students/bulk", async () => {
    const unauth = await request(app)
      .post("/api/v1/admin/students/bulk")
      .send({ students: [] });
    assert.equal(unauth.status, 401);

    const teacherAttempt = await request(app)
      .post("/api/v1/admin/students/bulk")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({ students: [] });
    assert.equal(teacherAttempt.status, 403);

    const emptyPayload = await request(app)
      .post("/api/v1/admin/students/bulk")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ students: [] });
    assert.equal(emptyPayload.status, 400);
  });

  it("rejects duplicate or invalid rows atomically without partial inserts", async () => {
    const dupBatch = await request(app)
      .post("/api/v1/admin/students/bulk")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        students: [
          {
            firstName: "Atomic",
            middleName: "Test",
            lastName: "One",
            dob: "2012-03-10",
            email: "bulk.atomic@srms-academy.edu",
            studentClass: "Grade 6A",
          },
          {
            firstName: "Atomic",
            middleName: "Test",
            lastName: "Two",
            dob: "2012-04-10",
            email: "BULK.ATOMIC@srms-academy.edu",
            studentClass: "Grade 6A",
          },
        ],
      });

    assert.equal(dupBatch.status, 400);
    assert.equal(dupBatch.body.error.code, "BULK_VALIDATION_FAILED");
    assert.equal(dupBatch.body.error.details[0].row, 2);

    const { rows } = await query("SELECT id FROM users WHERE email = $1", [
      "bulk.atomic@srms-academy.edu",
    ]);
    assert.equal(rows.length, 0);

    const existingConflict = await request(app)
      .post("/api/v1/admin/students/bulk")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        students: [
          {
            firstName: "Atomic",
            lastName: "Conflict",
            dob: "2012-03-10",
            email: "abebe.kebede@srms-academy.edu",
            studentClass: "Grade 6A",
          },
        ],
      });
    assert.equal(existingConflict.status, 409);
    assert.equal(existingConflict.body.error.code, "BULK_CONFLICT");
  });

  it("imports valid student rows and enables login with default password", async () => {
    const res = await request(app)
      .post("/api/v1/admin/students/bulk")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        students: [
          {
            firstName: "Bulk",
            middleName: "Alpha",
            lastName: "Student",
            dob: "2012-05-14",
            email: "bulk.one@srms-academy.edu",
            studentClass: "Grade 6A",
            studentCode: "ST/9101/6",
          },
          {
            firstName: "Bulk",
            middleName: "Beta",
            lastName: "Student",
            dob: "2012-09-21",
            email: "bulk.two@srms-academy.edu",
            studentClass: "Grade 6A",
          },
        ],
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.importedCount, 2);
    assert.equal(res.body.students.length, 2);
    assert.equal(res.body.students[0].Student_Id, "ST/9101/6");
    assert.match(res.body.students[1].Student_Id, /^ST\/\d{4}\/6$/);
    assert.equal(res.body.students[0].studentClass, "Grade 6A");

    const studentLoginToken = await loginAs("ST/9101/6", "student");
    assert.ok(studentLoginToken);
  });
});
