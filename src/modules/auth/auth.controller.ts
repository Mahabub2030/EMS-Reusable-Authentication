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
    const { email, password } = req.body;

    const { user, token } = await AuthService.login(email, password);

    res.send({
      message: "User Logged in Successfully",
      data: {
        user,
        token,
      },
    });
  } catch (error) {
    res.send({
      message: error instanceof Error ? error.message : "Something went wrong",
      data: error,
    });
  }
};
const logOut: RequestHandler = async (req, res, next) => {
  try {
    const result = await AuthService.logOut();

    const isProduction = process.env.NODE_ENV === "production";
    const cookieOptions = {
      httpOnly: true,
      sameSite: isProduction ? ("none" as const) : ("lax" as const),
      secure: isProduction,
      path: "/",
    };

    res.clearCookie("refreshToken", cookieOptions);
    res.clearCookie("accessToken", cookieOptions);

    res.status(httpStatus.OK ?? 200).json({
      success: true,
      message: "Logged out successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const AuthController = {
  register,
  login,
  logOut,
};
