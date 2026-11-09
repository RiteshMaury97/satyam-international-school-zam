import Image from "next/image";
import { CldImage } from "next-cloudinary";
import type { GalleryPhoto } from "@/lib/gallery-data";

const BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAzMiAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzIiIGhlaWdodD0iMjQiIGZpbGw9IiNlNWU3ZWIiLz48L3N2Zz4=";

type GalleryImageProps = {
  photo: GalleryPhoto;
  sizes: string;
  className?: string;
  priority?: boolean;
  onError?: () => void;
};

export function GalleryImage({
  photo,
  sizes,
  className,
  priority = false,
  onError,
}: GalleryImageProps) {
  if (photo.publicId) {
    return (
      <CldImage
        src={photo.publicId}
        alt={photo.title}
        width={1200}
        height={900}
        crop="fill"
        gravity="auto"
        format="auto"
        quality="auto"
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        priority={priority}
        placeholder="blur"
        blurDataURL={photo.blurDataUrl || BLUR_PLACEHOLDER}
        onError={onError}
        className={className}
      />
    );
  }

  return (
    <Image
      src={photo.secureUrl}
      alt={photo.title}
      width={1200}
      height={900}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      priority={priority}
      placeholder="blur"
      blurDataURL={photo.blurDataUrl || BLUR_PLACEHOLDER}
      onError={onError}
      unoptimized
      className={className}
    />
  );
}
