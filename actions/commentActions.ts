"use server";

import { connectDB } from "@/lib/mongoose";
import Comment from "@/models/Comment";
import CommentLike from "@/models/CommentLike";
import Post from "@/models/Post";
import User from "@/models/User";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

export type CommentItem = {
  id: string;
  content: string;
  createdAt: string;
  authorName: string;
  /** Public profile image URL; null → show initials fallback */
  authorAvatarUrl: string | null;
  likeCount: number;
  likedByMe: boolean;
};

type AddCommentState = {
  error?: string;
  success?: string;
};

async function getAuthUserIdFromCookie(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken");
    if (!token?.value) return null;
    const decoded = jwt.verify(token.value, process.env.JWT_SECRET!) as { id: string };
    return decoded.id;
  } catch {
    return null;
  }
}

/** Comments for a post, oldest → newest (sorted by createdAt ascending). */
export async function getCommentsBySlug(slug: string): Promise<CommentItem[]> {
  await connectDB();
  const post = await Post.findOne({ slug }).select("_id");
  if (!post) return [];

  const comments = await Comment.find({ post: post._id })
    .sort({ createdAt: 1 })
    .populate("user", "name profilePicture")
    .lean();

  const ids = comments.map((c) => String((c as { _id: unknown })._id));
  const commentOids = ids.map((id) => new mongoose.Types.ObjectId(id));
  const userId = await getAuthUserIdFromCookie();

  const [countAgg, myLikes] = await Promise.all([
    commentOids.length
      ? CommentLike.aggregate<{ _id: unknown; n: number }>([
          { $match: { comment: { $in: commentOids } } },
          { $group: { _id: "$comment", n: { $sum: 1 } } },
        ])
      : Promise.resolve([]),
    userId && commentOids.length
      ? CommentLike.find({
          comment: { $in: commentOids },
          user: userId,
        })
          .select("comment")
          .lean()
      : Promise.resolve([]),
  ]);

  const countById = new Map<string, number>();
  for (const row of countAgg) {
    countById.set(String(row._id), row.n);
  }
  const likedSet = new Set(
    (myLikes as { comment?: unknown }[]).map((x) => String(x.comment))
  );

  return comments.map((c) => {
    const doc = c as {
      _id: unknown;
      content?: string;
      createdAt?: Date;
      user?: { name?: string; profilePicture?: string | null } | null;
    };
    const cid = String(doc._id);
    const pic = doc.user?.profilePicture?.trim();
    return {
      id: cid,
      content: doc.content ?? "",
      createdAt: (doc.createdAt ?? new Date()).toISOString(),
      authorName: doc.user?.name?.trim() || "Member",
      authorAvatarUrl: pic && pic.length > 0 ? pic : null,
      likeCount: countById.get(cid) ?? 0,
      likedByMe: likedSet.has(cid),
    };
  });
}

/** Logged-in user row for the comment composer (avatar + display name). */
export async function getCommentComposerUser(): Promise<{
  name: string;
  avatarUrl: string | null;
} | null> {
  const id = await getAuthUserIdFromCookie();
  if (!id) return null;
  await connectDB();
  const u = await User.findById(id).select("name profilePicture").lean();
  if (!u) {
    return { name: "You", avatarUrl: null };
  }
  const doc = u as { name?: string; profilePicture?: string | null };
  const pic = doc.profilePicture?.trim();
  return {
    name: doc.name?.trim() || "You",
    avatarUrl: pic && pic.length > 0 ? pic : null,
  };
}

export async function addComment(
  _prevState: AddCommentState,
  formData: FormData
): Promise<AddCommentState> {
  const slug = formData.get("slug");
  const content = formData.get("content");

  if (typeof slug !== "string" || typeof content !== "string") {
    return { error: "Invalid form submission." };
  }

  const trimmed = content.trim();
  if (!trimmed) {
    return { error: "Please write a comment." };
  }
  if (trimmed.length > 5000) {
    return { error: "Comment is too long (max 5000 characters)." };
  }

  const userId = await getAuthUserIdFromCookie();
  if (!userId) {
    return { error: "Sign in to post a comment." };
  }

  try {
    await connectDB();
    const post = await Post.findOne({ slug });
    if (!post) {
      return { error: "This post could not be found." };
    }

    await Comment.create({
      post: post._id,
      user: userId,
      content: trimmed,
    });

    revalidatePath(`/blog/${slug}`);
    return { success: "Comment posted." };
  } catch (e) {
    console.error(e);
    return { error: "Could not save your comment. Try again." };
  }
}
