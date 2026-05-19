import cors from "cors";
import express from "express";
import authRouter from "./routes/auth.js";
import healthRouter from "./routes/health.js";
import runsRouter from "./routes/runs.js";

const app = express();
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  }),
);
app.use(express.json());

app.use("/api", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/runs", runsRouter);

app.use((err, _req, res, _next) => {
  console.error("Unhandled server error:", err);
  return res.status(500).json({
    error: err?.message || "Internal server error",
  });
});

export default app;
