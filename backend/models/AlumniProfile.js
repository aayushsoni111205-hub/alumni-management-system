import mongoose from "mongoose";

const alumniProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  phone: String,
  location: String,
  graduationYear: Number,
  degree: String,
  department: String,
  company: String,
  jobTitle: String,
  experience: Number,
  skills: [String],
  linkedin: String,
  bio: String,
  achievements: [String]
}, { timestamps: true });

export default mongoose.model("AlumniProfile", alumniProfileSchema);
