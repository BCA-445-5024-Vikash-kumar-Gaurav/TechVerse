"use server";

import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import { getUserIdSafe } from "@/actions/authActions";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type CreatePostState = { error?: string };

export async function createPost(
  _prev: CreatePostState | undefined,
  formData: FormData
): Promise<CreatePostState> {
  const userId = await getUserIdSafe();
  if (!userId) {
    redirect("/signin");
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const imageUrl = String(formData.get("imageUrl") ?? "").trim();

  if (!title) {
    return { error: "Title is required." };
  }
  if (!content) {
    return { error: "Content is required." };
  }
  if (!imageUrl) {
    return { error: "Featured image is required — paste a link or upload an image." };
  }

  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== "https:") {
      return { error: "Image link must use https." };
    }
  } catch {
    return { error: "Enter a valid image link or upload an image." };
  }

  await connectDB();

  const slug = title
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");

  await Post.create({
    title,
    content,
    slug,
    imageUrl,
    author: userId,
  });

  revalidatePath("/blog");
  redirect("/blog");
}