import type { RequestHandler } from "express";
import { AuthService } from "./auth.service";

const login: RequestHandler = async (req, res) => {
  const { email, password } = req.body;
  const user = await AuthService.login(email, password);
  res.send({
    message: "User Logged in Successfully",
    data: {
      user,
    },
  });
};
const logOut = async () => {};

export const AuthController = {
  login,
  logOut
};
