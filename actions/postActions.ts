"use server";

import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createPost(formData: FormData) {
  await connectDB();

  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const imageUrl = formData.get("imageUrl") as string;

  // simple slug generator
  const slug = title
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");

  await Post.create({
    title,
    content,
    slug,
    imageUrl
  });

  // refresh blog page cache
  revalidatePath("/blog");

  // redirect after creation
  redirect("/blog");
}