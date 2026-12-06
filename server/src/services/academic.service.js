import { query } from "../db/pool.js";
import { AppError } from "../utils/errors.js";

const DEFAULT_PERIOD_SLOTS = [
  "2:30 - 3:15",
  "3:15 - 4:00",
  "4:00 - 4:45",
  "4:45 - 5:15",
  "5:15 - 6:00",
  "6:00 - 6:45",
  "6:45 - 7:45",
  "7:45 - 8:30",
  "8:30 - 9:15",
];

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export async function getStudentContextByUserId(userId) {
  const { rows } = await query(
    `SELECT s.id, s.student_code, s.first_name, s.middle_name, s.last_name,
            s.dob, s.class_id, c.label AS class_label, u.email
     FROM students s
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     WHERE s.user_id = $1
     LIMIT 1`,
    [userId]
  );
  if (!rows[0]) {
    throw new AppError(404, "STUDENT_PROFILE_NOT_FOUND", "Student profile not found.");
  }
  return rows[0];
}

export async function getLinkedStudentByParentUserId(parentUserId) {
  const { rows } = await query(
    `SELECT s.id, s.student_code, s.first_name, s.middle_name, s.last_name,
            s.dob, s.class_id, c.label AS class_label, u.email
     FROM parent_student ps
     JOIN students s ON s.id = ps.student_id
     JOIN users u ON u.id = s.user_id
     JOIN classes c ON c.id = s.class_id
     WHERE ps.parent_user_id = $1
     LIMIT 1`,
    [parentUserId]
  );
  if (!rows[0]) {
    throw new AppError(404, "LINKED_STUDENT_NOT_FOUND", "No student linked to this parent account.");
  }
  return rows[0];
}

export async function getStudentOverview(student) {
  const { rows: events } = await query(
    `SELECT id, title, TO_CHAR(event_date, 'FMMonth DD, YYYY') AS date, location, description
     FROM events
     ORDER BY event_date ASC`
  );

  return {
    student: {
      id: student.id,
      studentCode: student.student_code,
      fullName: `${student.first_name} ${student.middle_name}`.trim(),
      classLabel: student.class_label,
    },
    events,
  };
}

export async function getStudentGradesWithStats(student, semester) {
  const { rows: gradeRows } = await query(
    `WITH class_stats AS (
       SELECT g2.subject_id,
              ROUND(AVG(g2.test1 + g2.assignment + g2.test2 + g2.final), 1) AS class_avg,
              MAX(g2.test1 + g2.assignment + g2.test2 + g2.final) AS highest
       FROM grades g2
       JOIN students s2 ON s2.id = g2.student_id
       WHERE s2.class_id = $2 AND g2.semester = $3
       GROUP BY g2.subject_id
     )
     SELECT sub.name AS subject,
            g.test1::float AS test1,
            g.assignment::float AS assignment,
            g.test2::float AS test2,
            g.final::float AS final,
            (g.test1 + g.assignment + g.test2 + g.final)::float AS total,
            COALESCE(cs.class_avg, 0)::float AS class_avg,
            COALESCE(cs.highest, 0)::float AS highest
     FROM grades g
     JOIN subjects sub ON sub.id = g.subject_id
     LEFT JOIN class_stats cs ON cs.subject_id = g.subject_id
     WHERE g.student_id = $1 AND g.semester = $3
     ORDER BY sub.name ASC`,
    [student.id, student.class_id, semester]
  );

  const { rows: rankRows } = await query(
    `WITH student_totals AS (
       SELECT s.id AS student_id,
              COALESCE(AVG(g.test1 + g.assignment + g.test2 + g.final), 0) AS avg_score
       FROM students s
       LEFT JOIN grades g ON g.student_id = s.id AND g.semester = $2
       WHERE s.class_id = $1
       GROUP BY s.id
     ),
     ranked AS (
       SELECT student_id,
              RANK() OVER (ORDER BY avg_score DESC) AS rank_pos,
              COUNT(*) OVER () AS class_size
       FROM student_totals
     )
     SELECT rank_pos::int, class_size::int
     FROM ranked
     WHERE student_id = $3`,
    [student.class_id, semester, student.id]
  );

  const average =
    gradeRows.length > 0
      ? Number(
          (
            gradeRows.reduce((sum, row) => sum + row.total, 0) / gradeRows.length
          ).toFixed(2)
        )
      : 0;

  const rank =
    gradeRows.length > 0 && rankRows[0]
      ? `${rankRows[0].rank_pos}/${rankRows[0].class_size}`
      : "N/A";

  return {
    semester,
    grades: gradeRows.map((row) => ({
      subject: row.subject,
      test1: row.test1,
      assignment: row.assignment,
      test2: row.test2,
      final: row.final,
      total: row.total,
      classAvg: row.class_avg,
      highest: row.highest,
    })),
    average,
    rank,
  };
}

export async function getClassExamSchedule(classId) {
  const { rows } = await query(
    `SELECT es.id, sub.name AS subject,
            TO_CHAR(es.exam_date, 'YYYY-MM-DD') AS date,
            es.time_slot AS time,
            es.location,
            es.examiner_name AS examiner
     FROM exam_schedules es
     JOIN subjects sub ON sub.id = es.subject_id
     WHERE es.class_id = $1
     ORDER BY es.exam_date ASC`,
    [classId]
  );
  return rows;
}

export async function getClassPeriodSchedule(classId) {
  const { rows } = await query(
    `SELECT day_of_week, slot_index, slot_label, subject_name
     FROM class_periods
     WHERE class_id = $1
     ORDER BY slot_index ASC`,
    [classId]
  );

  const schedule = Object.fromEntries(
    WEEKDAYS.map((day) => [day, Array(DEFAULT_PERIOD_SLOTS.length).fill("")])
  );

  for (const row of rows) {
    if (schedule[row.day_of_week] && row.slot_index < DEFAULT_PERIOD_SLOTS.length) {
      schedule[row.day_of_week][row.slot_index] = row.subject_name;
    }
  }

  return {
    timeSlots: DEFAULT_PERIOD_SLOTS,
    schedule,
  };
}

export async function getStudentPerformanceNotes(studentId) {
  const { rows } = await query(
    `SELECT pn.id, pn.note, pn.created_at,
            CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
            sub.name AS subject
     FROM performance_notes pn
     LEFT JOIN teachers t ON t.id = pn.teacher_id
     LEFT JOIN subjects sub ON sub.id = t.subject_id
     WHERE pn.student_id = $1
     ORDER BY pn.created_at DESC`,
    [studentId]
  );
  return rows.map((row) => ({
    id: row.id,
    note: row.note,
    createdAt: row.created_at,
    teacherName: row.teacher_name || "Faculty",
    subject: row.subject || "General",
  }));
}

export async function getStudentPayments(studentId) {
  const { rows } = await query(
    `SELECT p.id, p.reference_code, p.description, p.amount::float, p.status,
            TO_CHAR(p.payment_date, 'YYYY-MM-DD') AS payment_date,
            p.method,
            CONCAT(s.first_name, ' ', s.middle_name) AS student_name,
            s.student_code
     FROM payments p
     JOIN students s ON s.id = p.student_id
     WHERE p.student_id = $1
     ORDER BY p.payment_date DESC`,
    [studentId]
  );

  return rows.map((row) => ({
    id: row.id,
    referenceCode: row.reference_code,
    studentName: row.student_name.trim(),
    studentId: row.student_code,
    term: row.description,
    amount: `${row.amount} Birr`,
    status: row.status,
    paymentDate: row.payment_date,
    paymentMethod: row.method,
  }));
}
