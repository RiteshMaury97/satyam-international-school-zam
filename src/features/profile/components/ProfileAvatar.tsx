"use client";

import { useState } from "react";

export function ProfileAvatar({
  src,
  name,
  size = 72,
}: {
  src: string;
  name: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";
  const safeSrc = (() => {
    try {
      const url = new URL(src);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  })();
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full border-2 border-white bg-orange-100 font-extrabold text-orange-800 shadow-sm"
      style={{ width: size, height: size, fontSize: Math.max(18, size * 0.3) }}
      aria-label={`${name || "User"} profile photo`}
    >
      {safeSrc && !failed ? (
        // Plain img keeps provider avatars working without next/image host configuration.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={safeSrc}
          alt=""
          referrerPolicy="no-referrer"
          width={size}
          height={size}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        initials
      )}
    </span>
  );
}
