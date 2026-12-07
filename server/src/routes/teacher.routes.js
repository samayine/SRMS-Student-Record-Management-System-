import { Router } from "express";
import { z } from "zod";
import { query, withTransaction } from "../db/pool.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../utils/errors.js";
import { getTeacherAnalytics } from "../services/analytics.service.js";

const router = Router();
router.use(requireAuth, requireRole("teacher"));

const MORNING_SLOTS = [
  "8:00 - 8:45",
  "8:45 - 9:30",
  "9:30 - 10:15",
  "10:30 - 11:15",
  "11:15 - 12:00",
];
const AFTERNOON_SLOTS = ["1:00 - 1:45", "1:45 - 2:30", "2:30 - 3:00"];
const ALL_SLOTS = [...MORNING_SLOTS, ...AFTERNOON_SLOTS];
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

async function getTeacherByUserId(userId) {
  const { rows } = await query(
    `SELECT t.id, t.first_name, t.last_name, t.subject_id, s.name AS subject_name
     FROM teachers t
     JOIN subjects s ON s.id = t.subject_id
     WHERE t.user_id = $1
     LIMIT 1`,
    [userId]
  );
  if (!rows[0]) {
    throw new AppError(404, "TEACHER_NOT_FOUND", "Teacher profile not found.");
  }
  return rows[0];
}

const gradesQuerySchema = z.object({
  gradeLevel: z.coerce.number().int().min(1).max(12).optional(),
  section: z.string().trim().optional(),
  semester: z.coerce.number().int().min(1).max(2).default(1),
  search: z.string().trim().optional(),
});

const analyticsQuerySchema = z.object({
  gradeLevel: z.coerce.number().int().min(1).max(12).optional(),
  section: z.string().trim().optional(),
  semester: z.coerce.number().int().min(1).max(2).default(1),
});

const batchGradesSchema = z.object({
  semester: z.coerce.number().int().min(1).max(2),
  entries: z
    .array(
      z
        .object({
          studentId: z.string().uuid(),
          test1: z.number().min(0).max(20),
          assignment: z.number().min(0).max(10),
          test2: z.number().min(0).max(20),
          final: z.number().min(0).max(50),
        })
        .refine(
          (entry) =>
            entry.test1 + entry.assignment + entry.test2 + entry.final <= 100,
          { message: "Total score cannot exceed 100." }
        )
    )
    .min(1),
});

const scheduleUpdateSchema = z.object({
  schedule: z.record(
    z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
    z.record(z.string(), z.string())
  ),
});

const performanceNoteSchema = z.object({
  studentCode: z.string().trim().min(1, "Student ID is required"),
  note: z
    .string()
    .trim()
    .min(1, "Performance note is required")
    .refine((val) => val.split(/\s+/).filter(Boolean).length <= 20, {
      message: "Description cannot exceed 20 words.",
    }),
});

router.get(
  "/analytics",
  validate({ query: analyticsQuerySchema }),
  async (req, res, next) => {
    try {
      const teacher = await getTeacherByUserId(req.user.id);
      const analytics = await getTeacherAnalytics(teacher, req.validated.query);
      return res.json(analytics);
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  "/grades",
  validate({ query: gradesQuerySchema }),
  async (req, res, next) => {
    try {
      const teacher = await getTeacherByUserId(req.user.id);
      const { gradeLevel, section, semester, search } = req.validated.query;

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
      if (search) {
        conditions.push(
          `(LOWER(s.first_name || ' ' || s.middle_name || ' ' || s.last_name) LIKE LOWER($${idx}) OR LOWER(s.student_code) LIKE LOWER($${idx}))`
        );
        params.push(`%${search}%`);
        idx++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const { rows } = await query(
        `SELECT s.id AS "studentId",
                s.student_code AS "idNumber",
                TRIM(s.first_name || ' ' || s.middle_name) AS name,
                c.grade_level::text AS "classGrade",
                c.section,
                COALESCE(g.test1, 0)::float AS test1,
                COALESCE(g.assignment, 0)::float AS assignment,
                COALESCE(g.test2, 0)::float AS test2,
                COALESCE(g.final, 0)::float AS final,
                COALESCE(g.test1 + g.assignment + g.test2 + g.final, 0)::float AS total
         FROM students s
         JOIN classes c ON c.id = s.class_id
         LEFT JOIN grades g
           ON g.student_id = s.id
          AND g.subject_id = $1
          AND g.semester = $2
         ${whereClause}
         ORDER BY c.grade_level ASC, c.section ASC, s.first_name ASC`,
        params
      );

      return res.json({
        subject: teacher.subject_name,
        semester,
        students: rows,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.put(
  "/grades",
  validate({ body: batchGradesSchema }),
  async (req, res, next) => {
    try {
      const teacher = await getTeacherByUserId(req.user.id);
      const { semester, entries } = req.validated.body;

      await withTransaction(async (client) => {
        for (const entry of entries) {
          await client.query(
            `INSERT INTO grades (student_id, subject_id, teacher_id, semester, test1, assignment, test2, final, updated_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
             ON CONFLICT (student_id, subject_id, semester) DO UPDATE
               SET teacher_id = EXCLUDED.teacher_id,
                   test1 = EXCLUDED.test1,
                   assignment = EXCLUDED.assignment,
                   test2 = EXCLUDED.test2,
                   final = EXCLUDED.final,
                   updated_at = NOW()`,
            [
              entry.studentId,
              teacher.subject_id,
              teacher.id,
              semester,
              entry.test1,
              entry.assignment,
              entry.test2,
              entry.final,
            ]
          );
        }
      });

      return res.json({
        message: `Saved ${entries.length} grade record(s) for Semester ${semester}.`,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/exams", async (req, res, next) => {
  try {
    const classId = req.query.classId || null;
    const search = (req.query.search || "").toString().trim();

    const params = [];
    const conditions = [];
    let idx = 1;

    if (classId) {
      conditions.push(`es.class_id = $${idx++}`);
      params.push(classId);
    }
    if (search) {
      conditions.push(
        `(LOWER(sub.name) LIKE LOWER($${idx}) OR LOWER(es.location) LIKE LOWER($${idx}) OR LOWER(es.examiner_name) LIKE LOWER($${idx}))`
      );
      params.push(`%${search}%`);
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await query(
      `SELECT es.id,
              c.id AS "classId",
              c.label AS "className",
              sub.name AS subject,
              TO_CHAR(es.exam_date, 'YYYY-MM-DD') AS date,
              es.time_slot AS time,
              es.location,
              es.examiner_name AS examiner
       FROM exam_schedules es
       JOIN classes c ON c.id = es.class_id
       JOIN subjects sub ON sub.id = es.subject_id
       ${whereClause}
       ORDER BY es.exam_date ASC`,
      params
    );

    return res.json({ exams: rows });
  } catch (err) {
    return next(err);
  }
});

router.get("/schedule", async (req, res, next) => {
  try {
    const teacher = await getTeacherByUserId(req.user.id);
    const { rows } = await query(
      `SELECT day_of_week, slot_label, subject_name
       FROM teacher_schedules
       WHERE teacher_id = $1`,
      [teacher.id]
    );

    const schedule = Object.fromEntries(
      WEEKDAYS.map((day) => [
        day,
        Object.fromEntries(ALL_SLOTS.map((slot) => [slot, ""])),
      ])
    );

    for (const row of rows) {
      if (schedule[row.day_of_week] && row.slot_label in schedule[row.day_of_week]) {
        schedule[row.day_of_week][row.slot_label] = row.subject_name;
      }
    }

    return res.json({ schedule });
  } catch (err) {
    return next(err);
  }
});

router.put(
  "/schedule",
  validate({ body: scheduleUpdateSchema }),
  async (req, res, next) => {
    try {
      const teacher = await getTeacherByUserId(req.user.id);
      const { schedule } = req.validated.body;

      await withTransaction(async (client) => {
        for (const day of WEEKDAYS) {
          const dayMap = schedule[day] || {};
          for (const slot of ALL_SLOTS) {
            const subjectName = (dayMap[slot] || "").trim();
            await client.query(
              `INSERT INTO teacher_schedules (teacher_id, day_of_week, slot_label, subject_name)
               VALUES ($1, $2, $3, $4)
               ON CONFLICT (teacher_id, day_of_week, slot_label) DO UPDATE
                 SET subject_name = EXCLUDED.subject_name`,
              [teacher.id, day, slot, subjectName]
            );
          }
        }
      });

      return res.json({ message: "Weekly schedule saved." });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/performance",
  validate({ body: performanceNoteSchema }),
  async (req, res, next) => {
    try {
      const teacher = await getTeacherByUserId(req.user.id);
      const { studentCode, note } = req.validated.body;

      const { rows: studentRows } = await query(
        `SELECT id, student_code
         FROM students
         WHERE LOWER(student_code) = LOWER($1)
         LIMIT 1`,
        [studentCode]
      );

      if (!studentRows[0]) {
        throw new AppError(
          404,
          "STUDENT_NOT_FOUND",
          `No student found with ID ${studentCode}.`
        );
      }

      const { rows } = await query(
        `INSERT INTO performance_notes (student_id, teacher_id, note)
         VALUES ($1, $2, $3)
         RETURNING id, note, created_at AS "createdAt"`,
        [studentRows[0].id, teacher.id, note]
      );

      return res.status(201).json({
        message: `Performance note recorded for student ${studentRows[0].student_code}.`,
        note: rows[0],
      });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
