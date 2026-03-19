import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";
import Link from "next/link";

export default async function BlogPage() {
  await connectDB();

  const posts = await Post.find().sort({ createdAt: -1 });

  return (
    <div className="p-10">
      <h1 className="text-2xl mb-4">All Blogs</h1>

      {posts.map((post: any) => (
        <div key={post._id} className="mb-4">
          <Link href={`/blog/${post.slug}`}>
            <h2 className="text-xl font-bold">{post.title}</h2>
          </Link>
        </div>
      ))}
    </div>
  );
}