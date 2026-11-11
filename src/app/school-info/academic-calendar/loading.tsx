import { Skeleton } from "@/components/shared/ui/Skeleton";

export default function AcademicCalendarLoading() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading academic calendar"
      className="min-h-[70vh] bg-background-primary"
    >
      <header className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <Skeleton className="h-3 w-36 bg-white/20" />
        <Skeleton className="mt-6 h-14 w-2/3 bg-white/20" />
        <Skeleton className="mt-5 h-5 w-80 max-w-full bg-white/20" />
      </header>
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:px-8">
        <Skeleton className="h-20" />
        <Skeleton className="h-20" />
        <Skeleton className="h-[420px] sm:col-span-2" />
      </div>
    </main>
  );
}
