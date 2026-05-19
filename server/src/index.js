import "dotenv/config";
import cors from "cors";
import express from "express";
import healthRouter from "./routes/health.js";

const app = express();
const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  }),
);
app.use(express.json());

app.use("/api", healthRouter);

app.listen(PORT, () => {
  console.log(`RunTrack API listening on port ${PORT}`);
});
