import pool from "../../config";
import { createUserTokens } from "../../utils/userToken";
import { IUser } from "./auth.interface";

const login = async (email: string, password: string) => {
  const isUserExist = await pool.query<IUser>(
    `
    SELECT id, name, email, password, role, is_verified, is_active, is_deleted
    FROM users
    WHERE email = $1
    LIMIT 1
    `,
    [email],
  );
  const user = isUserExist.rows[0];

  if (!user) {
    throw new Error("Invalid email or password");
  }
  const tokens = createUserTokens({
    id: user.id,
    email: user.email,
    role: user.role,
  });

  // return user
  // accessToken: tokens.accessToken,
  //  refreshToken: tokens.refreshToken,
  // };
};

const logOut = async () => {};

export const AuthService = {
  login,
  logOut,
};
