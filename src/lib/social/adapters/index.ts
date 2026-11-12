import type { SocialPlatform } from "../types";
export type SocialAdapter = {
  platform: SocialPlatform;
  match(url: URL): boolean;
  normalize(url: URL): string;
  externalId(url: URL): string | undefined;
  embed(url: URL): string | undefined;
};
const clean = (url: URL) => {
  url.protocol = "https:";
  url.hash = "";
  for (const key of [...url.searchParams.keys()])
    if (/^(utm_|fbclid|igshid|si$|feature$)/i.test(key))
      url.searchParams.delete(key);
  return url.toString().replace(/\/$/, "");
};
export const socialAdapters: SocialAdapter[] = [
  {
    platform: "youtube",
    match: (u) =>
      [
        "youtube.com",
        "www.youtube.com",
        "m.youtube.com",
        "youtu.be",
        "www.youtu.be",
      ].includes(u.hostname),
    normalize: (u) => {
      const id = u.hostname.endsWith("youtu.be")
        ? u.pathname.split("/").filter(Boolean)[0]
        : u.pathname === "/shorts" || u.pathname.startsWith("/shorts/")
          ? u.pathname.split("/")[2]
          : u.searchParams.get("v") ||
            u.pathname.split("/").filter(Boolean).at(-1);
      const out = new URL(
        `https://www.youtube.com/watch?v=${encodeURIComponent(id || "")}`,
      );
      return clean(out);
    },
    externalId: (u) =>
      u.hostname.endsWith("youtu.be")
        ? u.pathname.split("/").filter(Boolean)[0]
        : u.searchParams.get("v") ||
          u.pathname.split("/").filter(Boolean).at(-1),
    embed: (u) => {
      const id = u.hostname.endsWith("youtu.be")
        ? u.pathname.split("/").filter(Boolean)[0]
        : u.searchParams.get("v") ||
          u.pathname.split("/").filter(Boolean).at(-1);
      return id
        ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
        : undefined;
    },
  },
  {
    platform: "instagram",
    match: (u) => ["instagram.com", "www.instagram.com"].includes(u.hostname),
    normalize: clean,
    externalId: (u) => u.pathname.split("/").filter(Boolean)[1],
    embed: (u) =>
      `https://www.instagram.com${u.pathname.replace(/\/$/, "")}/embed/`,
  },
  {
    platform: "facebook",
    match: (u) =>
      [
        "facebook.com",
        "www.facebook.com",
        "m.facebook.com",
        "fb.watch",
      ].includes(u.hostname),
    normalize: clean,
    externalId: (u) => u.pathname.split("/").filter(Boolean).at(-1),
    embed: (u) =>
      `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(clean(u))}&show_text=true`,
  },
  {
    platform: "x",
    match: (u) =>
      ["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(
        u.hostname,
      ),
    normalize: (u) => clean(u).replace("twitter.com", "x.com"),
    externalId: (u) => u.pathname.split("/").filter(Boolean).at(-1),
    embed: () => undefined,
  },
  {
    platform: "linkedin",
    match: (u) => ["linkedin.com", "www.linkedin.com"].includes(u.hostname),
    normalize: clean,
    externalId: (u) => u.pathname.split("/").filter(Boolean).at(-1),
    embed: (u) =>
      `https://www.linkedin.com${u.pathname.replace(/\/$/, "")}/embed`,
  },
  {
    platform: "other",
    match: () => true,
    normalize: clean,
    externalId: () => undefined,
    embed: () => undefined,
  },
];
export function resolveSocialUrl(input: string) {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Enter a valid https post link.");
  }
  if (url.protocol !== "https:")
    throw new Error("Only https links are supported.");
  if (url.username || url.password || url.port)
    throw new Error("Credentials and custom ports are not allowed in post links.");
  const adapter = socialAdapters.find((item) => item.match(url));
  if (!adapter) throw new Error("Unsupported link.");
  return {
    platform: adapter.platform,
    url: adapter.normalize(url),
    externalId: adapter.externalId(url),
    embedUrl: adapter.embed(url),
  };
}
