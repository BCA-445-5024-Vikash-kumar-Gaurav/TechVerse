"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleCommentLike } from "@/actions/engagementActions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const COOLDOWN_MS = 1000;

export function CommentLikeButton({
  commentId,
  slug,
  initialCount,
  initialLiked,
  canLike,
}: {
  commentId: string;
  slug: string;
  initialCount: number;
  initialLiked: boolean;
  canLike: boolean;
}) {
  const router = useRouter();
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(initialLiked);
  const [cooldown, setCooldown] = useState(false);
  const [pending, setPending] = useState(false);

  async function onClick() {
    if (cooldown || pending) return;
    if (!canLike) {
      toast.error("Sign in to like comments.");
      return;
    }
    setCooldown(true);
    window.setTimeout(() => setCooldown(false), COOLDOWN_MS);
    setPending(true);
    try {
      const r = await toggleCommentLike(commentId);
      if (r.ok) {
        setLiked(r.liked);
        setCount(r.likeCount);
        router.refresh();
      } else {
        toast.error(r.error);
      }
    } finally {
      setPending(false);
    }
  }

  const disabled = cooldown || pending;

  if (!canLike) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
        <Heart className="h-3.5 w-3.5" />
        <span className="tabular-nums">{count}</span>
        <Link
          href={`/signin?redirect=/blog/${encodeURIComponent(slug)}`}
          className="text-violet-400 underline-offset-4 hover:text-violet-300 hover:underline"
        >
          Like
        </Link>
      </span>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "h-7 gap-1 px-2 text-xs text-zinc-400 hover:bg-violet-500/10 hover:text-violet-300",
        liked && "text-violet-400 hover:bg-violet-500/15 hover:text-violet-300"
      )}
      aria-pressed={liked}
      aria-label={liked ? "Unlike comment" : "Like comment"}
    >
      <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
      <span className="tabular-nums">{count}</span>
    </Button>
  );
}
