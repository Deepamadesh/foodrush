import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/errors.js";
import { sendError } from "../utils/response.js";
import { env } from "../config/env.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.code, err.details);
  }

  // Never leak stack traces or internal DB details in production
  if (env.NODE_ENV !== "production") {
    console.error("[Error]", err);
  }

  return sendError(res, "An unexpected server error occurred", 500, "INTERNAL_ERROR");
};
