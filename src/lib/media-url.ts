type MediaReference = {
  path?: string | null;
  url?: string | null;
};

function isUrl(value: string) {
  return /^https?:\/\//i.test(value);
}

export function getMediaUrl({
  path,
  url,
}: MediaReference) {
  const storedPath = path?.trim() || "";
  const storedUrl = url?.trim() || "";

  if (storedPath.startsWith("https://")) return storedPath;
  if (storedPath.startsWith("/")) {
    const endpoint =
      process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim().replace(/\/$/, "");
    return endpoint ? `${endpoint}${storedPath}` : storedPath;
  }
  if (isUrl(storedUrl)) return storedUrl;

  return storedUrl || storedPath;
}
