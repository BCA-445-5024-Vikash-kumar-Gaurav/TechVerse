"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Eye } from "lucide-react";
import { toast } from "sonner";
import {
  recordBlogView,
  toggleBlogLike,
  type PostEngagement,
} from "@/actions/engagementActions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LIKE_COOLDOWN_MS = 1000;

export function BlogEngagementClient({
  slug,
  initial,
  canLike,
  className,
}: {
  slug: string;
  initial: PostEngagement;
  canLike: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [viewCount, setViewCount] = useState(initial.viewCount);
  const [likeCount, setLikeCount] = useState(initial.likeCount);
  const [liked, setLiked] = useState(initial.likedByMe);
  const [likeCooldown, setLikeCooldown] = useState(false);
  const [likePending, setLikePending] = useState(false);

  useEffect(() => {
    setLikeCount(initial.likeCount);
    setLiked(initial.likedByMe);
  }, [initial.likeCount, initial.likedByMe]);

  useEffect(() => {
    setViewCount(initial.viewCount);
    let cancelled = false;
    recordBlogView(slug).then((r) => {
      if (!cancelled) setViewCount(r.viewCount);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  async function onLike() {
    if (likeCooldown || likePending) return;
    if (!canLike) {
      toast.error("Sign in to like posts.");
      return;
    }
    setLikeCooldown(true);
    window.setTimeout(() => setLikeCooldown(false), LIKE_COOLDOWN_MS);
    setLikePending(true);
    try {
      const r = await toggleBlogLike(slug);
      if (r.ok) {
        setLiked(r.liked);
        setLikeCount(r.likeCount);
        router.refresh();
      } else {
        toast.error(r.error);
      }
    } finally {
      setLikePending(false);
    }
  }

  const likeDisabled = likeCooldown || likePending;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-zinc-400",
        className
      )}
    >
      {canLike ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={likeDisabled}
          onClick={onLike}
          className={cn(
            "h-8 gap-1.5 px-2.5 text-zinc-300 hover:text-white hover:bg-white/10",
            liked && "text-rose-400 hover:text-rose-300"
          )}
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
        >
          <Heart
            className={cn("h-4 w-4 shrink-0", liked && "fill-current")}
          />
          <span className="tabular-nums">{likeCount}</span>
        </Button>
      ) : (
        <span className="inline-flex h-8 items-center gap-2 rounded-md px-1 text-zinc-400">
          <Heart className="h-4 w-4" />
          <span className="tabular-nums">{likeCount}</span>
          <Link
            href={`/signin?redirect=/blog/${encodeURIComponent(slug)}`}
            className="ml-1 text-violet-400 hover:text-violet-300 underline-offset-4 hover:underline"
          >
            Sign in to like
          </Link>
        </span>
      )}

      <span className="inline-flex items-center gap-2 rounded-md px-1 tabular-nums">
        <Eye className="h-4 w-4 text-zinc-500" aria-hidden />
        <span>{viewCount}</span>
        <span className="text-zinc-500">views</span>
      </span>
    </div>
  );
}
