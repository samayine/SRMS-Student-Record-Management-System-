import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  getClassExamSchedule,
  getLinkedStudentByParentUserId,
  getStudentGradesWithStats,
  getStudentOverview,
  getStudentPayments,
  getStudentPerformanceNotes,
  getStudentReportCard,
} from "../services/academic.service.js";

const router = Router();
router.use(requireAuth, requireRole("parent"));

const semesterQuerySchema = z.object({
  semester: z.coerce.number().int().min(1).max(2).default(1),
});

router.get("/overview", async (req, res, next) => {
  try {
    const student = await getLinkedStudentByParentUserId(req.user.id);
    const data = await getStudentOverview(student);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get(
  "/grades",
  validate({ query: semesterQuerySchema }),
  async (req, res, next) => {
    try {
      const student = await getLinkedStudentByParentUserId(req.user.id);
      const data = await getStudentGradesWithStats(
        student,
        req.validated.query.semester
      );
      return res.json(data);
    } catch (err) {
      return next(err);
    }
  }
);

router.get("/exams", async (req, res, next) => {
  try {
    const student = await getLinkedStudentByParentUserId(req.user.id);
    const exams = await getClassExamSchedule(student.class_id);
    return res.json({ exams });
  } catch (err) {
    return next(err);
  }
});

router.get("/performance", async (req, res, next) => {
  try {
    const student = await getLinkedStudentByParentUserId(req.user.id);
    const notes = await getStudentPerformanceNotes(student.id);
    return res.json({ notes });
  } catch (err) {
    return next(err);
  }
});

router.get("/payments", async (req, res, next) => {
  try {
    const student = await getLinkedStudentByParentUserId(req.user.id);
    const payments = await getStudentPayments(student.id);
    return res.json({ payments });
  } catch (err) {
    return next(err);
  }
});

router.get("/report-card", async (req, res, next) => {
  try {
    const student = await getLinkedStudentByParentUserId(req.user.id);
    const reportCard = await getStudentReportCard(student);
    return res.json(reportCard);
  } catch (err) {
    return next(err);
  }
});

export default router;
