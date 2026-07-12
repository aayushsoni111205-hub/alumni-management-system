import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  title: String,
  description: String,
  date: Date,
  location: String,
  category: String,
  capacity: Number,
  audience: {
    type: String,
    enum: ["all", "alumni", "student"],
    default: "all"
  },
  createdBy: mongoose.Schema.Types.ObjectId
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
