import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export default function requireAuth(req, res, next) {
  const token = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.slice(7) : "";
  if (!token) return res.status(401).json({ error: { message: "Please log in to continue." } });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "local-development-secret-change-this");
    if (!mongoose.isValidObjectId(payload.sub)) throw new Error("Invalid session");
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: { message: "Your session expired. Please log in again." } });
  }
}
