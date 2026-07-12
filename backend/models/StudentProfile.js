import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  studentId: String,
  phone: String,
  location: String,
  department: String,
  course: String,
  graduationYear: Number,
  skills: [String],
  interests: [String],
  bio: String
}, { timestamps: true });

export default mongoose.model("StudentProfile", studentProfileSchema);
