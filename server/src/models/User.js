import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 24 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  college: { type: String, required: true, trim: true, maxlength: 120 },
  skills: [{ type: String, trim: true, maxlength: 40 }],
  cgpa: { type: Number, required: true, min: 0, max: 10 },
  linkedinUrl: { type: String, required: true, trim: true, maxlength: 300 }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
