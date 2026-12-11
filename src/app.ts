import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.routes";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Ems API is running" });
});

app.use("/api/v1/auth", authRouter);

export default app;
