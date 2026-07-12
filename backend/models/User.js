import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["admin", "alumni", "student"],
    default: "student"
  },
  isApproved: {
    type: Boolean,
    default: function () {
      return this.role !== "alumni";
    }
  },
  isBlocked: {
    type: Boolean,
    default: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  avatar: { type: String, default: null }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
