// import jwt, { JwtPayload } from "jsonwebtoken";
// import config from "../config/config";

// const generateToken = (payload: JwtPayload) => {
//   return jwt.sign(payload, config.jwt_secret as string, {
//     expiresIn: "1d",
//   });
// };

// const verifyToken = (token: string) => {
//   return jwt.verify(token, config.jwt_secret as string);
// };

// export const jwtHelpers = { generateToken, verifyToken };
import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import pool from "../config";
import config from "../config/config";

export interface PgJwtPayload extends JwtPayload {
  id: number | string;
  email: string;
  role: string;
}

const resolveSecret = (secret?: string): string => {
  const key = (secret || config.jwt_secret || "").trim();
  if (!key) {
    throw new Error(
      "JWT secret key is missing. Set JWT_SECRET in your environment.",
    );
  }
  return key;
};

export const generateToken = (
  payload: object,
  secret?: string,
  expiresIn: SignOptions["expiresIn"] = "1d",
): string => {
  const key = resolveSecret(secret);
  return jwt.sign(payload, key, { expiresIn });
};

export const verifyToken = (
  token: string,
  secretKey?: string,
): PgJwtPayload => {
  const key = resolveSecret(secretKey);
  return jwt.verify(token, key) as PgJwtPayload;
};

export const verifyTokenAndGetPgUser = async (
  token: string,
  secretKey?: string,
) => {
  const decoded = verifyToken(token, secretKey);

  const res = await pool.query(
    `
    SELECT id, email, role, is_verified, is_active
    FROM users
    WHERE id = $1
    LIMIT 1
    `,
    [decoded.id],
  );

  const user = res.rows[0] ?? null;
  if (!user || user.is_active === false) {
    return null;
  }

  return user;
};

export const jwtHelpers = {
  generateToken,
  verifyToken,
  verifyTokenAndGetPgUser,
};
