import type { RequestHandler } from "express";
import AppError from "../../errorHelpers/AppError";
import httpStatus from "http-status-codes";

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
  login,
  logOut,
};
