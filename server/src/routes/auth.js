import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Application from "../models/Application.js";
import requireAuth from "../middleware/requireAuth.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const linkedinPattern = /^https:\/\/(www\.)?linkedin\.com\//i;
const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const trimString = (value) => typeof value === "string" ? value.trim() : "";
const safeUser = (user) => ({ id: user.id, name: user.name, username: user.username, email: user.email, college: user.college, skills: user.skills, cgpa: user.cgpa, linkedinUrl: user.linkedinUrl, createdAt: user.createdAt });
const makeToken = (user) => jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/signup", async (req, res, next) => {
  try {
    if (!isRecord(req.body)) return res.status(400).json({ error: { message: "Request body must be a JSON object." } });
    let { name, username, email, password, college, skills, cgpa, linkedinUrl } = req.body;
    name = trimString(name); username = trimString(username).toLowerCase(); email = trimString(email).toLowerCase(); college = trimString(college); linkedinUrl = trimString(linkedinUrl);
    const errors = {};
    if (!name) errors.name = "Enter your name.";
    else if (name.length > 100) errors.name = "Name must be 100 characters or fewer.";
    if (!/^[a-z0-9_]{3,24}$/.test(username)) errors.username = "Use 3–24 letters, numbers, or underscores.";
    if (email.length > 254 || !emailPattern.test(email)) errors.email = "Enter a valid email address (254 characters or fewer).";
    if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) errors.password = "Use at least 8 characters and no more than 72 UTF-8 bytes.";
    if (!college) errors.college = "Enter your college.";
    else if (college.length > 120) errors.college = "College must be 120 characters or fewer.";
    if (!Array.isArray(skills) || !skills.length || skills.some((skill) => typeof skill !== "string" || !skill.trim() || skill.trim().length > 40)) errors.skills = "Add at least one skill (40 characters or fewer each).";
    if (cgpa === "" || cgpa === null || cgpa === undefined || !Number.isFinite(Number(cgpa)) || Number(cgpa) < 0 || Number(cgpa) > 10) errors.cgpa = "Enter a CGPA from 0 to 10.";
    if (linkedinUrl.length > 300 || !linkedinPattern.test(linkedinUrl)) errors.linkedinUrl = "Enter a valid LinkedIn profile URL (300 characters or fewer).";
    if (Object.keys(errors).length) return res.status(400).json({ error: { message: "Please check your details.", fields: errors } });

    const duplicate = await User.findOne({ $or: [{ username }, { email }] });
    if (duplicate) return res.status(409).json({ error: { message: duplicate.username === username ? "That username is already taken." : "An account with this email already exists." } });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, username, email, passwordHash, college, skills: [...new Set(skills.map((skill) => skill.trim()))], cgpa: Number(cgpa), linkedinUrl });
    res.status(201).json({ data: { token: makeToken(user), user: safeUser(user) } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: { message: "That username or email is already registered." } });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    if (!isRecord(req.body)) return res.status(400).json({ error: { message: "Request body must be a JSON object." } });
    const username = trimString(req.body.username).toLowerCase();
    const password = req.body.password;
    if (!username || typeof password !== "string" || !password) return res.status(400).json({ error: { message: "Enter your username and password." } });
    const user = await User.findOne({ username }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ error: { message: "The username or password is incorrect." } });
    res.json({ data: { token: makeToken(user), user: safeUser(user) } });
  } catch (error) { next(error); }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ error: { message: "Account not found. Please sign up again." } });
    res.json({ data: safeUser(user) });
  } catch (error) { next(error); }
});

router.get("/profile", requireAuth, async (req, res, next) => {
  try {
    const [user, applications] = await Promise.all([User.findById(req.userId), Application.find({ user: req.userId }).sort({ applicationDate: -1 }).lean()]);
    if (!user) return res.status(401).json({ error: { message: "Account not found." } });
    res.json({ data: { user: safeUser(user), applications } });
  } catch (error) { next(error); }
});

export default router;
