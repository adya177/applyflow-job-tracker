import mongoose from "mongoose";

export const STATUSES = ["Wishlist", "Applied", "Interviewing", "Offer", "Rejected", "Withdrawn"];

const applicationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  status: { type: String, enum: STATUSES, default: "Applied" },
  applicationDate: { type: Date, default: Date.now },
  followUpDate: { type: Date, default: null },
  jobUrl: { type: String, trim: true, default: "", maxlength: 500 },
  notes: { type: String, trim: true, default: "", maxlength: 3000 }
}, { timestamps: true });

export default mongoose.model("Application", applicationSchema);
