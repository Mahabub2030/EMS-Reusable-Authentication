import pool from "../../config";
import { IUser } from "./auth.interface";

const login = async (email: string, password: string) => {
  const isUserExist = await pool.query<IUser>(
    "SELECT * FROM users WHERE email =$1",
    [email],
  );
  const user = isUserExist.rows[0];

  if (!user) {
    throw new Error("Invalid email or password");
  }
  return user;
};

const logOut = async () => {};

export const AuthService = {
  login,
  logOut,
};
