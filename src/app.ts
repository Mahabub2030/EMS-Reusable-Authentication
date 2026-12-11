import express from "express";
import cors from "cors";
import routes from "./routes/routes";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// router
app.use("/api/v1", routes);

app.get("/", (req, res) => {
  res.status(200).json({ success: true, message: "Ems API is running" });
});

export default app;
