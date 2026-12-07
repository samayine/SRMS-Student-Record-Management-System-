import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query, withTransaction } from "../db/pool.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../utils/errors.js";
import { getClassPeriodSchedule } from "../services/academic.service.js";
import { getAdminAnalytics } from "../services/analytics.service.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const uuidParamSchema = z.object({ id: z.string().uuid() });

const studentInputSchema = z.object({
  firstName: z.string().trim().min(1),
  middleName: z.string().trim().optional().default(""),
  lastName: z.string().trim().min(1),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "DOB must be YYYY-MM-DD"),
  email: z.string().trim().email(),
  classId: z.string().uuid().optional(),
  studentClass: z.string().trim().optional(),
  studentCode: z.string().trim().optional(),
});

const bulkStudentsSchema = z.object({
  students: z
    .array(studentInputSchema)
    .min(1, "At least one student row is required.")
    .max(500, "Cannot import more than 500 students in a single request."),
});

const teacherInputSchema = z.object({
  firstName: z.string().trim().min(1),
  middleName: z.string().trim().optional().default(""),
  lastName: z.string().trim().min(1),
  subject: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().min(3),
  title: z.string().trim().optional().default(""),
});

const paymentInputSchema = z.object({
  studentId: z.string().uuid().optional(),
  studentName: z.string().trim().min(1),
  description: z.string().trim().optional().default("Tuition Fee"),
  amount: z.coerce.number().min(0),
  status: z.enum(["Paid", "Pending", "Unpaid"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  method: z.string().trim().min(1),
});

const examInputSchema = z.object({
  grade: z.string().trim().min(1),
  section: z.string().trim().min(1),
  subject: z.string().trim().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().trim().optional().default("9:00 AM - 12:00 PM"),
  location: z.string().trim().min(1),
  examiner: z.string().trim().min(1),
});

const periodUpdateSchema = z.object({
  grade: z.string().trim().min(1),
  section: z.string().trim().min(1),
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]),
  slotIndex: z.coerce.number().int().min(0).max(8),
  slotLabel: z.string().trim().min(1),
  subjectName: z.string().trim(),
});

const DEFAULT_DEMO_PASSWORD_HASH_ROUNDS = 10;

async function resolveClass(client, { classId, studentClass, grade, section }) {
  if (classId) {
    const { rows } = await client.query("SELECT id, grade_level, label FROM classes WHERE id = $1", [
      classId,
    ]);
    if (rows[0]) return rows[0];
  }

  let parsedGrade = grade ? parseInt(String(grade).replace(/\D/g, ""), 10) : null;
  let parsedSection = section ? section.trim().toUpperCase() : null;

  if ((!parsedGrade || !parsedSection) && studentClass) {
    const match = studentClass.match(/(\d+)\s*([A-Za-z])?/);
    if (match) {
      parsedGrade = parseInt(match[1], 10);
      parsedSection = (match[2] || "A").toUpperCase();
    }
  }

  if (!parsedGrade || parsedGrade < 1 || parsedGrade > 12) {
    throw new AppError(400, "INVALID_CLASS", "Valid class grade (1-12) is required.");
  }
  const finalSection = parsedSection || "A";

  const { rows } = await client.query(
    `INSERT INTO classes (grade_level, section)
     VALUES ($1, $2)
     ON CONFLICT (grade_level, section) DO UPDATE SET section = EXCLUDED.section
     RETURNING id, grade_level, label`,
    [parsedGrade, finalSection]
  );
  return rows[0];
}

async function resolveSubject(client, subjectName) {
  const cleanName = subjectName.trim();
  const { rows: existing } = await client.query(
    "SELECT id, name FROM subjects WHERE LOWER(name) = LOWER($1) LIMIT 1",
    [cleanName]
  );
  if (existing[0]) return existing[0];

  const code =
    cleanName
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3)
      .toUpperCase() || "SUB";
  const uniqueCode = `${code}${Math.floor(10 + Math.random() * 89)}`;

  const { rows } = await client.query(
    `INSERT INTO subjects (name, code)
     VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
     RETURNING id, name`,
    [cleanName, uniqueCode]
  );
  return rows[0];
}

router.get("/overview", async (_req, res, next) => {
  try {
    const { rows } = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM students) AS "studentCount",
        (SELECT COUNT(*)::int FROM teachers) AS "teacherCount",
        (SELECT COUNT(*)::int FROM payments WHERE status <> 'Paid') AS "outstandingPaymentsCount",
        (SELECT COUNT(*)::int FROM exam_schedules) AS "examCount"
    `);
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.get("/analytics", async (_req, res, next) => {
  try {
    const analytics = await getAdminAnalytics();
    return res.json(analytics);
  } catch (err) {
    return next(err);
  }
});

// --- Students CRUD ---
router.get("/students", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT s.id,
              s.student_code AS "Student_Id",
              s.first_name AS "firstName",
              s.middle_name AS "middleName",
              s.last_name AS "lastName",
              TO_CHAR(s.dob, 'YYYY-MM-DD') AS dob,
              u.email,
              c.id AS "classId",
              c.label AS "studentClass"
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN classes c ON c.id = s.class_id
       ORDER BY s.created_at DESC`
    );
    return res.json({ students: rows });
  } catch (err) {
    return next(err);
  }
});

async function generateStudentCode(client, gradeLevel, reservedCodes = new Set()) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const candidate = `ST/${Math.floor(1000 + Math.random() * 9000)}/${gradeLevel}`;
    if (reservedCodes.has(candidate.toLowerCase())) continue;
    const { rows } = await client.query(
      "SELECT 1 FROM students WHERE LOWER(student_code) = LOWER($1) LIMIT 1",
      [candidate]
    );
    if (rows.length === 0) {
      reservedCodes.add(candidate.toLowerCase());
      return candidate;
    }
  }
  throw new AppError(500, "CODE_GENERATION_FAILED", "Could not generate a unique student code.");
}

async function createStudentRecord(client, data, passwordHash, reservedCodes = new Set()) {
  const cls = await resolveClass(client, {
    classId: data.classId,
    studentClass: data.studentClass,
  });
  const fullName = `${data.firstName} ${data.middleName}`.trim();

  const { rows: userRows } = await client.query(
    `INSERT INTO users (email, password_hash, role, full_name)
     VALUES (LOWER($1), $2, 'student', $3)
     RETURNING id, email`,
    [data.email, passwordHash, fullName]
  );

  const code = data.studentCode
    ? data.studentCode
    : await generateStudentCode(client, cls.grade_level, reservedCodes);

  const { rows: studentRows } = await client.query(
    `INSERT INTO students (user_id, student_code, first_name, middle_name, last_name, dob, class_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, student_code AS "Student_Id", first_name AS "firstName",
               middle_name AS "middleName", last_name AS "lastName",
               TO_CHAR(dob, 'YYYY-MM-DD') AS dob`,
    [
      userRows[0].id,
      code,
      data.firstName,
      data.middleName,
      data.lastName,
      data.dob,
      cls.id,
    ]
  );

  return {
    ...studentRows[0],
    email: userRows[0].email,
    classId: cls.id,
    studentClass: cls.label,
  };
}

router.post(
  "/students",
  validate({ body: studentInputSchema }),
  async (req, res, next) => {
    try {
      const data = req.validated.body;
      const passwordHash = await bcrypt.hash("Password123!", DEFAULT_DEMO_PASSWORD_HASH_ROUNDS);
      const created = await withTransaction((client) =>
        createStudentRecord(client, data, passwordHash)
      );

      return res.status(201).json({ student: created });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/students/bulk",
  validate({ body: bulkStudentsSchema }),
  async (req, res, next) => {
    try {
      const { students } = req.validated.body;
      const validationErrors = [];
      const seenEmails = new Map();
      const seenCodes = new Map();

      students.forEach((row, index) => {
        const rowNum = index + 1;
        const emailLower = row.email.toLowerCase();
        if (seenEmails.has(emailLower)) {
          validationErrors.push({
            row: rowNum,
            field: "email",
            message: `Duplicate email "${row.email}" (already appears on row ${seenEmails.get(emailLower)}).`,
          });
        } else {
          seenEmails.set(emailLower, rowNum);
        }

        if (row.studentCode) {
          const codeLower = row.studentCode.toLowerCase();
          if (seenCodes.has(codeLower)) {
            validationErrors.push({
              row: rowNum,
              field: "studentCode",
              message: `Duplicate student ID "${row.studentCode}" (already appears on row ${seenCodes.get(codeLower)}).`,
            });
          } else {
            seenCodes.set(codeLower, rowNum);
          }
        }

        if (!row.classId && !row.studentClass) {
          validationErrors.push({
            row: rowNum,
            field: "studentClass",
            message: "Class (e.g. Grade 7B) is required.",
          });
        } else if (row.studentClass) {
          const match = row.studentClass.match(/(\d+)\s*([A-Za-z])?/);
          const parsedGrade = match ? parseInt(match[1], 10) : null;
          if (!parsedGrade || parsedGrade < 1 || parsedGrade > 12) {
            validationErrors.push({
              row: rowNum,
              field: "studentClass",
              message: `Invalid class "${row.studentClass}" (grade must be 1-12).`,
            });
          }
        }
      });

      if (validationErrors.length > 0) {
        throw new AppError(
          400,
          "BULK_VALIDATION_FAILED",
          "One or more student rows failed validation.",
          validationErrors
        );
      }

      const emailList = Array.from(seenEmails.keys());
      const codeList = Array.from(seenCodes.keys());

      const [existingEmailsRes, existingCodesRes] = await Promise.all([
        query(
          "SELECT LOWER(email) AS email FROM users WHERE LOWER(email) = ANY($1::text[])",
          [emailList]
        ),
        codeList.length > 0
          ? query(
              "SELECT LOWER(student_code) AS code FROM students WHERE LOWER(student_code) = ANY($1::text[])",
              [codeList]
            )
          : Promise.resolve({ rows: [] }),
      ]);

      const conflictErrors = [];
      for (const r of existingEmailsRes.rows) {
        conflictErrors.push({
          row: seenEmails.get(r.email),
          field: "email",
          message: `Email "${r.email}" is already registered.`,
        });
      }
      for (const r of existingCodesRes.rows) {
        conflictErrors.push({
          row: seenCodes.get(r.code),
          field: "studentCode",
          message: `Student ID "${r.code}" is already assigned.`,
        });
      }

      if (conflictErrors.length > 0) {
        conflictErrors.sort((a, b) => a.row - b.row);
        throw new AppError(
          409,
          "BULK_CONFLICT",
          "One or more rows conflict with existing student records.",
          conflictErrors
        );
      }

      const passwordHash = await bcrypt.hash("Password123!", DEFAULT_DEMO_PASSWORD_HASH_ROUNDS);
      const reservedCodes = new Set(codeList);

      const createdStudents = await withTransaction(async (client) => {
        const created = [];
        for (const row of students) {
          created.push(
            await createStudentRecord(client, row, passwordHash, reservedCodes)
          );
        }
        return created;
      });

      return res.status(201).json({
        importedCount: createdStudents.length,
        students: createdStudents,
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/students/:id",
  validate({ params: uuidParamSchema, body: studentInputSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;

      const updated = await withTransaction(async (client) => {
        const cls = await resolveClass(client, {
          classId: data.classId,
          studentClass: data.studentClass,
        });

        const { rows: existing } = await client.query(
          "SELECT user_id FROM students WHERE id = $1",
          [id]
        );
        if (!existing[0]) {
          throw new AppError(404, "STUDENT_NOT_FOUND", "Student not found.");
        }

        const fullName = `${data.firstName} ${data.middleName}`.trim();
        await client.query(
          `UPDATE users
           SET email = LOWER($1), full_name = $2, updated_at = NOW()
           WHERE id = $3`,
          [data.email, fullName, existing[0].user_id]
        );

        const { rows } = await client.query(
          `UPDATE students
           SET first_name = $1, middle_name = $2, last_name = $3, dob = $4, class_id = $5
           WHERE id = $6
           RETURNING id, student_code AS "Student_Id", first_name AS "firstName",
                     middle_name AS "middleName", last_name AS "lastName",
                     TO_CHAR(dob, 'YYYY-MM-DD') AS dob`,
          [data.firstName, data.middleName, data.lastName, data.dob, cls.id, id]
        );

        return {
          ...rows[0],
          email: data.email.toLowerCase(),
          classId: cls.id,
          studentClass: cls.label,
        };
      });

      return res.json({ student: updated });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  "/students/:id",
  validate({ params: uuidParamSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const { rows } = await query(
        "DELETE FROM users WHERE id = (SELECT user_id FROM students WHERE id = $1) RETURNING id",
        [id]
      );
      if (!rows[0]) {
        throw new AppError(404, "STUDENT_NOT_FOUND", "Student not found.");
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
);

// --- Teachers CRUD ---
router.get("/teachers", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT t.id,
              t.first_name AS "firstName",
              t.middle_name AS "middleName",
              t.last_name AS "lastName",
              sub.name AS subject,
              u.email,
              t.phone,
              t.academic_title AS title
       FROM teachers t
       JOIN users u ON u.id = t.user_id
       JOIN subjects sub ON sub.id = t.subject_id
       ORDER BY t.created_at DESC`
    );
    return res.json({ teachers: rows });
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/teachers",
  validate({ body: teacherInputSchema }),
  async (req, res, next) => {
    try {
      const data = req.validated.body;
      const created = await withTransaction(async (client) => {
        const subject = await resolveSubject(client, data.subject);
        const passwordHash = await bcrypt.hash("Password123!", DEFAULT_DEMO_PASSWORD_HASH_ROUNDS);
        const fullName = `${data.firstName} ${data.lastName}`.trim();

        const { rows: userRows } = await client.query(
          `INSERT INTO users (email, password_hash, role, full_name)
           VALUES (LOWER($1), $2, 'teacher', $3)
           RETURNING id, email`,
          [data.email, passwordHash, fullName]
        );

        const { rows } = await client.query(
          `INSERT INTO teachers (user_id, first_name, middle_name, last_name, subject_id, phone, academic_title)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id, first_name AS "firstName", middle_name AS "middleName",
                     last_name AS "lastName", phone, academic_title AS title`,
          [
            userRows[0].id,
            data.firstName,
            data.middleName,
            data.lastName,
            subject.id,
            data.phone,
            data.title,
          ]
        );

        return {
          ...rows[0],
          subject: subject.name,
          email: userRows[0].email,
        };
      });

      return res.status(201).json({ teacher: created });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/teachers/:id",
  validate({ params: uuidParamSchema, body: teacherInputSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;

      const updated = await withTransaction(async (client) => {
        const subject = await resolveSubject(client, data.subject);
        const { rows: existing } = await client.query(
          "SELECT user_id FROM teachers WHERE id = $1",
          [id]
        );
        if (!existing[0]) {
          throw new AppError(404, "TEACHER_NOT_FOUND", "Teacher not found.");
        }

        const fullName = `${data.firstName} ${data.lastName}`.trim();
        await client.query(
          `UPDATE users SET email = LOWER($1), full_name = $2, updated_at = NOW() WHERE id = $3`,
          [data.email, fullName, existing[0].user_id]
        );

        const { rows } = await client.query(
          `UPDATE teachers
           SET first_name = $1, middle_name = $2, last_name = $3,
               subject_id = $4, phone = $5, academic_title = $6
           WHERE id = $7
           RETURNING id, first_name AS "firstName", middle_name AS "middleName",
                     last_name AS "lastName", phone, academic_title AS title`,
          [
            data.firstName,
            data.middleName,
            data.lastName,
            subject.id,
            data.phone,
            data.title,
            id,
          ]
        );

        return {
          ...rows[0],
          subject: subject.name,
          email: data.email.toLowerCase(),
        };
      });

      return res.json({ teacher: updated });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  "/teachers/:id",
  validate({ params: uuidParamSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const { rows } = await query(
        "DELETE FROM users WHERE id = (SELECT user_id FROM teachers WHERE id = $1) RETURNING id",
        [id]
      );
      if (!rows[0]) {
        throw new AppError(404, "TEACHER_NOT_FOUND", "Teacher not found.");
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
);

// --- Payments CRUD ---
async function resolveStudentForPayment(client, { studentId, studentName }) {
  if (studentId) {
    const { rows } = await client.query(
      "SELECT id, CONCAT(first_name, ' ', middle_name) AS name FROM students WHERE id = $1",
      [studentId]
    );
    if (rows[0]) return rows[0];
  }

  const { rows } = await client.query(
    `SELECT id, CONCAT(first_name, ' ', middle_name) AS name
     FROM students
     WHERE LOWER(CONCAT(first_name, ' ', middle_name)) LIKE LOWER($1)
        OR LOWER(CONCAT(first_name, ' ', last_name)) LIKE LOWER($1)
        OR LOWER(student_code) = LOWER($2)
     LIMIT 1`,
    [`%${studentName}%`, studentName]
  );

  if (!rows[0]) {
    throw new AppError(
      404,
      "STUDENT_NOT_FOUND",
      `No enrolled student matched "${studentName}".`
    );
  }
  return rows[0];
}

router.get("/payments", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT p.id,
              p.student_id AS "studentId",
              TRIM(CONCAT(s.first_name, ' ', s.middle_name)) AS "studentName",
              p.reference_code AS "referenceCode",
              p.description,
              p.amount::float AS amount,
              p.status,
              TO_CHAR(p.payment_date, 'YYYY-MM-DD') AS date,
              p.method
       FROM payments p
       JOIN students s ON s.id = p.student_id
       ORDER BY p.payment_date DESC`
    );
    return res.json({ payments: rows });
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/payments",
  validate({ body: paymentInputSchema }),
  async (req, res, next) => {
    try {
      const data = req.validated.body;
      const created = await withTransaction(async (client) => {
        const student = await resolveStudentForPayment(client, data);
        const refCode = `PAY-${Math.floor(1000 + Math.random() * 9000)}`;
        const { rows } = await client.query(
          `INSERT INTO payments (student_id, reference_code, description, amount, status, payment_date, method)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id, student_id AS "studentId", reference_code AS "referenceCode",
                     description, amount::float AS amount, status,
                     TO_CHAR(payment_date, 'YYYY-MM-DD') AS date, method`,
          [student.id, refCode, data.description, data.amount, data.status, data.date, data.method]
        );
        return { ...rows[0], studentName: student.name.trim() };
      });
      return res.status(201).json({ payment: created });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/payments/:id",
  validate({ params: uuidParamSchema, body: paymentInputSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;

      const updated = await withTransaction(async (client) => {
        const student = await resolveStudentForPayment(client, data);
        const { rows } = await client.query(
          `UPDATE payments
           SET student_id = $1, description = $2, amount = $3, status = $4, payment_date = $5, method = $6
           WHERE id = $7
           RETURNING id, student_id AS "studentId", reference_code AS "referenceCode",
                     description, amount::float AS amount, status,
                     TO_CHAR(payment_date, 'YYYY-MM-DD') AS date, method`,
          [student.id, data.description, data.amount, data.status, data.date, data.method, id]
        );
        if (!rows[0]) {
          throw new AppError(404, "PAYMENT_NOT_FOUND", "Payment record not found.");
        }
        return { ...rows[0], studentName: student.name.trim() };
      });

      return res.json({ payment: updated });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  "/payments/:id",
  validate({ params: uuidParamSchema }),
  async (req, res, next) => {
    try {
      const { rows } = await query(
        "DELETE FROM payments WHERE id = $1 RETURNING id",
        [req.validated.params.id]
      );
      if (!rows[0]) {
        throw new AppError(404, "PAYMENT_NOT_FOUND", "Payment record not found.");
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
);

// --- Exam Schedules CRUD ---
router.get("/exams", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT es.id,
              'Grade ' || c.grade_level AS grade,
              c.section,
              sub.name AS subject,
              TO_CHAR(es.exam_date, 'YYYY-MM-DD') AS date,
              es.time_slot AS "timeSlot",
              es.location,
              es.examiner_name AS examiner
       FROM exam_schedules es
       JOIN classes c ON c.id = es.class_id
       JOIN subjects sub ON sub.id = es.subject_id
       ORDER BY es.exam_date ASC`
    );
    return res.json({ examSchedules: rows });
  } catch (err) {
    return next(err);
  }
});

router.post(
  "/exams",
  validate({ body: examInputSchema }),
  async (req, res, next) => {
    try {
      const data = req.validated.body;
      const created = await withTransaction(async (client) => {
        const cls = await resolveClass(client, {
          grade: data.grade,
          section: data.section,
        });
        const subject = await resolveSubject(client, data.subject);

        const { rows } = await client.query(
          `INSERT INTO exam_schedules (class_id, subject_id, exam_date, time_slot, location, examiner_name)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id, TO_CHAR(exam_date, 'YYYY-MM-DD') AS date,
                     time_slot AS "timeSlot", location, examiner_name AS examiner`,
          [cls.id, subject.id, data.date, data.timeSlot, data.location, data.examiner]
        );
        return {
          ...rows[0],
          grade: `Grade ${cls.grade_level}`,
          section: data.section.toUpperCase(),
          subject: subject.name,
        };
      });
      return res.status(201).json({ examSchedule: created });
    } catch (err) {
      return next(err);
    }
  }
);

router.patch(
  "/exams/:id",
  validate({ params: uuidParamSchema, body: examInputSchema }),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;
      const updated = await withTransaction(async (client) => {
        const cls = await resolveClass(client, {
          grade: data.grade,
          section: data.section,
        });
        const subject = await resolveSubject(client, data.subject);

        const { rows } = await client.query(
          `UPDATE exam_schedules
           SET class_id = $1, subject_id = $2, exam_date = $3,
               time_slot = $4, location = $5, examiner_name = $6
           WHERE id = $7
           RETURNING id, TO_CHAR(exam_date, 'YYYY-MM-DD') AS date,
                     time_slot AS "timeSlot", location, examiner_name AS examiner`,
          [cls.id, subject.id, data.date, data.timeSlot, data.location, data.examiner, id]
        );
        if (!rows[0]) {
          throw new AppError(404, "EXAM_NOT_FOUND", "Exam schedule not found.");
        }
        return {
          ...rows[0],
          grade: `Grade ${cls.grade_level}`,
          section: data.section.toUpperCase(),
          subject: subject.name,
        };
      });
      return res.json({ examSchedule: updated });
    } catch (err) {
      return next(err);
    }
  }
);

router.delete(
  "/exams/:id",
  validate({ params: uuidParamSchema }),
  async (req, res, next) => {
    try {
      const { rows } = await query(
        "DELETE FROM exam_schedules WHERE id = $1 RETURNING id",
        [req.validated.params.id]
      );
      if (!rows[0]) {
        throw new AppError(404, "EXAM_NOT_FOUND", "Exam schedule not found.");
      }
      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
);

// --- Class Periods ---
router.get("/periods", async (req, res, next) => {
  try {
    const grade = (req.query.grade || "Grade 7").toString();
    const section = (req.query.section || "B").toString();
    const cls = await withTransaction((client) =>
      resolveClass(client, { grade, section })
    );
    const data = await getClassPeriodSchedule(cls.id);
    return res.json({ classId: cls.id, ...data });
  } catch (err) {
    return next(err);
  }
});

router.put(
  "/periods",
  validate({ body: periodUpdateSchema }),
  async (req, res, next) => {
    try {
      const { grade, section, day, slotIndex, slotLabel, subjectName } =
        req.validated.body;
      const cls = await withTransaction(async (client) => {
        const resolved = await resolveClass(client, { grade, section });
        await client.query(
          `INSERT INTO class_periods (class_id, day_of_week, slot_index, slot_label, subject_name)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (class_id, day_of_week, slot_index) DO UPDATE
             SET slot_label = EXCLUDED.slot_label,
                 subject_name = EXCLUDED.subject_name`,
          [resolved.id, day, slotIndex, slotLabel, subjectName]
        );
        return resolved;
      });
      const updated = await getClassPeriodSchedule(cls.id);
      return res.json({ classId: cls.id, ...updated });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
