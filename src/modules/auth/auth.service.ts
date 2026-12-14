import bcrypt from "bcryptjs";
import httpStatus from "http-status-codes";
import pool from "../../config";
import AppError from "../../errorHelpers/AppError";
import { createUserTokens } from "../../utils/userToken";
import { IUser } from "./auth.interface";
import { passwordHelpers } from "../../utils/passwordHelpers";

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

const ALLOWED_ROLES = [
  "super_admin",
  "admin",
  "hr_manager",
  "employee",
] as const;
type AllowedRole = (typeof ALLOWED_ROLES)[number];

const register = async (payload: IUser & { full_name?: string }) => {
  const fullName = (payload.full_name ?? payload.name ?? "").trim();
  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password;

  if (!fullName) {
    throw new AppError(httpStatus.BAD_REQUEST, "Full name is required");
  }

  if (!email) {
    throw new AppError(httpStatus.BAD_REQUEST, "Email is required");
  }

  if (!password) {
    throw new AppError(httpStatus.BAD_REQUEST, "Password is required");
  }

  const safeRole: AllowedRole =
    payload.role && (ALLOWED_ROLES as readonly string[]).includes(payload.role)
      ? (payload.role as AllowedRole)
      : "employee";

  const hashedPassword = await passwordHelpers.hashPassword(password);

  const result = await pool.query(
    `INSERT INTO users (full_name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, full_name, email, role, is_verified, is_active, created_at`,
    [fullName, email, hashedPassword, safeRole],
  );

  return result.rows[0];
};

export const AuthService = {
  register,
  login,
  logOut,
};
