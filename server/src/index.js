import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import applications from "./routes/applications.js";
import auth from "./routes/auth.js";

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set before starting the API.");
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.get("/", (_req, res) => res.json({ message: "ApplyFlow API is running successfully", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" }));
app.use("/api/auth", auth);
app.use("/api/applications", applications);
app.use((req, res) => res.status(404).json({ error: { message: `Route not found: ${req.method} ${req.path}` } }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === "ValidationError") return res.status(400).json({ error: { message: error.message } });
  res.status(500).json({ error: { message: "Something went wrong. Please try again." } });
});

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/applyflow")
  .then(() => app.listen(port, () => console.log(`ApplyFlow API listening on http://localhost:${port}`)))
  .catch((error) => { console.error("MongoDB connection failed:", error.message); process.exit(1); });
