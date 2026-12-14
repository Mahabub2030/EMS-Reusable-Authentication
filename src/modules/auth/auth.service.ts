import httpStatus from "http-status-codes";

import AppError from "../../errorHelpers/AppError";

import { passwordHelpers } from "../../utils/passwordHelpers";
import pool from "../../config";
import { IUser } from "./auth.interface";
import { jwtHelpers } from "../../utils/jwtHelpers";

const login = async (email: string, password: string) => {
  const isUserExists = await pool.query<IUser>(
    "SELECT * FROM users WHERE email =$1",
    [email],
  );
  const user = isUserExists.rows[0];
  if (
    !user ||
    !passwordHelpers.compareHash(password, user.password as string)
  ) {
    const error = new Error("Invalid Email or Password");
    throw error;
  }

  const token = jwtHelpers.generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  });
  return { user, token };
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
