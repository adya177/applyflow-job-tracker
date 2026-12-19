import { Router } from "express";
import mongoose from "mongoose";
import Application, { STATUSES } from "../models/Application.js";
import requireAuth from "../middleware/requireAuth.js";

const router = Router();
const APPLICATION_FIELDS = ["company", "role", "status", "applicationDate", "followUpDate", "jobUrl", "notes"];
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const validUrl = (value) => {
  if (!value) return true;
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol) && Boolean(parsed.hostname);
  } catch {
    return false;
  }
};
const validDate = (value) => value === null || value === "" || (typeof value === "string" && !Number.isNaN(Date.parse(value)));
const validate = (body, partial = false) => {
  const errors = {};
  if (!isRecord(body)) return { form: "Request body must be a JSON object." };
  if (!partial || Object.hasOwn(body, "company")) {
    if (typeof body.company !== "string" || !body.company.trim()) errors.company = "Company is required.";
    else if (body.company.trim().length > 100) errors.company = "Company must be 100 characters or fewer.";
  }
  if (!partial || Object.hasOwn(body, "role")) {
    if (typeof body.role !== "string" || !body.role.trim()) errors.role = "Role is required.";
    else if (body.role.trim().length > 120) errors.role = "Role must be 120 characters or fewer.";
  }
  if (body.status !== undefined && (typeof body.status !== "string" || !STATUSES.includes(body.status))) errors.status = "Choose a valid status.";
  if (body.applicationDate !== undefined && !validDate(body.applicationDate)) errors.applicationDate = "Enter a valid application date.";
  if (body.followUpDate !== undefined && !validDate(body.followUpDate)) errors.followUpDate = "Enter a valid follow-up date.";
  if (body.jobUrl !== undefined && body.jobUrl !== null && body.jobUrl !== "" && (!validUrl(body.jobUrl) || body.jobUrl.length > 500)) errors.jobUrl = "Enter a valid http:// or https:// URL (500 characters or fewer).";
  if (body.notes !== undefined && (typeof body.notes !== "string" || body.notes.length > 3000)) errors.notes = "Details must be 3,000 characters or fewer.";
  if (partial && !APPLICATION_FIELDS.some((field) => Object.hasOwn(body, field))) errors.form = "Provide at least one application field to update.";
  return errors;
};
const applicationFields = (body) => Object.fromEntries(APPLICATION_FIELDS.filter((field) => Object.hasOwn(body, field)).map((field) => [field, body[field]]));
const badId = (id) => !mongoose.isValidObjectId(id);

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const query = { user: req.userId };
    if (req.query.status && STATUSES.includes(req.query.status)) query.status = req.query.status;
    if (req.query.search) {
      const escaped = String(req.query.search).replace(/[.*+?^\x24{}()|[\]\\]/g, "\\$&");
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
    const eligible = total - byStatus.Withdrawn;
    const progressed = eligible - byStatus.Applied - byStatus.Wishlist;
    res.json({ data: { total, byStatus, followUps, responseRate: eligible ? Math.round((progressed / eligible) * 100) : 0 } });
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
    const application = await Application.create({ ...applicationFields(req.body), user: req.userId });
    res.status(201).json({ data: application });
  } catch (error) { next(error); }
});

router.patch("/:id", async (req, res, next) => {
  try {
    if (badId(req.params.id)) return res.status(400).json({ error: { message: "Invalid application ID." } });
    const errors = validate(req.body, true);
    if (Object.keys(errors).length) return res.status(400).json({ error: { message: "Please check the form fields.", fields: errors } });
    const application = await Application.findOneAndUpdate({ _id: req.params.id, user: req.userId }, applicationFields(req.body), { returnDocument: "after", runValidators: true });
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
