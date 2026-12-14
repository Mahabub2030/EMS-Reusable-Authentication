import { Router } from "express";
import { AuthController } from "./auth.controller";

const authRouter = Router();
authRouter.post("/singUp", AuthController.register);
authRouter.post("/login", AuthController.login);
// authRouter.post("/logOut", AuthController.logOut);

export default authRouter;
