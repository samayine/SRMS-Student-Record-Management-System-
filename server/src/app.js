import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { query } from "./db/pool.js";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import teacherRoutes from "./routes/teacher.routes.js";
import studentRoutes from "./routes/student.routes.js";
import parentRoutes from "./routes/parent.routes.js";
import referenceRoutes from "./routes/reference.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

if (env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.NODE_ENV === "test" ? 1000 : 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.get("/api/v1/health", async (_req, res, next) => {
  try {
    await query("SELECT 1");
    return res.json({ status: "ok", database: "connected" });
  } catch (err) {
    return next(err);
  }
});

app.use("/api/v1/auth", authLimiter, authRoutes);
app.use("/api/v1/reference", referenceRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/teacher", teacherRoutes);
app.use("/api/v1/student", studentRoutes);
app.use("/api/v1/parent", parentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
