export interface PgErrorLike {
  code?: string;
  detail?: string;
  constraint?: string;
  message?: string;
}

class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly code?: string;

  constructor(
    statusCode: number,
    message: string,
    stack = "",
    code?: string,
    isOperational = true,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    if (code) {
      this.code = code;
    }

    Object.setPrototypeOf(this, new.target.prototype);

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  static fromPgError(
    err: unknown,
    fallbackMessage = "Database operation failed",
  ): AppError {
    if (err instanceof AppError) {
      return err;
    }

    const pgErr = (err && typeof err === "object" ? err : {}) as PgErrorLike;

    switch (pgErr.code) {
      case "23505": // unique_violation
        return new AppError(
          409,
          "Duplicate record already exists",
          "",
          pgErr.code,
        );
      case "23503": // foreign_key_violation
        return new AppError(
          400,
          "Referenced record does not exist",
          "",
          pgErr.code,
        );
      case "23502": // not_null_violation
        return new AppError(
          400,
          "Missing required database field",
          "",
          pgErr.code,
        );
      case "22P02": // invalid_text_representation (e.g., bad UUID/integer syntax)
        return new AppError(400, "Invalid input syntax", "", pgErr.code);
      case "40001": // serialization_failure
      case "40P01": // deadlock_detected
        return new AppError(
          409,
          "Transaction conflict, please retry",
          "",
          pgErr.code,
        );
      default:
        return new AppError(500, fallbackMessage, "", pgErr.code, false);
    }
  }
}

export default AppError;
