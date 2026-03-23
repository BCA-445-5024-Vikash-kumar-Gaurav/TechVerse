import mongoose from "mongoose";

const BlogLikeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    blog: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
  },
  { timestamps: true }
);

BlogLikeSchema.index({ blog: 1, user: 1 }, { unique: true });

export default mongoose.models.BlogLike ||
  mongoose.model("BlogLike", BlogLikeSchema);
