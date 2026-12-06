import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { pool, query } = await import("../src/db/pool.js");

const TEMP_STUDENT_EMAIL = "e2e.student.flow@srms-academy.edu";
const TEMP_STUDENT_CODE = "ST/8899/7";

async function loginAs(identifier, role) {
  const res = await request(app).post("/api/v1/auth/login").send({
    identifier,
    password: "Password123!",
    role,
  });
  assert.equal(res.status, 200);
  return res.body.token;
}

describe("RBAC & Cross-Role Domain Flows", () => {
  let adminToken;
  let teacherToken;
  let studentToken;
  let parentToken;

  before(async () => {
    await query("DELETE FROM users WHERE email = $1", [TEMP_STUDENT_EMAIL]);
    adminToken = await loginAs("admin@srms-academy.edu", "admin");
    teacherToken = await loginAs("teacher@srms-academy.edu", "teacher");
    studentToken = await loginAs("ST/4536/7", "student");
    parentToken = await loginAs("parent@srms-academy.edu", "parent");
  });

  after(async () => {
    await query("DELETE FROM users WHERE email = $1", [TEMP_STUDENT_EMAIL]);
    await pool.end();
  });

  it("enforces role-based access control across portals", async () => {
    const studentOnAdmin = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(studentOnAdmin.status, 403);

    const teacherOnAdmin = await request(app)
      .get("/api/v1/admin/students")
      .set("Authorization", `Bearer ${teacherToken}`);
    assert.equal(teacherOnAdmin.status, 403);

    const parentOnTeacher = await request(app)
      .get("/api/v1/teacher/grades")
      .set("Authorization", `Bearer ${parentToken}`);
    assert.equal(parentOnTeacher.status, 403);

    const adminOnStudent = await request(app)
      .get("/api/v1/student/grades")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminOnStudent.status, 403);
  });

  it("propagates Admin student creation -> Teacher grade & note -> Student query", async () => {
    const initialOverview = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(initialOverview.status, 200);
    const baselineStudents = initialOverview.body.studentCount;

    // 1. Admin creates a student in Grade 7B
    const createStudent = await request(app)
      .post("/api/v1/admin/students")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        firstName: "E2E",
        middleName: "Flow",
        lastName: "Tester",
        dob: "2011-05-10",
        email: TEMP_STUDENT_EMAIL,
        studentClass: "Grade 7B",
        studentCode: TEMP_STUDENT_CODE,
      });
    assert.equal(createStudent.status, 201);
    const createdStudentId = createStudent.body.student.id;

    // 2. Admin overview reflects +1 student
    const updatedOverview = await request(app)
      .get("/api/v1/admin/overview")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(updatedOverview.body.studentCount, baselineStudents + 1);

    // 3. Teacher rejects out-of-range grades (>20 for test1)
    const invalidGrade = await request(app)
      .put("/api/v1/teacher/grades")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        semester: 1,
        entries: [
          {
            studentId: createdStudentId,
            test1: 25,
            assignment: 8,
            test2: 15,
            final: 40,
          },
        ],
      });
    assert.equal(invalidGrade.status, 400);

    // 4. Teacher saves valid Physics grade for new student
    const validGrade = await request(app)
      .put("/api/v1/teacher/grades")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        semester: 1,
        entries: [
          {
            studentId: createdStudentId,
            test1: 18,
            assignment: 9,
            test2: 19,
            final: 47,
          },
        ],
      });
    assert.equal(validGrade.status, 200);

    // 5. Teacher records performance feedback note
    const noteRes = await request(app)
      .post("/api/v1/teacher/performance")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        studentCode: TEMP_STUDENT_CODE,
        note: "Excellent lab work and steady physics scores.",
      });
    assert.equal(noteRes.status, 201);

    // 6. Newly created student logs in and sees the posted grade, rank, and note
    const newStudentToken = await loginAs(TEMP_STUDENT_CODE, "student");
    const gradesRes = await request(app)
      .get("/api/v1/student/grades?semester=1")
      .set("Authorization", `Bearer ${newStudentToken}`);
    assert.equal(gradesRes.status, 200);
    assert.equal(gradesRes.body.grades.length, 1);
    assert.equal(gradesRes.body.grades[0].subject, "Physics");
    assert.equal(gradesRes.body.grades[0].total, 93);
    assert.equal(gradesRes.body.rank, "1/3");

    const notesRes = await request(app)
      .get("/api/v1/student/performance")
      .set("Authorization", `Bearer ${newStudentToken}`);
    assert.equal(notesRes.status, 200);
    assert.equal(notesRes.body.notes.length, 1);
    assert.match(notesRes.body.notes[0].note, /Excellent lab work/);

    // 7. Admin deletes the temporary student
    const deleteRes = await request(app)
      .delete(`/api/v1/admin/students/${createdStudentId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(deleteRes.status, 204);
  });

  it("serves parent-scoped grades, exams, and payment records", async () => {
    const [grades, exams, payments] = await Promise.all([
      request(app)
        .get("/api/v1/parent/grades?semester=1")
        .set("Authorization", `Bearer ${parentToken}`),
      request(app)
        .get("/api/v1/parent/exams")
        .set("Authorization", `Bearer ${parentToken}`),
      request(app)
        .get("/api/v1/parent/payments")
        .set("Authorization", `Bearer ${parentToken}`),
    ]);

    assert.equal(grades.status, 200);
    assert.equal(grades.body.grades.length, 6);
    assert.equal(exams.status, 200);
    assert.ok(exams.body.exams.length >= 3);
    assert.equal(payments.status, 200);
    assert.ok(payments.body.payments.every((p) => p.studentId === "ST/4536/7"));
  });
});
