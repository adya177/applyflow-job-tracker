import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Application from "../models/Application.js";
import requireAuth from "../middleware/requireAuth.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const linkedinPattern = /^https:\/\/(www\.)?linkedin\.com\//i;
const safeUser = (user) => ({ id: user.id, name: user.name, username: user.username, email: user.email, college: user.college, skills: user.skills, cgpa: user.cgpa, linkedinUrl: user.linkedinUrl, createdAt: user.createdAt });
const makeToken = (user) => jwt.sign({ sub: user.id }, process.env.JWT_SECRET || "local-development-secret-change-this", { expiresIn: "7d" });

router.post("/signup", async (req, res, next) => {
  try {
    let { name, username, email, password, college, skills, cgpa, linkedinUrl } = req.body;
    name = String(name || "").trim(); username = String(username || "").trim().toLowerCase(); email = String(email || "").trim().toLowerCase(); college = String(college || "").trim(); linkedinUrl = String(linkedinUrl || "").trim();
    const errors = {};
    if (!name) errors.name = "Enter your name.";
    if (!/^[a-z0-9_]{3,24}$/.test(username)) errors.username = "Use 3–24 letters, numbers, or underscores.";
    if (!emailPattern.test(email)) errors.email = "Enter a valid email address.";
    if (typeof password !== "string" || password.length < 8) errors.password = "Use at least 8 characters.";
    if (!college) errors.college = "Enter your college.";
    if (!Array.isArray(skills) || !skills.length || skills.some((skill) => !String(skill).trim())) errors.skills = "Add at least one skill.";
    if (cgpa === "" || cgpa === null || cgpa === undefined || !Number.isFinite(Number(cgpa)) || Number(cgpa) < 0 || Number(cgpa) > 10) errors.cgpa = "Enter a CGPA from 0 to 10.";
    if (!linkedinPattern.test(linkedinUrl)) errors.linkedinUrl = "Enter your LinkedIn profile URL (https://linkedin.com/...).";
    if (Object.keys(errors).length) return res.status(400).json({ error: { message: "Please check your details.", fields: errors } });

    const duplicate = await User.findOne({ $or: [{ username }, { email }] });
    if (duplicate) return res.status(409).json({ error: { message: duplicate.username === username ? "That username is already taken." : "An account with this email already exists." } });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, username, email, passwordHash, college, skills: [...new Set(skills.map((skill) => String(skill).trim()).filter(Boolean))], cgpa: Number(cgpa), linkedinUrl });
    res.status(201).json({ data: { token: makeToken(user), user: safeUser(user) } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ error: { message: "That username or email is already registered." } });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim().toLowerCase();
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
