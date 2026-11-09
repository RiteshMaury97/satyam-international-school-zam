export default function GalleryAlbumLoading() {
  return (
    <main
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
      aria-label="Loading album photos"
    >
      <div className="mb-8 space-y-4">
        <div className="h-4 w-28 animate-pulse rounded bg-background-tertiary" />
        <div className="h-10 w-64 animate-pulse rounded bg-background-tertiary" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="aspect-square animate-pulse rounded-xl bg-background-tertiary"
          />
        ))}
      </div>
    </main>
  );
}
