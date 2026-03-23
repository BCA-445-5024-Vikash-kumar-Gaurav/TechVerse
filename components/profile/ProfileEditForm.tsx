"use client";

import { useActionState, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";
import {
  getAvatarUploadSignature,
  updateProfile,
  type ProfileFormState,
} from "@/actions/profileActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const initialFormState: ProfileFormState = {};

function initials(name: string) {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length >= 2) return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
}

type ProfileEditFormProps = {
  initialName: string;
  initialBio: string;
  initialProfilePicture: string | null;
  email: string;
};

export function ProfileEditForm({
  initialName,
  initialBio,
  initialProfilePicture,
  email,
}: ProfileEditFormProps) {
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio);
  const [avatarUrl, setAvatarUrl] = useState(initialProfilePicture ?? "");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [state, formAction, pending] = useActionState(
    updateProfile,
    initialFormState
  );

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const sig = await getAvatarUploadSignature(file.size, file.type);
      if (!sig.ok) {
        toast.error(sig.error);
        return;
      }

      const body = new FormData();
      body.append("file", file);
      body.append("api_key", sig.apiKey);
      body.append("timestamp", String(sig.timestamp));
      body.append("signature", sig.signature);
      body.append("folder", sig.folder);

      const res = await fetch(sig.uploadUrl, { method: "POST", body });
      const data = (await res.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };

      if (!res.ok) {
        toast.error(
          data.error?.message ?? "Upload failed. Try another image."
        );
        return;
      }

      if (!data.secure_url) {
        toast.error("Couldn’t add your photo. Try again.");
        return;
      }

      setAvatarUrl(data.secure_url);
      toast.success("Photo added — save your profile to apply.");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="space-y-6">
      {state?.error ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <Avatar className="size-24 border border-border">
          {avatarUrl ? (
            <AvatarImage src={avatarUrl} alt="" />
          ) : null}
          <AvatarFallback className="text-lg font-semibold">
            {initials(name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex w-full flex-col gap-2 sm:max-w-xs">
          <Label htmlFor="avatar">Profile photo</Label>
          <input type="hidden" name="profilePicture" value={avatarUrl} />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Upload className="mr-2 size-4" />
              )}
              {uploading ? "Uploading…" : "Upload image"}
            </Button>
            <input
              ref={fileRef}
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              onChange={onPickFile}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, WebP, or GIF — max 5MB.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          value={email}
          disabled
          className="bg-muted/50"
          readOnly
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={120}
          autoComplete="name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          name="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={2000}
          rows={5}
          placeholder="A short intro…"
          className="resize-y"
        />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button type="submit" disabled={pending || uploading}>
          {pending ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Saving…
            </>
          ) : (
            "Save profile"
          )}
        </Button>
        <Button asChild type="button" variant="ghost">
          <Link href="/profile">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
