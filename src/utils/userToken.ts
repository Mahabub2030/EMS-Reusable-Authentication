import config from "../config/config";
import { generateToken } from "./jwt";

export interface PgTokenUser {
  id: number | string;
  email: string;
  role: string;
}

export const createUserTokens = (user: PgTokenUser) => {
  const tokenPayload = {
    email: user.email,
    role: user.role,
    id: user.id,
  };

  const accessToken = generateToken(
    tokenPayload,
    config.jwt_secret as string,
    config.jwt_expires_in as string,
  );

  const refreshToken = generateToken(
    tokenPayload,
    config.jwt_refresh_secret as string,
    config.jwt_expiration_in as string,
  );

  return {
    accessToken,
    refreshToken,
  };
};
