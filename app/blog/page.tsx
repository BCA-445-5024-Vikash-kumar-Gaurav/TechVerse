import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import Link from "next/link";
import {
  CalendarDays,
  ArrowRight,
  Sparkles,
  ImageIcon,
  Heart,
  Eye,
} from "lucide-react";
import { getBlogListEngagement } from "@/actions/engagementActions";
import { BlogPagination } from "@/components/blog/BlogPagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const PAGE_SIZE = 6;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const sp = await searchParams;
  const rawPage = sp.page;
  const pageStr = Array.isArray(rawPage) ? rawPage[0] : rawPage;
  const parsed = Number.parseInt(pageStr ?? "1", 10);
  const pageFromInput =
    Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 1;

  await connectDB();

  const totalCount = await Post.countDocuments();
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const currentPage = Math.min(pageFromInput, totalPages);

  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .skip((currentPage - 1) * PAGE_SIZE)
    .limit(PAGE_SIZE)
    .populate({ path: "author", select: "name profilePicture" })
    .lean();

  const engagement = await getBlogListEngagement(posts.map((p) => p._id));

  type AuthorLean = { name?: string; profilePicture?: string };

  const authorMeta = (post: { author?: unknown }) => {
    const a = post.author;
    if (a && typeof a === "object" && a !== null) {
      const raw = a as AuthorLean;
      const name =
        typeof raw.name === "string" && raw.name.trim()
          ? raw.name.trim()
          : "";
      const picture =
        typeof raw.profilePicture === "string" && raw.profilePicture.trim()
          ? raw.profilePicture.trim()
          : null;
      return { name: name || "Unknown", picture };
    }
    return { name: "Unknown", picture: null as string | null };
  };

  const authorInitials = (displayName: string) => {
    if (displayName === "Unknown") return "?";
    const p = displayName.trim().split(/\s+/).filter(Boolean);
    if (p.length >= 2) {
      return (p[0][0] + p[p.length - 1][0]).toUpperCase();
    }
    return displayName.slice(0, 2).toUpperCase() || "?";
  };

  // Format date function
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-black py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-black to-purple-950/30" />
      <div className="absolute top-40 -left-20 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-40 -right-20 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-500/5 rounded-full blur-3xl" />
      
      {/* Glass overlay */}
      <div className="absolute inset-0 backdrop-blur-[1px]" />

      <div className="relative max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-2 px-5 bg-violet-500/10 backdrop-blur-sm rounded-full border border-violet-500/20 mb-6">
            <Sparkles className="h-4 w-4 text-violet-400 mr-2" />
            <span className="text-violet-300 text-sm font-medium">
              {totalCount} {totalCount === 1 ? "Story" : "Stories"} Published
            </span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            The{' '}
            <span className="bg-gradient-to-r from-violet-400 via-purple-400 to-violet-400 bg-clip-text text-transparent">
              Blog
            </span>
          </h1>
          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto">
            Discover insights, stories, and perspectives from our community
          </p>
        </div>

        {/* Blog Grid */}
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-violet-500/10 backdrop-blur-sm rounded-full border border-violet-500/20 mb-6">
              <ImageIcon className="h-8 w-8 text-violet-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">No posts yet</h2>
            <p className="text-gray-400 mb-8">Be the first to share your story with the world</p>
            <Link href="/create">
              <button className="bg-violet-600 hover:bg-violet-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 inline-flex items-center group">
                Create First Post
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {posts.map((post) => {
              const pid = String(post._id);
              const likeN = engagement.likes[pid] ?? 0;
              const viewN = engagement.views[pid] ?? 0;
              const { name: creatorName, picture: creatorPic } = authorMeta(post);
              return (
              <Link href={`/blog/${post.slug}`} key={pid} className="group">
                <div 
                  className="h-full bg-black/40 backdrop-blur-xl rounded-2xl border border-violet-500/20 overflow-hidden 
                             hover:border-violet-500/40 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/10
                             hover:scale-105"
                >
                  {/* Image Container */}
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-violet-900/20 to-purple-900/20">
                    {post.imageUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={post.imageUrl} 
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="h-12 w-12 text-violet-500/30" />
                      </div>
                    )}
                  </div>

                  {/* Content Container */}
                  <div className="p-6">
                    {/* Title */}
                    <h2 className="text-xl font-bold text-white mb-2 line-clamp-2 group-hover:text-violet-400 transition-colors">
                      {post.title}
                    </h2>

                    <div className="mb-3 flex min-w-0 items-center gap-2 text-sm text-gray-400">
                      <Avatar className="size-8 shrink-0 border border-violet-500/20">
                        {creatorPic ? (
                          <AvatarImage src={creatorPic} alt="" />
                        ) : null}
                        <AvatarFallback className="bg-violet-950/80 text-xs font-medium text-violet-200">
                          {authorInitials(creatorName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 truncate">
                        {creatorName === "Unknown" ? (
                          <span className="text-gray-500">Unknown</span>
                        ) : (
                          creatorName
                        )}
                      </span>
                    </div>

                    {/* Meta Information */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div className="flex items-center text-gray-500">
                        <CalendarDays className="h-4 w-4 mr-1 text-violet-400/60" />
                        <span>{formatDate(new Date(post.createdAt as string | Date))}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-400 tabular-nums">
                        <span className="inline-flex items-center gap-1" title="Likes">
                          <Heart className="h-3.5 w-3.5 text-rose-400/80" />
                          {likeN}
                        </span>
                        <span className="inline-flex items-center gap-1" title="Views">
                          <Eye className="h-3.5 w-3.5 text-zinc-500" />
                          {viewN}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <div className="flex items-center text-violet-400 font-medium group-hover:translate-x-1 transition-transform">
                        <span>Read more</span>
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
            })}
          </div>
        )}

        {totalCount > 0 ? (
          <BlogPagination
            currentPage={currentPage}
            totalPages={totalPages}
          />
        ) : null}
      </div>
    </div>
  );
}