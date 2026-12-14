import type { RequestHandler } from "express";
import AppError from "../../errorHelpers/AppError";
import httpStatus from "http-status-codes";
import { AuthService } from "./auth.service";

const register: RequestHandler = async (req, res, next) => {
  try {
    const result = await AuthService.register(req.body);

    res.status(httpStatus.CREATED ?? 201).json({
      success: true,
      message: "User Registered Successfully",
      data: result,
    });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    next(error);
  }
};
const login: RequestHandler = async (req, res, next) => {
  try {
    const email = String(req.body?.email || "").trim();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      throw new AppError(
        httpStatus.BAD_REQUEST,
        "Email and password are required",
      );
    }
    // const userTokens = await createUserTokens(user)
  } catch (err) {
    next(err);
  }
};
const logOut = async () => {};

export const AuthController = {
  register,
  login,
  logOut,
};
