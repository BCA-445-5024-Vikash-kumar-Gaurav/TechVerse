"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addComment, type CommentItem } from "@/actions/commentActions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CommentLikeButton } from "@/components/blog/CommentLikeButton";

const initialState = {} as { error?: string; success?: string };

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  const single = parts[0] ?? name;
  return single.slice(0, 2).toUpperCase() || "?";
}

function formatRelativeTime(iso: string) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day}d ago`;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function CommentRow({
  comment,
  slug,
  canLike,
}: {
  comment: CommentItem;
  slug: string;
  canLike: boolean;
}) {
  const {
    authorName,
    authorAvatarUrl,
    content,
    createdAt,
    id,
    likeCount,
    likedByMe,
  } = comment;

  return (
    <li className="flex gap-3 py-4 first:pt-2">
      <Avatar className="size-9">
        {authorAvatarUrl ? (
          <AvatarImage src={authorAvatarUrl} alt={authorName} />
        ) : null}
        <AvatarFallback
          delayMs={authorAvatarUrl ? 400 : 0}
          className="bg-violet-950 text-violet-200 text-xs font-medium normal-case"
        >
          {getInitials(authorName)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-sm font-medium leading-none text-zinc-100">
            {authorName}
          </span>
          <time
            dateTime={createdAt}
            className="text-xs text-zinc-500 tabular-nums"
          >
            {formatRelativeTime(createdAt)}
          </time>
        </div>
        <p className="text-sm leading-relaxed text-zinc-200 whitespace-pre-wrap break-words">
          {content}
        </p>
        <div className="pt-1">
          <CommentLikeButton
            commentId={id}
            slug={slug}
            initialCount={likeCount}
            initialLiked={likedByMe}
            canLike={canLike}
          />
        </div>
      </div>
    </li>
  );
}

export function CommentsSection({
  slug,
  initialComments,
  canComment,
  composerUser,
}: {
  slug: string;
  initialComments: CommentItem[];
  canComment: boolean;
  composerUser: { name: string; avatarUrl: string | null } | null;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(addComment, initialState);

  useEffect(() => {
    if (state?.error) toast.error(state.error);
  }, [state?.error]);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      router.refresh();
    }
  }, [state?.success, router]);

  const count = initialComments.length;
  const composer = composerUser ?? {
    name: "You",
    avatarUrl: null as string | null,
  };

  return (
    <div className="w-full text-zinc-100">
      <Card className="border border-violet-500/25 bg-black/50 shadow-lg shadow-black/40 backdrop-blur-md">
        <CardHeader className="border-b border-violet-500/20 bg-black/40 pb-4">
          <CardTitle className="text-base font-semibold tracking-tight text-violet-100">
            Comments
            {count > 0 ? (
              <span className="ml-1.5 font-normal text-violet-400/90">
                ({count})
              </span>
            ) : null}
          </CardTitle>
          <CardDescription className="text-zinc-400">
            {canComment
              ? `Posting as ${composer.name}`
              : "Sign in to leave a comment."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6 pt-6">
          {canComment ? (
            <form action={formAction} className="space-y-4">
              <input type="hidden" name="slug" value={slug} />
              <div className="flex gap-3">
                <Avatar className="size-9 shrink-0">
                  {composer.avatarUrl ? (
                    <AvatarImage src={composer.avatarUrl} alt={composer.name} />
                  ) : null}
                  <AvatarFallback
                    delayMs={composer.avatarUrl ? 400 : 0}
                    className="bg-violet-950 text-violet-200 text-xs font-medium normal-case"
                  >
                    {getInitials(composer.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 space-y-2">
                  <Label htmlFor={`comment-${slug}`} className="sr-only">
                    Your comment
                  </Label>
                  <Textarea
                    id={`comment-${slug}`}
                    name="content"
                    required
                    rows={3}
                    placeholder="Write a comment…"
                    disabled={pending}
                    className={cn(
                      "min-h-[88px] resize-y border-violet-500/25 bg-zinc-950/90 text-zinc-100",
                      "placeholder:text-zinc-500 focus-visible:border-violet-500/50 focus-visible:ring-violet-500/30"
                    )}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={pending}
                      size="sm"
                      className="bg-violet-600 text-white hover:bg-violet-500"
                    >
                      {pending ? "Posting…" : "Post"}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              <Link
                href={`/signin?redirect=/blog/${encodeURIComponent(slug)}`}
                className="font-medium text-violet-400 underline-offset-4 hover:text-violet-300 hover:underline"
              >
                Sign in
              </Link>{" "}
              to comment.
            </p>
          )}

          {initialComments.length > 0 ? (
            <ul className="m-0 list-none divide-y divide-violet-500/15 border-t border-violet-500/20 p-0 pt-1">
              {initialComments.map((c) => (
                <CommentRow
                  key={c.id}
                  comment={c}
                  slug={slug}
                  canLike={canComment}
                />
              ))}
            </ul>
          ) : (
            <p className="border-t border-violet-500/20 pt-6 text-center text-sm text-zinc-500">
              No comments yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
