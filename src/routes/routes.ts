import { Router } from "express";
import authRouter from "../modules/auth/auth.routes";

const routes = Router();
routes.use("/auth", authRouter);
// routes.use("/users", userRouter);

export default routes;
