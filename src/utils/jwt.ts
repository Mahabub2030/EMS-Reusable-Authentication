import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import pool from "../config";

export interface PgJwtPayload extends JwtPayload {
  id: number | string;
  email: string;
  role: string;
}

export const generateToken = (
  payload: object,
  secret: string,
  expiresIn?: string,
): string => {
  return jwt.sign(payload, secret, {
    expiresIn: expiresIn || "1d",
  } as SignOptions);
};

export const verifyToken = (token: string, secretKey: string): PgJwtPayload => {
  return jwt.verify(token, secretKey) as PgJwtPayload;
};

export const verifyTokenAndGetPgUser = async (
  token: string,
  secretKey: string,
) => {
  const decoded = verifyToken(token, secretKey);

  const res = await pool.query(
    `
    SELECT id, email, role, is_verified, is_active, is_deleted
    FROM users
    WHERE id = $1
    LIMIT 1
    `,
    [decoded.id],
  );

  const user = res.rows[0] ?? null;
  if (
    !user ||
    user.is_deleted ||
    user.is_active === "BLOCKED" ||
    user.is_active === "SUSPENDED"
  ) {
    return null;
  }

  return user;
};
