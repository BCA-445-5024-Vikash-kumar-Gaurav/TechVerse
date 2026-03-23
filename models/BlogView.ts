import mongoose from "mongoose";

const BlogViewSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: "Post", required: true },
    /** `u:<userId>` for signed-in viewers, `a:<anonymousId>` from cookie otherwise */
    viewerKey: { type: String, required: true },
  },
  { timestamps: true }
);

BlogViewSchema.index({ post: 1, viewerKey: 1 }, { unique: true });

export default mongoose.models.BlogView ||
  mongoose.model("BlogView", BlogViewSchema);
