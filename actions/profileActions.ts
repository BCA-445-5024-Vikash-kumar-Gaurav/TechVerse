"use server";

import { v2 as cloudinary } from "cloudinary";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongoose";
import User from "@/models/User";
import { getUserIdSafe } from "@/actions/authActions";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const MAX_FEATURED_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export type AvatarUploadSigResult =
  | {
      ok: true;
      cloudName: string;
      apiKey: string;
      timestamp: number;
      signature: string;
      folder: string;
      uploadUrl: string;
    }
  | { ok: false; error: string };

async function getSignedImageUploadParams(
  folder: string,
  maxBytes: number,
  fileSize: number,
  contentType: string,
  signInMessage: string
): Promise<AvatarUploadSigResult> {
  const userId = await getUserIdSafe();
  if (!userId) {
    return { ok: false, error: signInMessage };
  }

  if (!Number.isFinite(fileSize) || fileSize < 1) {
    return { ok: false, error: "Invalid file." };
  }
  if (fileSize > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    return { ok: false, error: `Image must be ${mb}MB or smaller.` };
  }
  if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
    return { ok: false, error: "Use JPEG, PNG, WebP, or GIF." };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    return { ok: false, error: "Uploads are temporarily unavailable." };
  }

  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    apiSecret
  );

  return {
    ok: true,
    cloudName,
    apiKey,
    timestamp,
    signature,
    folder,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
  };
}

/** Signed upload params for profile photos (secret stays on server). */
export async function getAvatarUploadSignature(
  fileSize: number,
  contentType: string
): Promise<AvatarUploadSigResult> {
  const folder =
    process.env.CLOUDINARY_UPLOAD_FOLDER?.trim() || "teachverse/profiles";
  return getSignedImageUploadParams(
    folder,
    MAX_AVATAR_BYTES,
    fileSize,
    contentType,
    "Sign in to upload a photo."
  );
}

/** Signed upload params for blog post featured images. */
export async function getFeaturedImageUploadSignature(
  fileSize: number,
  contentType: string
): Promise<AvatarUploadSigResult> {
  const folder =
    process.env.CLOUDINARY_BLOG_UPLOAD_FOLDER?.trim() ||
    "teachverse/blog/featured";
  return getSignedImageUploadParams(
    folder,
    MAX_FEATURED_IMAGE_BYTES,
    fileSize,
    contentType,
    "Sign in to upload a featured image."
  );
}

export type ProfileFormState = { error?: string };

export async function updateProfile(
  _prevState: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const userId = await getUserIdSafe();
  if (!userId) {
    return { error: "You must be signed in." };
  }

  const nameRaw = formData.get("name");
  const bioRaw = formData.get("bio");
  const pictureRaw = formData.get("profilePicture");

  if (typeof nameRaw !== "string" || !nameRaw.trim()) {
    return { error: "Name is required." };
  }

  const name = nameRaw.trim().slice(0, 120);
  const bio =
    typeof bioRaw === "string" ? bioRaw.trim().slice(0, 2000) : "";

  let profilePicture: string | undefined;
  if (typeof pictureRaw === "string" && pictureRaw.trim()) {
    const url = pictureRaw.trim();
    try {
      const u = new URL(url);
      if (u.protocol !== "https:") {
        return { error: "Image link must use https." };
      }
    } catch {
      return { error: "Invalid image link." };
    }
    profilePicture = url;
  }

  try {
    await connectDB();
    const update: { name: string; bio: string; profilePicture?: string } = {
      name,
      bio,
    };
    if (profilePicture !== undefined) {
      update.profilePicture = profilePicture;
    }

    await User.findByIdAndUpdate(userId, update);
  } catch (e) {
    console.error(e);
    return { error: "Could not save profile." };
  }

  revalidatePath("/profile");
  revalidatePath("/profile/edit");
  redirect("/profile");
}
