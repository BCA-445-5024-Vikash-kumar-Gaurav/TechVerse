"use server";

import { connectDB } from "@/lib/mongoose";
import Post from "@/models/Post";

export default async function HomePage() {
  await connectDB();

  const posts = await Post.find().populate("author");

  return (
    <div>
      <h1>Posts</h1>
      {posts.map((post: any) => (
        <div key={post._id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
          <p>{post.author?.name || "Unknown"}</p>
        </div>
      ))}
    </div>
  );
}