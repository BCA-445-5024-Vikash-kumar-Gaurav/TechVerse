"use client";

import { useFormStatus } from "react-dom";
import { useActionState, useRef, useState } from "react";
import { toast } from "sonner";
import { createPost, type CreatePostState } from "@/actions/postActions";
import { getFeaturedImageUploadSignature } from "@/actions/profileActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ImageIcon, Loader2, Sparkles, ArrowRight, Eye, Edit, Upload } from "lucide-react";
import dynamic from 'next/dynamic';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';

// Dynamically import MDEditor to avoid SSR issues
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
);

const MDPreview = dynamic(
  () => import('@uiw/react-markdown-preview').then((mod) => mod.default),
  { ssr: false }
);

const initialCreateState: CreatePostState = {};

function SubmitButton({ extraDisabled }: { extraDisabled?: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold py-6 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
      disabled={pending || extraDisabled}
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Creating Post...
        </>
      ) : (
        <>
          Publish Post
          <ArrowRight className="ml-2 h-5 w-5" />
        </>
      )}
    </Button>
  );
}

export default function CreatePage() {
  const [state, formAction] = useActionState(createPost, initialCreateState);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [content, setContent] = useState<string>("");
  const [viewMode, setViewMode] = useState<'write' | 'preview'>('write');
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const featuredFileRef = useRef<HTMLInputElement>(null);

  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPreviewUrl(e.target.value);
  };

  async function onFeaturedFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadingFeatured(true);
    try {
      const sig = await getFeaturedImageUploadSignature(file.size, file.type);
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
        toast.error("Couldn’t add your image. Try again.");
        return;
      }

      setPreviewUrl(data.secure_url);
      toast.success("Image added.");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed.");
    } finally {
      setUploadingFeatured(false);
    }
  }

  const handleContentChange = (value?: string) => {
    setContent(value || "");
  };

  return (
    <div className="min-h-screen bg-black py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-black to-purple-950/30" />
      
      {/* Animated orbs */}
      <div className="absolute top-20 -left-20 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
      
      {/* Glass overlay */}
      <div className="absolute inset-0 backdrop-blur-[2px]" />

      <div className="relative max-w-4xl mx-auto">
        {/* Header section with enhanced visibility */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-2 px-4 bg-violet-500/10 rounded-full border border-violet-500/20 backdrop-blur-sm mb-6">
            <Sparkles className="h-4 w-4 text-violet-400 mr-2" />
            <span className="text-violet-300 text-sm font-medium">Create Your Masterpiece</span>
          </div>
          
          <h1 className="text-5xl font-bold text-white mb-4">
            Share Your{' '}
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Story
            </span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Write in markdown format for beautiful, formatted content
          </p>
        </div>

        {/* Main form card with enhanced glass effect */}
        <Card className="bg-black/40 border-violet-500/20 backdrop-blur-xl shadow-2xl shadow-violet-500/5">
          <CardHeader className="space-y-2 border-b border-violet-500/10 pb-6">
            <CardTitle className="text-3xl text-white font-bold">
              Create New Post
            </CardTitle>
            <CardDescription className="text-gray-300 text-base">
              Fill in the details below to publish your post to the world
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-8">
            <form action={formAction} className="space-y-8">
              {state?.error ? (
                <p
                  className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
                  role="alert"
                >
                  {state.error}
                </p>
              ) : null}
              <div className="space-y-6">
                {/* Title Input */}
                <div className="space-y-3">
                  <Label htmlFor="title" className="text-white text-sm font-semibold uppercase tracking-wider">
                    Post Title <span className="text-violet-400">*</span>
                  </Label>
                  <div className="relative group">
                    <Input
                      id="title"
                      name="title"
                      placeholder="e.g., The Future of Web Development in 2024"
                      className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-500 
                               focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                               transition-all duration-300 group-hover:border-violet-500/50"
                      required
                    />
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl" />
                  </div>
                </div>

                {/* Content with Markdown Editor */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="content" className="text-white text-sm font-semibold uppercase tracking-wider">
                      Content (Markdown) <span className="text-violet-400">*</span>
                    </Label>
                    <div className="flex items-center gap-2 bg-black/40 rounded-lg p-1 border border-violet-500/20">
                      <button
                        type="button"
                        onClick={() => setViewMode('write')}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                          viewMode === 'write' 
                            ? 'bg-violet-600 text-white' 
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('preview')}
                        className={`px-3 py-1 text-sm rounded-md transition-colors ${
                          viewMode === 'preview' 
                            ? 'bg-violet-600 text-white' 
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <input type="hidden" name="content" value={content} />
                  
                  {viewMode === 'write' ? (
                    <div data-color-mode="dark">
                      <MDEditor
                        value={content}
                        onChange={handleContentChange}
                        preview="edit"
                        height={400}
                        className="!bg-black/60 !border-violet-500/30 rounded-lg overflow-hidden"
                        textareaProps={{
                          placeholder: "Write your content in markdown...\n\n# Heading 1\n## Heading 2\n\n**Bold text**\n*Italic text*\n\n- List item 1\n- List item 2\n\n[Link text](https://example.com)\n\n```javascript\nconsole.log('Hello World');\n```"
                        }}
                      />
                    </div>
                  ) : (
                    <div className="min-h-[400px] bg-black/60 border border-violet-500/30 rounded-lg p-6 overflow-auto prose prose-invert max-w-none">
                      <MDPreview source={content} />
                    </div>
                  )}
                  
                  <p className="text-gray-400 text-sm flex items-center">
                    <span className="w-1 h-1 bg-violet-400 rounded-full mr-2" />
                    Supports markdown formatting for rich content
                  </p>
                </div>

                {/* Featured image — required */}
                <div className="space-y-3">
                  <Label className="text-white text-sm font-semibold uppercase tracking-wider">
                    Featured image <span className="text-violet-400">*</span>
                  </Label>
                  <p className="text-gray-400 text-sm">
                    Cover image for your post — paste an image link, or upload from your device.
                  </p>
                  <div className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                      <ImageIcon className="h-5 w-5 text-violet-400" />
                    </div>
                    <Input
                      id="imageUrl"
                      name="imageUrl"
                      type="url"
                      required
                      value={previewUrl}
                      onChange={handleImageUrlChange}
                      placeholder="https://…"
                      className="pl-10 bg-black/60 border-violet-500/30 text-white placeholder:text-gray-500 
                               focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                               transition-all duration-300 group-hover:border-violet-500/50"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs uppercase tracking-wide text-gray-500">
                      or
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="border-violet-500/30 bg-black/40 text-violet-200 hover:bg-violet-950/40"
                      disabled={uploadingFeatured}
                      onClick={() => featuredFileRef.current?.click()}
                    >
                      {uploadingFeatured ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      {uploadingFeatured ? "Uploading…" : "Upload image"}
                    </Button>
                    <input
                      ref={featuredFileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      onChange={onFeaturedFileChange}
                    />
                    <span className="text-xs text-gray-500">
                      JPEG, PNG, WebP, or GIF — up to 10MB
                    </span>
                  </div>
                </div>

                {/* Image Preview */}
                {previewUrl && (
                  <div className="mt-6 p-4 bg-black/40 rounded-xl border border-violet-500/20 backdrop-blur-sm">
                    <p className="text-white text-sm font-medium mb-3 flex items-center">
                      <span className="w-2 h-2 bg-violet-400 rounded-full mr-2 animate-pulse" />
                      Image Preview
                    </p>
                    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-violet-900/20 to-purple-900/20 border border-violet-500/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="object-cover w-full h-full hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4">
                <SubmitButton extraDisabled={uploadingFeatured} />
              </div>
            </form>
          </CardContent>
          
          <CardFooter className="border-t border-violet-500/10 flex justify-between py-6">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-violet-400 rounded-full animate-pulse" />
              <p className="text-sm text-gray-400">
                Your post will be published immediately
              </p>
            </div>
            <div className="text-xs text-violet-400/60 font-mono">
              Markdown Editor
            </div>
          </CardFooter>
        </Card>

        {/* Markdown Cheatsheet */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-2">
          {[
            { syntax: '# H1', description: 'Heading 1' },
            { syntax: '## H2', description: 'Heading 2' },
            { syntax: '**bold**', description: 'Bold text' },
            { syntax: '*italic*', description: 'Italic text' },
            { syntax: '- list', description: 'Bullet list' },
            { syntax: '1. list', description: 'Numbered list' },
            { syntax: '[link](url)', description: 'Hyperlink' },
            { syntax: '```code```', description: 'Code block' },
          ].map((item, i) => (
            <div key={i} className="p-2 bg-black/20 backdrop-blur-sm rounded border border-violet-500/10 text-center">
              <code className="text-violet-400 text-xs">{item.syntax}</code>
              <p className="text-gray-500 text-xs mt-1">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}