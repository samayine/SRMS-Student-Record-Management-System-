import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../db/pool.js";
import { AppError } from "../utils/errors.js";

/**
 * Verifies the Bearer JWT and attaches the current user record to req.user.
 */
export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHORIZED", "Authentication token is required.");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch {
      throw new AppError(401, "INVALID_TOKEN", "Invalid or expired authentication token.");
    }

    const { rows } = await query(
      `SELECT id, email, role, full_name, avatar_url
       FROM users
       WHERE id = $1`,
      [payload.sub]
    );

    if (rows.length === 0) {
      throw new AppError(401, "UNAUTHORIZED", "User account no longer exists.");
    }

    req.user = rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Restricts route access to users matching one of the allowed roles.
 */
export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, "UNAUTHORIZED", "Authentication required."));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "FORBIDDEN", "You do not have permission to perform this action.")
      );
    }
    return next();
  };
}
