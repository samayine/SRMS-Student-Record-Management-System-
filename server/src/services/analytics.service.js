import { query } from "../db/pool.js";

const PAYMENT_STATUSES = ["Paid", "Pending", "Unpaid"];

const SCORE_BUCKETS = [
  { label: "90-100", min: 90, max: 100 },
  { label: "80-89", min: 80, max: 89.999 },
  { label: "70-79", min: 70, max: 79.999 },
  { label: "60-69", min: 60, max: 69.999 },
  { label: "50-59", min: 50, max: 59.999 },
  { label: "0-49", min: 0, max: 49.999 },
];

const PASS_THRESHOLD = 50;

function buildScoreDistribution(scores) {
  return SCORE_BUCKETS.map((bucket) => ({
    label: bucket.label,
    min: bucket.min,
    max: Math.floor(bucket.max),
    count: scores.filter((score) => score >= bucket.min && score <= bucket.max).length,
  }));
}

/**
 * Aggregates school-wide enrollment, payment totals, and academic averages for Admin analytics.
 */
export async function getAdminAnalytics() {
  const [
    enrollmentByClassRes,
    enrollmentByGradeRes,
    paymentTotalsRes,
    overallGradeRes,
    subjectAveragesRes,
    gradeLevelAveragesRes,
    allGradeTotalsRes,
  ] = await Promise.all([
    query(
      `SELECT c.id AS "classId",
              c.label AS "classLabel",
              c.grade_level AS "gradeLevel",
              c.section,
              COUNT(s.id)::int AS "studentCount"
       FROM classes c
       LEFT JOIN students s ON s.class_id = c.id
       GROUP BY c.id, c.label, c.grade_level, c.section
       ORDER BY c.grade_level ASC, c.section ASC`
    ),
    query(
      `SELECT c.grade_level AS "gradeLevel",
              ('Grade ' || c.grade_level) AS label,
              COUNT(s.id)::int AS "studentCount"
       FROM classes c
       LEFT JOIN students s ON s.class_id = c.id
       GROUP BY c.grade_level
       ORDER BY c.grade_level ASC`
    ),
    query(
      `SELECT status,
              COUNT(*)::int AS count,
              COALESCE(SUM(amount), 0)::float AS "totalAmount"
       FROM payments
       GROUP BY status`
    ),
    query(
      `SELECT COALESCE(ROUND(AVG(test1 + assignment + test2 + final), 2), 0)::float AS "overallAverage",
              COUNT(*)::int AS "totalRecords"
       FROM grades`
    ),
    query(
      `SELECT sub.name AS subject,
              COALESCE(ROUND(AVG(g.test1 + g.assignment + g.test2 + g.final), 2), 0)::float AS average,
              COALESCE(MAX(g.test1 + g.assignment + g.test2 + g.final), 0)::float AS highest,
              COALESCE(MIN(g.test1 + g.assignment + g.test2 + g.final), 0)::float AS lowest,
              COUNT(g.id)::int AS "recordCount"
       FROM subjects sub
       LEFT JOIN grades g ON g.subject_id = sub.id
       GROUP BY sub.id, sub.name
       ORDER BY sub.name ASC`
    ),
    query(
      `SELECT c.grade_level AS "gradeLevel",
              ('Grade ' || c.grade_level) AS label,
              COALESCE(ROUND(AVG(g.test1 + g.assignment + g.test2 + g.final), 2), 0)::float AS average,
              COUNT(g.id)::int AS "recordCount"
       FROM classes c
       LEFT JOIN students s ON s.class_id = c.id
       LEFT JOIN grades g ON g.student_id = s.id
       GROUP BY c.grade_level
       ORDER BY c.grade_level ASC`
    ),
    query(
      `SELECT (test1 + assignment + test2 + final)::float AS total
       FROM grades`
    ),
  ]);

  const paymentMap = new Map(
    paymentTotalsRes.rows.map((row) => [row.status, row])
  );
  const paymentBreakdown = PAYMENT_STATUSES.map((status) => {
    const row = paymentMap.get(status);
    return {
      status,
      count: row ? row.count : 0,
      totalAmount: row ? Number(row.totalAmount.toFixed(2)) : 0,
    };
  });

  const totalCollected = paymentBreakdown.find((p) => p.status === "Paid")?.totalAmount || 0;
  const totalPending = paymentBreakdown.find((p) => p.status === "Pending")?.totalAmount || 0;
  const totalUnpaid = paymentBreakdown.find((p) => p.status === "Unpaid")?.totalAmount || 0;
  const totalAmount = Number((totalCollected + totalPending + totalUnpaid).toFixed(2));
  const totalPaymentRecords = paymentBreakdown.reduce((sum, p) => sum + p.count, 0);

  const scores = allGradeTotalsRes.rows.map((r) => r.total);

  return {
    enrollment: {
      totalStudents: enrollmentByGradeRes.rows.reduce(
        (sum, r) => sum + r.studentCount,
        0
      ),
      byGrade: enrollmentByGradeRes.rows,
      byClass: enrollmentByClassRes.rows,
    },
    payments: {
      totalRecords: totalPaymentRecords,
      totalAmount,
      totalCollected,
      totalOutstanding: Number((totalPending + totalUnpaid).toFixed(2)),
      byStatus: paymentBreakdown,
    },
    grades: {
      overallAverage: overallGradeRes.rows[0]?.overallAverage ?? 0,
      totalRecords: overallGradeRes.rows[0]?.totalRecords ?? 0,
      bySubject: subjectAveragesRes.rows,
      byGradeLevel: gradeLevelAveragesRes.rows,
      distribution: buildScoreDistribution(scores),
    },
  };
}

/**
 * Computes subject score distribution and class pass/average statistics for a teacher.
 */
export async function getTeacherAnalytics(
  teacher,
  { semester = 1, gradeLevel, section } = {}
) {
  const conditions = [];
  const params = [teacher.subject_id, semester];
  let idx = 3;

  if (gradeLevel) {
    conditions.push(`c.grade_level = $${idx++}`);
    params.push(gradeLevel);
  }
  if (section) {
    conditions.push(`UPPER(c.section) = UPPER($${idx++})`);
    params.push(section);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const { rows } = await query(
    `SELECT c.id AS "classId",
            c.label AS "classLabel",
            c.grade_level AS "gradeLevel",
            c.section,
            s.id AS "studentId",
            (g.test1 + g.assignment + g.test2 + g.final)::float AS total
     FROM classes c
     LEFT JOIN students s ON s.class_id = c.id
     LEFT JOIN grades g
       ON g.student_id = s.id
      AND g.subject_id = $1
      AND g.semester = $2
     ${whereClause}
     ORDER BY c.grade_level ASC, c.section ASC`,
    params
  );

  const classMap = new Map();
  const gradedScores = [];
  let totalStudents = 0;

  for (const row of rows) {
    if (!classMap.has(row.classId)) {
      classMap.set(row.classId, {
        classId: row.classId,
        classLabel: row.classLabel,
        gradeLevel: row.gradeLevel,
        section: row.section,
        studentCount: 0,
        scores: [],
      });
    }
    const cls = classMap.get(row.classId);
    if (row.studentId) {
      cls.studentCount += 1;
      totalStudents += 1;
    }
    if (typeof row.total === "number") {
      cls.scores.push(row.total);
      gradedScores.push(row.total);
    }
  }

  const byClass = Array.from(classMap.values())
    .filter((cls) => cls.studentCount > 0 || cls.scores.length > 0)
    .map((cls) => {
      const gradedCount = cls.scores.length;
      const passCount = cls.scores.filter((s) => s >= PASS_THRESHOLD).length;
      const averageScore =
        gradedCount > 0
          ? Number(
              (cls.scores.reduce((sum, s) => sum + s, 0) / gradedCount).toFixed(2)
            )
          : 0;
      const highestScore = gradedCount > 0 ? Math.max(...cls.scores) : 0;
      const lowestScore = gradedCount > 0 ? Math.min(...cls.scores) : 0;
      const passRate =
        gradedCount > 0
          ? Number(((passCount / gradedCount) * 100).toFixed(1))
          : 0;

      return {
        classId: cls.classId,
        classLabel: cls.classLabel,
        gradeLevel: cls.gradeLevel,
        section: cls.section,
        studentCount: cls.studentCount,
        gradedCount,
        passCount,
        passRate,
        averageScore,
        highestScore,
        lowestScore,
      };
    });

  const gradedCount = gradedScores.length;
  const passCount = gradedScores.filter((s) => s >= PASS_THRESHOLD).length;
  const failCount = gradedCount - passCount;

  return {
    subject: teacher.subject_name,
    semester,
    passThreshold: PASS_THRESHOLD,
    summary: {
      totalStudents,
      gradedCount,
      passCount,
      failCount,
      passRate:
        gradedCount > 0
          ? Number(((passCount / gradedCount) * 100).toFixed(1))
          : 0,
      averageScore:
        gradedCount > 0
          ? Number(
              (
                gradedScores.reduce((sum, s) => sum + s, 0) / gradedCount
              ).toFixed(2)
            )
          : 0,
      highestScore: gradedCount > 0 ? Math.max(...gradedScores) : 0,
      lowestScore: gradedCount > 0 ? Math.min(...gradedScores) : 0,
    },
    distribution: buildScoreDistribution(gradedScores),
    byClass,
  };
}
