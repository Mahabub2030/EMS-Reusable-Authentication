import { NextFunction, Request, Response } from "express";
import AppError from "../errorHelpers/AppError";

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const appError = err instanceof AppError ? err : AppError.fromPgError(err);

  res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    ...(process.env.NODE_ENV !== "production" && appError.code
      ? { code: appError.code }
      : {}),
  });
};
