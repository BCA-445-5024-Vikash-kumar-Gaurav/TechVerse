import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCommentsBySlug, getCommentComposerUser } from "@/actions/commentActions";
import { getUserIdSafe } from "@/actions/authActions";
import { getPostEngagement } from "@/actions/engagementActions";
import { CommentsSection } from "@/components/blog/CommentsSection";
import { BlogEngagementClient } from "@/components/blog/BlogEngagementClient";
import {
  BlogAdRail,
  BLOG_AD_IMAGE_URLS,
  pickDistinctAdPair,
} from "@/components/ads/BlogAdRail";
import { cn } from "@/lib/utils";

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connectDB();

  const post = await Post.findOne({ slug });

  if (!post) {
    notFound();
  }

  const [comments, userId, composerUser, engagement] = await Promise.all([
    getCommentsBySlug(slug),
    getUserIdSafe(),
    getCommentComposerUser(),
    getPostEngagement(slug),
  ]);

  const postEngagement = engagement ?? {
    likeCount: 0,
    viewCount: 0,
    likedByMe: false,
  };

  const adPair = pickDistinctAdPair(BLOG_AD_IMAGE_URLS);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black pb-32">
      {/* Ads: full-bleed in rail — no px. Blog body: horizontal padding only inside rail offsets. */}
      <BlogAdRail side="left" imageUrl={adPair.left} />
      <BlogAdRail side="right" imageUrl={adPair.right} />

      <div className="bg-black backdrop-blur-lg border-y border-white/10 shadow-lg w-full">
        <div
          className={cn(
            "w-full pb-16 pt-0",
            "lg:pl-[240px] lg:pr-[240px] xl:pl-[300px] xl:pr-[300px]"
          )}
        >
          <div className="min-w-0 px-2 ">
            <div data-color-mode="dark">
              <div className="wmde-markdown wmde-markdown-color prose prose-invert max-w-none prose-lg pb-10 pt-4 px-5">
                <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                  {post.content}
                </ReactMarkdown>
              </div>
            </div>

            <div className="border-t border-violet-500/25 pt-12 pb-16">
              <CommentsSection
                slug={slug}
                initialComments={comments}
                canComment={Boolean(userId)}
                composerUser={composerUser}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Back + likes + views — fixed floating bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
        <div className="pointer-events-auto mb-3 w-full max-w-2xl">
          <div className="mx-auto flex justify-center">
            <div className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 rounded-full border border-white/15 bg-zinc-950/90 px-3 py-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.55)] backdrop-blur-xl ring-1 ring-white/10 sm:gap-x-4 sm:px-4">
              <Link
                href="/blog"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-sm font-medium text-violet-400 transition-colors hover:bg-white/10 hover:text-violet-300"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden />
                <span className="whitespace-nowrap">Back to blog</span>
              </Link>
              <span
                className="hidden h-6 w-px shrink-0 bg-white/20 sm:block"
                aria-hidden
              />
              <BlogEngagementClient
                key={slug}
                slug={slug}
                initial={postEngagement}
                canLike={Boolean(userId)}
                className="shrink-0"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
