import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-200/60 dark:bg-zinc-700/40",
        className
      )}
      {...props}
    />
  )
}

// Skeleton pro kartu studenta
function StudentCardSkeleton() {
  return (
    <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 py-4 px-6 shadow-xl shadow-black/5 dark:shadow-black/30">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1 space-y-3 w-full">
          <div className="flex items-start gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-48" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pl-8">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-56" />
          </div>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-6 w-16" />
        </div>
      </div>
    </div>
  )
}

// Skeleton pro kartu třídy
function ClassCardSkeleton() {
  return (
    <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 py-4 px-6 shadow-xl shadow-black/5 dark:shadow-black/30">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <Skeleton className="w-12 h-12 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-7 w-24" />
            <Skeleton className="h-4 w-32" />
            <div className="flex gap-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-20" />
            </div>
          </div>
        </div>
        <Skeleton className="h-5 w-5" />
      </div>
    </div>
  )
}

// Skeleton pro detail třídy - hlavní info
function ClassDetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Zpět tlačítko */}
      <Skeleton className="h-9 w-20" />

      {/* Hlavní karta */}
      <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Skeleton className="w-14 h-14 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-9 w-32" />
              <Skeleton className="h-5 w-40" />
            </div>
          </div>
          <Skeleton className="h-8 w-16" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30">
              <Skeleton className="w-5 h-5" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Seznam studentů */}
      <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Skeleton className="w-5 h-5" />
            <Skeleton className="h-6 w-36" />
          </div>
          <Skeleton className="h-6 w-24" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <StudentInClassSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}

// Skeleton pro studenta v seznamu třídy
function StudentInClassSkeleton() {
  return (
    <div className="p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30 border border-white/10 dark:border-zinc-700/30">
      <div className="flex items-start gap-3">
        <Skeleton className="w-8 h-8 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-48" />
          <div className="flex gap-1.5">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-5 w-12" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Skeleton pro profil uživatele
function ProfileSkeleton() {
  return (
    <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-4 w-48" />

        {/* Info rows */}
        <div className="space-y-4 pt-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="w-5 h-5" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-40" />
              </div>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
    </div>
  )
}

// Skeleton pro Discord kartu
function DiscordCardSkeleton() {
  return (
    <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
      <div className="flex items-center gap-2 mb-4">
        <Skeleton className="w-5 h-5" />
        <Skeleton className="h-6 w-40" />
      </div>
      <Skeleton className="h-4 w-56 mb-6" />

      <div className="flex items-center gap-4">
        <Skeleton className="w-16 h-16 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
    </div>
  )
}

// Skeleton pro vyhledávací formulář
function SearchFormSkeleton() {
  return (
    <div className="backdrop-blur-2xl bg-white/60 dark:bg-zinc-900/20 rounded-xl border border-gray-200/50 dark:border-white/10 p-6 shadow-xl shadow-black/5 dark:shadow-black/30">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Skeleton className="w-5 h-5" />
          <Skeleton className="h-6 w-28" />
        </div>
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  )
}

export {
  Skeleton,
  StudentCardSkeleton,
  ClassCardSkeleton,
  ClassDetailSkeleton,
  StudentInClassSkeleton,
  ProfileSkeleton,
  DiscordCardSkeleton,
  SearchFormSkeleton,
}
