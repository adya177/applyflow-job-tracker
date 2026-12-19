import { Router } from "express";
import mongoose from "mongoose";
import Application, { STATUSES } from "../models/Application.js";
import requireAuth from "../middleware/requireAuth.js";

const router = Router();
const validUrl = (value) => !value || /^https?:\/\/.+/.test(value);
const validate = (body, partial = false) => {
  const errors = {};
  if (!partial || body.company !== undefined) {
    if (!body.company?.trim()) errors.company = "Company is required.";
    else if (body.company.trim().length > 100) errors.company = "Company must be 100 characters or fewer.";
  }
  if (!partial || body.role !== undefined) {
    if (!body.role?.trim()) errors.role = "Role is required.";
    else if (body.role.trim().length > 120) errors.role = "Role must be 120 characters or fewer.";
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) errors.status = "Choose a valid status.";
  if (body.jobUrl !== undefined && !validUrl(body.jobUrl)) errors.jobUrl = "URL must start with http:// or https://.";
  return errors;
};
const badId = (id) => !mongoose.isValidObjectId(id);

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const query = { user: req.userId };
    if (req.query.status && STATUSES.includes(req.query.status)) query.status = req.query.status;
    if (req.query.search) {
      const escaped = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.$or = [{ company: { $regex: escaped, $options: "i" } }, { role: { $regex: escaped, $options: "i" } }];
    }
    const applications = await Application.find(query).sort({ createdAt: -1 }).lean();
    res.json({ data: applications });
  } catch (error) { next(error); }
});

router.get("/dashboard", async (req, res, next) => {
  try {
    const [total, grouped, followUps] = await Promise.all([
      Application.countDocuments({ user: req.userId }),
      Application.aggregate([{ $match: { user: new mongoose.Types.ObjectId(req.userId) } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Application.find({ user: req.userId, followUpDate: { $ne: null, $lte: new Date(Date.now() + 7 * 86400000) }, status: { $nin: ["Offer", "Rejected", "Withdrawn"] } }).sort({ followUpDate: 1 }).limit(5).lean()
    ]);
    const byStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    grouped.forEach(({ _id, count }) => { byStatus[_id] = count; });
    res.json({ data: { total, byStatus, followUps, responseRate: total ? Math.round(((total - byStatus.Applied - byStatus.Wishlist) / total) * 100) : 0 } });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ error: { message: "Invalid application ID." } });
    const application = await Application.findOne({ _id: req.params.id, user: req.userId });
    if (!application) return res.status(404).json({ error: { message: "Application not found." } });
    res.json({ data: application });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const errors = validate(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ error: { message: "Please check the form fields.", fields: errors } });
    const application = await Application.create({ ...req.body, user: req.userId });
    res.status(201).json({ data: application });
  } catch (error) { next(error); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ error: { message: "Invalid application ID." } });
    const errors = validate(req.body, true);
    if (Object.keys(errors).length) return res.status(400).json({ error: { message: "Please check the form fields.", fields: errors } });
    const safeUpdates = { ...req.body };
    delete safeUpdates.user;
    const application = await Application.findOneAndUpdate({ _id: req.params.id, user: req.userId }, safeUpdates, { new: true, runValidators: true });
    if (!application) return res.status(404).json({ error: { message: "Application not found." } });
    res.json({ data: application });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ error: { message: "Invalid application ID." } });
    const application = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!application) return res.status(404).json({ error: { message: "Application not found." } });
    res.json({ data: { id: application.id } });
  } catch (error) { next(error); }
});

export default router;
