import bcrypt from "bcryptjs";
import httpStatus from "http-status-codes";
import pool from "../../config";
import AppError from "../../errorHelpers/AppError";
import { createUserTokens } from "../../utils/userToken";
import { IUser } from "./auth.interface";

const login = async (email: string, password: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const isUserExist = await pool.query<IUser>(
    `
    SELECT
      id,
      COALESCE(full_name, username) AS name,
      email,
      password,
      role,
      is_verified,
      is_active,
      is_deleted
    FROM users
    WHERE email = $1
    LIMIT 1
    `,
    [normalizedEmail],
  );

  const user = isUserExist.rows[0];
  if (!user || !user.password) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  if (user.is_deleted) {
    throw new AppError(httpStatus.FORBIDDEN, "Your account is deleted");
  }

  if (user.is_active === "BLOCKED" || user.is_active === "SUSPENDED") {
    throw new AppError(
      httpStatus.FORBIDDEN,
      `Your account is ${user.is_active}`,
    );
  }

  const isPasswordMatch = await bcrypt.compare(password, user.password);
  if (!isPasswordMatch) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
  }

  const tokens = createUserTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  const { password: _password, ...safeUser } = user;

  return {
    user: safeUser,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};

const logOut = async () => {
  return { loggedOut: true };
};

export const AuthService = {
  login,
  logOut,
};
