import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, "NOT_FOUND", `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Request validation failed.",
        details: err.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
    });
  }

  if (err?.code === "23505") {
    return res.status(409).json({
      error: {
        code: "CONFLICT",
        message: "A record with that unique value already exists.",
      },
    });
  }

  if (err?.code === "23503" || err?.code === "22P02") {
    return res.status(400).json({
      error: {
        code: "INVALID_REFERENCE",
        message: "Invalid identifier or referenced record.",
      },
    });
  }

  if (env.NODE_ENV !== "production" && env.NODE_ENV !== "test") {
    console.error(err);
  }

  return res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "An unexpected server error occurred.",
    },
  });
}
