import { Router } from "express";
import { query } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/classes", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, grade_level AS "gradeLevel", section, label
       FROM classes
       ORDER BY grade_level ASC, section ASC`
    );
    return res.json({ classes: rows });
  } catch (err) {
    return next(err);
  }
});

router.get("/subjects", async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, name, code
       FROM subjects
       ORDER BY name ASC`
    );
    return res.json({ subjects: rows });
  } catch (err) {
    return next(err);
  }
});

export default router;
