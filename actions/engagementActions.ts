"use server";

import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import BlogLike from "@/models/BlogLike";
import CommentLike from "@/models/CommentLike";
import Comment from "@/models/Comment";
import BlogView from "@/models/BlogView";
import { getUserIdSafe } from "@/actions/authActions";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import mongoose from "mongoose";

const ANON_VIEWER_COOKIE = "blogViewerId";
const ANON_MAX_AGE_SEC = 60 * 60 * 24 * 400; // ~400 days

export type PostEngagement = {
  likeCount: number;
  viewCount: number;
  likedByMe: boolean;
};

async function getViewerKey(): Promise<string> {
  const userId = await getUserIdSafe();
  if (userId) return `u:${userId}`;

  const cookieStore = await cookies();
  let anon = cookieStore.get(ANON_VIEWER_COOKIE)?.value?.trim();
  if (!anon || anon.length < 8) {
    anon = crypto.randomUUID();
    cookieStore.set(ANON_VIEWER_COOKIE, anon, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: ANON_MAX_AGE_SEC,
      path: "/",
    });
  }
  return `a:${anon}`;
}

/** Counts unique viewers (signed-in or per-browser anonymous id). */
export async function recordBlogView(slug: string): Promise<{ viewCount: number }> {
  await connectDB();
  const post = await Post.findOne({ slug }).select("_id");
  if (!post) return { viewCount: 0 };

  const viewerKey = await getViewerKey();

  try {
    await BlogView.create({ post: post._id, viewerKey });
  } catch (e: unknown) {
    const code = (e as { code?: number })?.code;
    if (code !== 11000) console.error(e);
  }

  const viewCount = await BlogView.countDocuments({ post: post._id });
  return { viewCount };
}

export async function getPostEngagement(slug: string): Promise<PostEngagement | null> {
  await connectDB();
  const post = await Post.findOne({ slug }).select("_id");
  if (!post) return null;

  const userId = await getUserIdSafe();
  const [likeCount, viewCount, liked] = await Promise.all([
    BlogLike.countDocuments({ blog: post._id }),
    BlogView.countDocuments({ post: post._id }),
    userId
      ? BlogLike.findOne({ blog: post._id, user: userId }).select("_id").lean()
      : Promise.resolve(null),
  ]);

  return {
    likeCount,
    viewCount,
    likedByMe: Boolean(liked),
  };
}

export async function toggleBlogLike(
  slug: string
): Promise<
  | { ok: true; liked: boolean; likeCount: number }
  | { ok: false; error: string }
> {
  const userId = await getUserIdSafe();
  if (!userId) {
    return { ok: false, error: "Sign in to like posts." };
  }

  await connectDB();
  const post = await Post.findOne({ slug }).select("_id");
  if (!post) {
    return { ok: false, error: "Post not found." };
  }

  const existing = await BlogLike.findOneAndDelete({
    blog: post._id,
    user: userId,
  });

  if (existing) {
    const likeCount = await BlogLike.countDocuments({ blog: post._id });
    revalidatePath(`/blog/${slug}`);
    revalidatePath("/blog");
    return { ok: true, liked: false, likeCount };
  }

  await BlogLike.create({ blog: post._id, user: userId });
  const likeCount = await BlogLike.countDocuments({ blog: post._id });
  revalidatePath(`/blog/${slug}`);
  revalidatePath("/blog");
  return { ok: true, liked: true, likeCount };
}

export async function toggleCommentLike(
  commentId: string
): Promise<
  | { ok: true; liked: boolean; likeCount: number; slug: string }
  | { ok: false; error: string }
> {
  const userId = await getUserIdSafe();
  if (!userId) {
    return { ok: false, error: "Sign in to like comments." };
  }

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    return { ok: false, error: "Invalid comment." };
  }

  await connectDB();
  const comment = await Comment.findById(commentId).select("post").lean();

  if (!comment?.post) {
    return { ok: false, error: "Comment not found." };
  }

  const post = await Post.findById(comment.post).select("slug").lean();
  const slug =
    post && typeof (post as { slug?: string }).slug === "string"
      ? (post as { slug: string }).slug
      : null;
  if (!slug) {
    return { ok: false, error: "Could not resolve post." };
  }

  const existing = await CommentLike.findOneAndDelete({
    comment: commentId,
    user: userId,
  });

  if (existing) {
    const likeCount = await CommentLike.countDocuments({ comment: commentId });
    revalidatePath(`/blog/${slug}`);
    return { ok: true, liked: false, likeCount, slug };
  }

  await CommentLike.create({ comment: commentId, user: userId });
  const likeCount = await CommentLike.countDocuments({ comment: commentId });
  revalidatePath(`/blog/${slug}`);
  return { ok: true, liked: true, likeCount, slug };
}

type IdLike = mongoose.Types.ObjectId | string;

export async function getBlogListEngagement(postIds: IdLike[]): Promise<{
  likes: Record<string, number>;
  views: Record<string, number>;
}> {
  if (postIds.length === 0) return { likes: {}, views: {} };

  await connectDB();
  const oids = postIds.map((id) =>
    typeof id === "string" ? new mongoose.Types.ObjectId(id) : id
  );

  const [likeAgg, viewAgg] = await Promise.all([
    BlogLike.aggregate<{ _id: mongoose.Types.ObjectId; n: number }>([
      { $match: { blog: { $in: oids } } },
      { $group: { _id: "$blog", n: { $sum: 1 } } },
    ]),
    BlogView.aggregate<{ _id: mongoose.Types.ObjectId; n: number }>([
      { $match: { post: { $in: oids } } },
      { $group: { _id: "$post", n: { $sum: 1 } } },
    ]),
  ]);

  const likes: Record<string, number> = {};
  for (const row of likeAgg) {
    likes[String(row._id)] = row.n;
  }
  const views: Record<string, number> = {};
  for (const row of viewAgg) {
    views[String(row._id)] = row.n;
  }

  return { likes, views };
}
