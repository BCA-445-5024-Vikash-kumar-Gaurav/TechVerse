import { createPost } from "@/actions/postActions";

export default function CreatePage() {
  return (
    <div className="p-10">
      <h1 className="text-2xl mb-4">Create Blog</h1>

      <form action={createPost} className="flex flex-col gap-4">
        <input
          type="text"
          name="title"
          placeholder="Enter title"
          className="border p-2"
          required
        />

        <textarea
          name="content"
          placeholder="Write content..."
          className="border p-2"
          rows={6}
          required
        />

        <button className="bg-black text-white p-2">
          Create Post
        </button>
      </form>
    </div>
  );
}