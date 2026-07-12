import mongoose from "mongoose";

const storySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  title: String,
  excerpt: String,
  content: String
}, { timestamps: true });

export default mongoose.model("Story", storySchema);
