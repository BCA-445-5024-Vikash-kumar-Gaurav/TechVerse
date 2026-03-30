import Link from "next/link";
import Image from "next/image";
import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  ArrowRight,
  BookOpen,
  Feather,
  MessageCircle,
  Sparkles,
  Users,
  GraduationCap,
  Code2,
  Globe2,
  Rocket,
  Star,
  ChevronRight,
} from "lucide-react";
import SplashCursor from "@/components/SplashCursor";

export const metadata = {
  title: "TeachVerse — Where students become teachers. Share skills. Learn in public.",
  description:
    "A modern blog platform for students to showcase their expertise, share knowledge with the world, and grow together through the power of writing.",
};

const features = [
  {
    icon: Feather,
    title: "Write in Markdown",
    body: "Craft beautiful posts with code blocks, math, and rich formatting. Focus on sharing what you know, not fighting with tools.",
    gradient: "from-violet-500 to-purple-500",
  },
  {
    icon: GraduationCap,
    title: "Showcase Your Skills",
    body: "Turn your projects and learnings into blog posts. Build a portfolio that proves your expertise to peers and potential employers.",
    gradient: "from-indigo-500 to-violet-500",
  },
  {
    icon: Users,
    title: "Learn in Public",
    body: "Share your journey, get feedback, and grow faster. The best way to master a topic is to teach it to others.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: MessageCircle,
    title: "Engage & Discuss",
    body: "Turn your posts into conversations. Answer questions, spark debates, and connect with like-minded learners.",
    gradient: "from-fuchsia-500 to-violet-500",
  },
] as const;

const stats = [
  { value: "500+", label: "Active Writers", icon: Feather },
  { value: "2k+", label: "Published Posts", icon: BookOpen },
  { value: "10k+", label: "Community Members", icon: Users },
  { value: "50+", label: "Topics Covered", icon: Sparkles },
];

export default async function HomePage() {
  await connectDB();

  const recentPosts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(3)
    .populate({ path: "author", select: "name profilePicture" })
    .lean();

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] overflow-hidden bg-black text-white">
        <SplashCursor />

      {/* Enhanced Background with animated gradient */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-950/60 via-black to-black" />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/30 blur-3xl" style={{ animationDuration: '8s' }} />
      <div className="pointer-events-none absolute -right-32 bottom-32 h-[28rem] w-[28rem] animate-pulse rounded-full bg-purple-600/25 blur-3xl" style={{ animationDuration: '10s', animationDelay: '1s' }} />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[40rem] w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/5 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cdefs%3E%3Cpattern id=\'grid\' width=\'60\' height=\'60\' patternUnits=\'userSpaceOnUse\'%3E%3Cpath d=\'M 60 0 L 0 0 0 60\' fill=\'none\' stroke=\'rgba(139, 92, 246, 0.03)\' stroke-width=\'1\'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\'100%25\' height=\'100%25\' fill=\'url(%23grid)\'/%3E%3C/svg%3E')] opacity-30" />

      <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-16 sm:px-6 lg:px-8 lg:pb-32 lg:pt-24">
        {/* Hero Section - Enhanced */}
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex animate-in fade-in slide-in-from-top-5 duration-700 items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm font-medium text-violet-200 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-violet-300" aria-hidden />
            Empowering the next generation of creators
          </div>
          
          <h1 className="text-5xl font-bold tracking-tight text-white sm:text-6xl sm:leading-[1.1] lg:text-7xl">
            Share your{" "}
            <span className="bg-gradient-to-r from-violet-300 via-white to-purple-300 bg-clip-text text-transparent">
              knowledge.
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-300 via-violet-200 to-indigo-300 bg-clip-text text-transparent">
              Inspire the world.
            </span>
          </h1>
          
          <p className="mt-6 text-xl leading-relaxed text-gray-200 sm:text-2xl">
            TeachVerse is where students become teachers. Write about what you're learning, 
            showcase your skills, and build a community around your expertise.
          </p>
          
          <div className="mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="group h-14 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-8 text-base font-semibold text-white shadow-lg shadow-violet-900/50 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-violet-900/60"
            >
              <Link href="/blog">
                Start exploring
                <Rocket className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="group h-14 rounded-xl border-violet-500/40 bg-black/50 text-white backdrop-blur-sm transition-all duration-300 hover:border-violet-400 hover:bg-violet-950/50 hover:text-white"
            >
              <Link href="/create">
                Write your first post
                <ChevronRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
          
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 text-violet-400 fill-violet-400" />
              Free forever
            </span>
            <span className="h-1 w-1 rounded-full bg-violet-500/50" />
            <span className="flex items-center gap-1">
              <Code2 className="h-4 w-4 text-violet-400" />
              Markdown support
            </span>
            <span className="h-1 w-1 rounded-full bg-violet-500/50" />
            <span className="flex items-center gap-1">
              <Globe2 className="h-4 w-4 text-violet-400" />
              Global community
            </span>
          </div>
        </div>

        {/* Stats Section - New */}
        <div className="mt-20 grid grid-cols-2 gap-4 rounded-2xl border border-violet-500/20 bg-black/40 p-6 backdrop-blur-md sm:grid-cols-4 lg:mt-24">
          {stats.map((stat, idx) => (
            <div key={stat.label} className="text-center">
              <div className="flex justify-center mb-2">
                <stat.icon className="h-6 w-6 text-violet-400" />
              </div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-gray-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Feature grid - Enhanced */}
        <div className="mt-24 lg:mt-32">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything you need to{" "}
              <span className="bg-gradient-to-r from-violet-300 to-purple-300 bg-clip-text text-transparent">
                share and grow
              </span>
            </h2>
            <p className="mt-4 text-lg text-gray-300 max-w-2xl mx-auto">
              Built specifically for students and creators who want to showcase their skills and learn in public.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, body, gradient }) => (
              <div
                key={title}
                className="group relative rounded-2xl border border-violet-500/20 bg-gradient-to-br from-black/60 to-black/40 p-6 shadow-xl shadow-black/20 backdrop-blur-sm transition-all duration-300 hover:border-violet-500/40 hover:shadow-2xl hover:shadow-violet-900/20 hover:-translate-y-1"
              >
                <div className={`mb-4 inline-flex rounded-xl bg-gradient-to-br ${gradient} p-3 text-white shadow-lg`}>
                  <Icon className="h-6 w-6" aria-hidden />
                </div>
                <h3 className="text-xl font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-300">{body}</p>
                <div className="absolute bottom-4 right-4 opacity-0 transition-opacity group-hover:opacity-100">
                  <ArrowRight className="h-5 w-5 text-violet-400" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent posts - Enhanced */}
        <section className="mt-24 lg:mt-32" aria-labelledby="recent-heading">
          <div className="flex flex-col items-start justify-between gap-4 border-b border-violet-500/20 pb-4 sm:flex-row sm:items-end">
            <div>
              <h2
                id="recent-heading"
                className="text-3xl font-bold tracking-tight text-white sm:text-4xl"
              >
                Latest from the community
              </h2>
              <p className="mt-2 text-lg text-gray-300">
                Discover fresh perspectives, tutorials, and stories from fellow learners.
              </p>
            </div>
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1 text-sm font-semibold text-violet-300 transition-all hover:text-white"
            >
              Browse all posts
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>

          {recentPosts.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-violet-500/30 bg-gradient-to-br from-violet-950/20 to-black/40 px-6 py-16 text-center backdrop-blur-sm">
              <p className="text-xl text-gray-200 mb-2">No posts yet — be the first to share your knowledge!</p>
              <p className="text-gray-400 mb-6">Start your journey as a creator today.</p>
              <Button
                asChild
                className="bg-gradient-to-r from-violet-600 to-purple-600 text-white hover:from-violet-500 hover:to-purple-500"
              >
                <Link href="/create">Create the first post</Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recentPosts.map((post) => {
                const p = post as {
                  _id: unknown;
                  title: string;
                  slug: string;
                  imageUrl?: string;
                  author?: {
                    name?: string;
                    profilePicture?: string;
                  } | null;
                };
                const authorName = p.author?.name?.trim() || "Anonymous author";
                const profilePic = p.author?.profilePicture?.trim() || "";
                const img = p.imageUrl?.trim();
                return (
                  <li key={String(p._id)}>
                    <Link
                      href={`/blog/${p.slug}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-violet-500/20 bg-black/40 transition-all duration-300 hover:border-violet-400/50 hover:shadow-2xl hover:shadow-violet-900/20 hover:-translate-y-1"
                    >
                      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-violet-950/40">
                        {img ? (
                          <Image
                            src={img}
                            alt={p.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-900/50 to-black"
                            aria-hidden
                          >
                            <BookOpen className="h-12 w-12 text-violet-500/25" />
                          </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-80" />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="text-lg font-semibold leading-snug text-white line-clamp-2 group-hover:text-violet-100">
                          {p.title}
                        </h3>
                        <div className="mt-4 flex items-center gap-3 border-t border-violet-500/15 pt-4">
                          <Avatar className="h-9 w-9 shrink-0 border border-violet-500/30 ring-2 ring-black/30">
                            {profilePic ? (
                              <AvatarImage src={profilePic} alt={authorName} />
                            ) : null}
                            <AvatarFallback className="text-sm font-bold">
                              {authorName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-xs font-medium uppercase tracking-wider text-violet-400/90">
                              Creator
                            </p>
                            <p className="truncate text-sm font-medium text-gray-200">
                              {authorName}
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Enhanced Bottom CTA */}
        <div className="mt-24 rounded-3xl bg-gradient-to-r from-violet-950/40 via-black/60 to-purple-950/40 p-10 text-center shadow-2xl shadow-violet-950/30 backdrop-blur-md border border-violet-500/30 lg:mt-32 lg:p-14">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready to share your knowledge with the world?
            </h2>
            <p className="mx-auto mt-4 text-lg text-gray-200">
              Join thousands of students and creators who are building their presence, 
              showcasing their skills, and making an impact through writing.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group h-12 rounded-xl bg-gradient-to-r from-white to-gray-100 px-8 text-base font-semibold text-violet-950 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <Link href="/signup">
                  Get started — it's free
                  <Rocket className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="group h-12 rounded-xl border-violet-400/40 bg-transparent text-white hover:bg-white/10 hover:text-white hover:border-violet-400"
              >
                <Link href="/blog">
                  Explore featured stories
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-gray-400">
              No credit card required · Start writing in minutes · Join our growing community
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}