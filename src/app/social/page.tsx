import { Select } from "@/components/shared/ui/Select";
import { SpotlightSearch } from "@/components/spectrumui/spotlight-search";
import type { Metadata } from "next";
import { listSocialPosts } from "@/lib/services/socialPosts";
import { SocialWall } from "@/components/social/social-wall";
import { pageMetadata } from "@/lib/seo";
import { primarySocialLinks } from "@/config/social-links";
import { SocialLinks } from "@/components/common/SocialLinks";
export const revalidate = 300;
export const metadata: Metadata = pageMetadata(
  "Social Wall",
  "School news, activities and community moments from Satyam International School, Zamania.",
  "/social",
);
export default async function SocialPage({
  searchParams,
}: {
  searchParams: Promise<{
    platform?: string;
    category?: string;
    q?: string;
    range?: string;
  }>;
}) {
  const params = await searchParams;
  const platform = params.platform || "all";
  const category = params.category || "";
  const search = (params.q || "").trim().toLowerCase();
  const range = params.range || "all";
  const allPosts = await listSocialPosts(true);
  const categories = [
    ...new Set(
      allPosts
        .map((post) => post.category)
        .filter((item): item is string => Boolean(item)),
    ),
  ].sort();
  const socialPlatforms = [
    ...new Map(
      primarySocialLinks.map(({ platform, name }) => [
        platform,
        { platform, name },
      ]),
    ).values(),
  ];
  const cutoff =
    range === "week"
      ? Date.now() - 7 * 86400000
      : range === "month"
        ? Date.now() - 30 * 86400000
        : 0;
  const posts = allPosts.filter(
    (post) =>
      (platform === "all" || post.platform === platform) &&
      (!category || post.category?.toLowerCase() === category.toLowerCase()) &&
      (!search ||
        `${post.title} ${post.caption || ""} ${post.authorHandle || ""}`
          .toLowerCase()
          .includes(search)) &&
      (!cutoff || Date.parse(post.postedAt || post.createdAt) >= cutoff),
  );
  return (
    <main className="min-h-screen bg-[#fffaf7] px-4 py-7 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#fff8f3] via-white to-orange-50 px-6 py-7 sm:px-9">
          <div className="relative z-10 max-w-3xl">
            <p className="flex items-center gap-3 text-sm font-extrabold uppercase tracking-widest text-orange-700">
              <span className="h-0.5 w-8 bg-orange-600" />
              Satyam International School
            </p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-[#142b50] sm:text-5xl">
              Social <span className="text-orange-600">Wall</span>
            </h1>
            <p className="mt-2 text-sm leading-6 text-[#26345d] sm:text-base">
              School news, events, achievements and everyday moments from our
              official social media channels.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {socialPlatforms.map(({ platform, name }) => (
                <a
                  key={platform}
                  href={`/social?platform=${platform}`}
                  aria-label={`Filter Social Wall posts by ${name}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#142b50] shadow-sm hover:border-orange-300"
                >
                  <span
                    className="font-black text-orange-600"
                    aria-hidden="true"
                  >
                    {platform === "instagram"
                      ? "◎"
                      : platform === "facebook"
                        ? "f"
                        : platform === "youtube"
                          ? "▶"
                          : platform === "linkedin"
                            ? "in"
                            : "𝕏"}
                  </span>
                  {name}
                </a>
              ))}
            </div>
            <div className="mt-4">
              <SocialLinks variant="compact" />
            </div>
          </div>
          <div
            aria-hidden="true"
            className="absolute -right-5 top-3 hidden h-52 w-52 rounded-full bg-orange-100/70 lg:block"
          />
          <div
            aria-hidden="true"
            className="absolute right-24 top-7 hidden h-44 w-28 rotate-[-4deg] rounded-[24px] border-[7px] border-[#142b50] bg-sky-100 p-2 shadow-lg lg:block"
          >
            <div
              className="h-full rounded-xl bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('/img/schoolbuilding/satyam-school-building.jpeg')",
              }}
            />
          </div>
        </header>
        <form
          action="/social"
          className="mt-4 grid gap-3 rounded-2xl border border-orange-100 bg-white p-3 shadow-sm md:grid-cols-[minmax(220px,1fr)_minmax(160px,.5fr)_minmax(150px,.45fr)_auto]"
        >
          <SpotlightSearch
            ariaLabel="Search social posts"
            inputName="q"
            defaultValue={params.q || ""}
            placeholder="Search posts, events or keywords..."
          />
          <Select
            aria-label="Filter by category"
            name="category"
            defaultValue={category}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-[#142b50]"
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Filter by time"
            name="range"
            defaultValue={range}
            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-semibold text-[#142b50]"
          >
            <option value="all">All Time</option>
            <option value="week">Past Week</option>
            <option value="month">Past Month</option>
          </Select>
          <input type="hidden" name="platform" value={platform} />
          <button className="rounded-xl bg-orange-600 px-5 py-3 text-sm font-bold text-white hover:bg-orange-700">
            ⌕ Search
          </button>
        </form>
        <nav
          aria-label="Filter posts by platform"
          className="my-4 flex flex-wrap gap-2"
        >
          {["All", ...categories].map((value) => {
            const active =
              value === "All"
                ? !category
                : category.toLowerCase() === value.toLowerCase();
            const query = new URLSearchParams();
            if (platform !== "all") query.set("platform", platform);
            if (value !== "All") query.set("category", value);
            if (search) query.set("q", search);
            if (range !== "all") query.set("range", range);
            return (
              <a
                key={value}
                href={`/social${query.size ? `?${query.toString()}` : ""}`}
                aria-current={active ? "page" : undefined}
                className={`rounded-full border px-4 py-2 text-sm font-bold capitalize ${active ? "border-orange-600 bg-orange-600 text-white" : "border-slate-200 bg-white text-[#142b50] hover:border-orange-300"}`}
              >
                {value}
              </a>
            );
          })}
        </nav>
        {posts.length ? (
          <SocialWall posts={posts} />
        ) : (
          <div className="rounded-2xl border border-orange-100 bg-white p-12 text-center text-slate-600">
            New social posts will appear here soon.
          </div>
        )}
      </div>
    </main>
  );
}
