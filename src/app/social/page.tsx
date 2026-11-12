import type { Metadata } from "next";
import { listSocialPosts } from "@/lib/services/socialPosts";
import { SocialWall } from "@/components/social/social-wall";
export const revalidate = 300;
export const metadata: Metadata = {
  title: "Social Wall | Satyam International School",
  description:
    "Updates and moments from Satyam International School on social media.",
};
export default async function SocialPage({ searchParams }: { searchParams: Promise<{ platform?: string; category?: string; q?: string }> }) {
  const params = await searchParams;
  const platform = params.platform || "all";
  const category = params.category || "";
  const search = (params.q || "").trim().toLowerCase();
  const posts = (await listSocialPosts(true)).filter(post =>
    (platform === "all" || post.platform === platform) &&
    (!category || post.category?.toLowerCase() === category.toLowerCase()) &&
    (!search || `${post.title} ${post.caption || ""} ${post.authorHandle || ""}`.toLowerCase().includes(search))
  );
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-orange-700">
          Satyam International School
        </p>
        <h1 className="mt-2 text-4xl font-bold text-slate-950">Social Wall</h1>
        <p className="mb-8 mt-3 max-w-2xl text-slate-600">
          School news, events and everyday moments from our social channels.
        </p>
        <form action="/social" className="mb-5 flex flex-wrap gap-2">
          <input aria-label="Search social posts" name="q" defaultValue={params.q} placeholder="Search posts" className="min-w-52 rounded-lg border bg-white px-3 py-2" />
          <input aria-label="Filter by category" name="category" defaultValue={params.category} placeholder="Category" className="w-36 rounded-lg border bg-white px-3 py-2" />
          <input type="hidden" name="platform" value={platform} />
          <button className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white">Search</button>
        </form>
        <nav aria-label="Filter posts by platform" className="mb-6 flex flex-wrap gap-2">
          {["all", "instagram", "facebook", "youtube", "x", "linkedin", "other"].map(value => <a key={value} href={`/social?platform=${value}${category ? `&category=${encodeURIComponent(category)}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`} aria-current={platform === value ? "page" : undefined} className={`rounded-full border px-4 py-2 text-sm capitalize ${platform === value ? "border-orange-600 bg-orange-600 text-white" : "bg-white text-slate-700"}`}>{value === "all" ? "All" : value}</a>)}
        </nav>
        {posts.length ? (
          <SocialWall posts={posts} />
        ) : (
          <div className="rounded-2xl border bg-white p-12 text-center text-slate-600">
            New social posts will appear here soon.
          </div>
        )}
      </div>
    </main>
  );
}
