import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { query, withTransaction } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError } from "../utils/errors.js";

const router = Router();

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or Student ID is required"),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["admin", "teacher", "student", "parent"]).optional(),
});

const registerParentSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  studentFirstName: z.string().trim().min(1, "Student first name is required"),
  studentMiddleName: z.string().trim().optional().default(""),
  studentGrandfatherName: z.string().trim().optional().default(""),
  studentId: z.string().trim().min(1, "Student ID is required"),
});

const updatePasswordSchema = z.object({
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

function signToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

async function loadUserContext(user) {
  const baseUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.full_name,
    avatarUrl: user.avatar_url || null,
  };

  if (user.role === "student") {
    const { rows } = await query(
      `SELECT s.id AS student_id, s.student_code, s.first_name, s.middle_name, s.last_name,
              c.id AS class_id, c.label AS class_label
       FROM students s
       JOIN classes c ON c.id = s.class_id
       WHERE s.user_id = $1`,
      [user.id]
    );
    if (rows[0]) {
      return {
        ...baseUser,
        studentProfile: {
          id: rows[0].student_id,
          studentCode: rows[0].student_code,
          classId: rows[0].class_id,
          classLabel: rows[0].class_label,
        },
      };
    }
  }

  if (user.role === "teacher") {
    const { rows } = await query(
      `SELECT t.id AS teacher_id, t.academic_title, t.phone, s.name AS subject_name
       FROM teachers t
       JOIN subjects s ON s.id = t.subject_id
       WHERE t.user_id = $1`,
      [user.id]
    );
    if (rows[0]) {
      return {
        ...baseUser,
        teacherProfile: {
          id: rows[0].teacher_id,
          subject: rows[0].subject_name,
          phone: rows[0].phone,
          academicTitle: rows[0].academic_title,
        },
      };
    }
  }

  if (user.role === "parent") {
    const { rows } = await query(
      `SELECT s.id AS student_id, s.student_code, s.first_name, s.middle_name, s.last_name,
              c.label AS class_label
       FROM parent_student ps
       JOIN students s ON s.id = ps.student_id
       JOIN classes c ON c.id = s.class_id
       WHERE ps.parent_user_id = $1
       LIMIT 1`,
      [user.id]
    );
    if (rows[0]) {
      return {
        ...baseUser,
        linkedStudent: {
          id: rows[0].student_id,
          studentCode: rows[0].student_code,
          fullName: `${rows[0].first_name} ${rows[0].middle_name}`.trim(),
          classLabel: rows[0].class_label,
        },
      };
    }
  }

  return baseUser;
}

router.post(
  "/login",
  validate({ body: loginSchema }),
  async (req, res, next) => {
    try {
      const { identifier, password, role } = req.validated.body;

      const { rows } = await query(
        `SELECT u.id, u.email, u.password_hash, u.role, u.full_name, u.avatar_url
         FROM users u
         LEFT JOIN students s ON s.user_id = u.id
         WHERE LOWER(u.email) = LOWER($1)
            OR LOWER(s.student_code) = LOWER($1)
         LIMIT 1`,
        [identifier]
      );

      const user = rows[0];
      if (!user) {
        throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials.");
      }

      if (role && user.role !== role) {
        throw new AppError(
          401,
          "ROLE_MISMATCH",
          `Account is not registered under the ${role} role.`
        );
      }

      const passwordValid = await bcrypt.compare(password, user.password_hash);
      if (!passwordValid) {
        throw new AppError(401, "INVALID_CREDENTIALS", "Invalid credentials.");
      }

      const token = signToken(user);
      const userContext = await loadUserContext(user);

      return res.json({ token, user: userContext });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/register-parent",
  validate({ body: registerParentSchema }),
  async (req, res, next) => {
    try {
      const { fullName, email, password, studentFirstName, studentId } =
        req.validated.body;

      const createdUser = await withTransaction(async (client) => {
        const { rows: studentRows } = await client.query(
          `SELECT id, first_name
           FROM students
           WHERE LOWER(student_code) = LOWER($1)
           LIMIT 1`,
          [studentId]
        );

        const student = studentRows[0];
        if (!student) {
          throw new AppError(
            404,
            "STUDENT_NOT_FOUND",
            `No student found with ID ${studentId}.`
          );
        }

        if (student.first_name.toLowerCase() !== studentFirstName.toLowerCase()) {
          throw new AppError(
            400,
            "STUDENT_VERIFICATION_FAILED",
            "Student first name does not match the provided Student ID."
          );
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const { rows: userRows } = await client.query(
          `INSERT INTO users (email, password_hash, role, full_name)
           VALUES (LOWER($1), $2, 'parent', $3)
           RETURNING id, email, role, full_name, avatar_url`,
          [email, passwordHash, fullName]
        );
        const newUser = userRows[0];

        await client.query(
          `INSERT INTO parent_student (parent_user_id, student_id)
           VALUES ($1, $2)`,
          [newUser.id, student.id]
        );

        return newUser;
      });

      const token = signToken(createdUser);
      const userContext = await loadUserContext(createdUser);
      return res.status(201).json({ token, user: userContext });
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const userContext = await loadUserContext(req.user);
    return res.json({ user: userContext });
  } catch (err) {
    return next(err);
  }
});

router.patch(
  "/password",
  requireAuth,
  validate({ body: updatePasswordSchema }),
  async (req, res, next) => {
    try {
      const passwordHash = await bcrypt.hash(req.validated.body.newPassword, 10);
      await query(
        `UPDATE users
         SET password_hash = $1, updated_at = NOW()
         WHERE id = $2`,
        [passwordHash, req.user.id]
      );
      return res.json({ message: "Password updated successfully." });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
