import { createHash, timingSafeEqual } from "crypto";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";

function verifyApiToken(provided: string, expected: string | undefined): boolean {
  if (!expected || expected.length === 0) return false;
  const a = createHash("sha256").update(provided, "utf8").digest();
  const b = createHash("sha256").update(expected, "utf8").digest();
  return timingSafeEqual(a, b);
}

function slugFromTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/ /g, "-")
    .replace(/[^\w-]+/g, "");
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = base || "post";
  let n = 0;
  for (;;) {
    const exists = await Post.exists({ slug });
    if (!exists) return slug;
    n += 1;
    slug = `${base}-${n}`;
  }
}

type Body = {
  token?: unknown;
  title?: unknown;
  content?: unknown;
  imageUrl?: unknown;
  slug?: unknown;
};

export async function POST(request: Request) {
  const secret = process.env.BLOG_API_TOKEN;
  const authorId = process.env.BLOG_API_AUTHOR_ID;

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const provided =
    typeof body.token === "string" ? body.token : "";
  if (!verifyApiToken(provided, secret)) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!authorId || !mongoose.Types.ObjectId.isValid(authorId)) {
    return Response.json(
      { error: "Server is not configured for API blog creation." },
      { status: 500 }
    );
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
  const slugOverride =
    typeof body.slug === "string" ? body.slug.trim().toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "") : "";

  if (!title) {
    return Response.json({ error: "title is required." }, { status: 400 });
  }
  if (!content) {
    return Response.json({ error: "content is required." }, { status: 400 });
  }
  if (!imageUrl) {
    return Response.json({ error: "imageUrl is required." }, { status: 400 });
  }

  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== "https:") {
      return Response.json(
        { error: "imageUrl must use https." },
        { status: 400 }
      );
    }
  } catch {
    return Response.json({ error: "imageUrl must be a valid URL." }, { status: 400 });
  }

  const baseSlug = slugOverride || slugFromTitle(title);
  await connectDB();
  const slug = await uniqueSlug(baseSlug);

  try {
    const doc = await Post.create({
      title,
      content,
      slug,
      imageUrl,
      author: new mongoose.Types.ObjectId(authorId),
    });

    revalidatePath("/blog");

    return Response.json(
      {
        ok: true,
        id: String(doc._id),
        slug: doc.slug,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return Response.json(
      { error: "Could not create post." },
      { status: 500 }
    );
  }
}
