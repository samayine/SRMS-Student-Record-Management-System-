import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

process.env.NODE_ENV = "test";
const { default: app } = await import("../src/app.js");
const { pool } = await import("../src/db/pool.js");

async function loginAs(identifier, role) {
  const res = await request(app).post("/api/v1/auth/login").send({
    identifier,
    password: "Password123!",
    role,
  });
  assert.equal(res.status, 200);
  return res.body.token;
}

describe("Analytics & Report Card API", () => {
  let adminToken;
  let teacherToken;
  let studentToken;
  let ungradedStudentToken;
  let parentToken;

  before(async () => {
    adminToken = await loginAs("admin@srms-academy.edu", "admin");
    teacherToken = await loginAs("teacher@srms-academy.edu", "teacher");
    studentToken = await loginAs("ST/4536/7", "student");
    ungradedStudentToken = await loginAs("ST/4538/8", "student");
    parentToken = await loginAs("parent@srms-academy.edu", "parent");
  });

  after(async () => {
    await pool.end();
  });

  it("enforces RBAC on analytics and report-card endpoints", async () => {
    const unauth = await request(app).get("/api/v1/admin/analytics");
    assert.equal(unauth.status, 401);

    const teacherOnAdmin = await request(app)
      .get("/api/v1/admin/analytics")
      .set("Authorization", `Bearer ${teacherToken}`);
    assert.equal(teacherOnAdmin.status, 403);

    const studentOnTeacher = await request(app)
      .get("/api/v1/teacher/analytics")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(studentOnTeacher.status, 403);

    const adminOnReportCard = await request(app)
      .get("/api/v1/student/report-card")
      .set("Authorization", `Bearer ${adminToken}`);
    assert.equal(adminOnReportCard.status, 403);

    const studentOnParentReport = await request(app)
      .get("/api/v1/parent/report-card")
      .set("Authorization", `Bearer ${studentToken}`);
    assert.equal(studentOnParentReport.status, 403);
  });

  it("GET /api/v1/admin/analytics returns enrollment, payment totals, and grade averages", async () => {
    const res = await request(app)
      .get("/api/v1/admin/analytics")
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(res.status, 200);

    // Enrollment checks
    assert.ok(res.body.enrollment.totalStudents >= 3);
    assert.ok(Array.isArray(res.body.enrollment.byGrade));
    assert.ok(Array.isArray(res.body.enrollment.byClass));
    const grade7B = res.body.enrollment.byClass.find(
      (c) => c.classLabel === "Grade 7B"
    );
    assert.ok(grade7B);
    assert.ok(grade7B.studentCount >= 2);

    // Payment status totals checks
    assert.equal(res.body.payments.byStatus.length, 3);
    const statuses = res.body.payments.byStatus.map((s) => s.status);
    assert.deepEqual(statuses, ["Paid", "Pending", "Unpaid"]);
    assert.ok(res.body.payments.totalRecords >= 4);
    const paidRow = res.body.payments.byStatus.find((s) => s.status === "Paid");
    const pendingRow = res.body.payments.byStatus.find((s) => s.status === "Pending");
    const unpaidRow = res.body.payments.byStatus.find((s) => s.status === "Unpaid");
    assert.equal(res.body.payments.totalCollected, paidRow.totalAmount);
    assert.equal(
      res.body.payments.totalOutstanding,
      Number((pendingRow.totalAmount + unpaidRow.totalAmount).toFixed(2))
    );
    assert.equal(
      res.body.payments.totalAmount,
      Number(
        (
          res.body.payments.totalCollected +
          res.body.payments.totalOutstanding
        ).toFixed(2)
      )
    );

    // Grade averages & distribution checks
    assert.ok(res.body.grades.totalRecords >= 18);
    assert.ok(res.body.grades.overallAverage > 0);
    assert.ok(res.body.grades.bySubject.length >= 6);
    assert.equal(res.body.grades.distribution.length, 6);
    const totalDistributed = res.body.grades.distribution.reduce(
      (sum, bucket) => sum + bucket.count,
      0
    );
    assert.equal(totalDistributed, res.body.grades.totalRecords);
  });

  it("GET /api/v1/teacher/analytics returns subject distribution and class pass/average stats", async () => {
    const res = await request(app)
      .get("/api/v1/teacher/analytics?semester=1&gradeLevel=7&section=B")
      .set("Authorization", `Bearer ${teacherToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.subject, "Physics");
    assert.equal(res.body.semester, 1);
    assert.equal(res.body.passThreshold, 50);

    // Seeded Grade 7B Physics scores for Sem 1: Abebe=87, Sara=88 (may include concurrent test student)
    assert.ok(res.body.summary.totalStudents >= 2);
    assert.ok(res.body.summary.gradedCount >= 2);
    assert.equal(
      res.body.summary.passCount + res.body.summary.failCount,
      res.body.summary.gradedCount
    );
    assert.equal(res.body.summary.passRate, 100);
    assert.ok(res.body.summary.averageScore >= 87);
    assert.ok(res.body.summary.highestScore >= 88);
    assert.equal(res.body.summary.lowestScore, 87);

    assert.equal(res.body.distribution.length, 6);
    const distributedCount = res.body.distribution.reduce(
      (sum, bucket) => sum + bucket.count,
      0
    );
    assert.equal(distributedCount, res.body.summary.gradedCount);
    const bucket80to89 = res.body.distribution.find((b) => b.label === "80-89");
    assert.ok(bucket80to89.count >= 2);

    assert.equal(res.body.byClass.length, 1);
    assert.equal(res.body.byClass[0].classLabel, "Grade 7B");
    assert.equal(
      res.body.byClass[0].averageScore,
      res.body.summary.averageScore
    );

    const invalidSem = await request(app)
      .get("/api/v1/teacher/analytics?semester=3")
      .set("Authorization", `Bearer ${teacherToken}`);
    assert.equal(invalidSem.status, 400);
  });

  it("GET /api/v1/student/report-card and /api/v1/parent/report-card return structured transcripts", async () => {
    const [studentRes, parentRes] = await Promise.all([
      request(app)
        .get("/api/v1/student/report-card")
        .set("Authorization", `Bearer ${studentToken}`),
      request(app)
        .get("/api/v1/parent/report-card")
        .set("Authorization", `Bearer ${parentToken}`),
    ]);

    assert.equal(studentRes.status, 200);
    assert.equal(parentRes.status, 200);

    for (const res of [studentRes, parentRes]) {
      assert.equal(res.body.student.studentCode, "ST/4536/7");
      assert.equal(res.body.student.fullName, "Abebe Kebede Tadesse");
      assert.equal(res.body.student.classLabel, "Grade 7B");
      assert.equal(res.body.student.dob, "2011-04-12");

      assert.equal(res.body.subjects.length, 6);
      assert.equal(res.body.semesters["1"].grades.length, 6);
      assert.equal(res.body.semesters["2"].grades.length, 6);

      assert.ok(res.body.summary.overallAverage > 0);
      assert.ok(res.body.summary.gpa > 0 && res.body.summary.gpa <= 4);
      assert.match(res.body.summary.overallRank, /^\d+\/\d+$/);
      assert.ok(Array.isArray(res.body.remarks));
      assert.ok(res.body.remarks.length >= 1);
    }

    assert.deepEqual(studentRes.body.subjects, parentRes.body.subjects);
    assert.equal(
      studentRes.body.summary.overallAverage,
      parentRes.body.summary.overallAverage
    );
  });

  it("GET /api/v1/student/report-card handles students with no recorded grades gracefully", async () => {
    const res = await request(app)
      .get("/api/v1/student/report-card")
      .set("Authorization", `Bearer ${ungradedStudentToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.student.studentCode, "ST/4538/8");
    assert.deepEqual(res.body.subjects, []);
    assert.equal(res.body.summary.overallAverage, 0);
    assert.equal(res.body.summary.gpa, 0);
    assert.equal(res.body.summary.letterGrade, "N/A");
    assert.equal(res.body.summary.overallRank, "N/A");
  });
});
