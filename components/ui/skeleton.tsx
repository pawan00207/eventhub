import { cn } from '@/lib/utils'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'rounded' | 'circle'
}

function Skeleton({ className, variant = 'default', ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-slate-200/80 dark:bg-zinc-800/80',
        variant === 'default' && 'rounded-md',
        variant === 'rounded' && 'rounded-2xl',
        variant === 'circle' && 'rounded-full',
        className
      )}
      {...props}
    />
  )
}

// ─── Compound Skeletons ───────────────────────────────────────────────────────

function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white/80 shadow-[0_20px_80px_-35px_rgba(15,23,42,0.15)] backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70">
      <Skeleton className="h-48 w-full rounded-none" />
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
          <Skeleton variant="rounded" className="h-6 w-16 flex-shrink-0" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-1/2" />
          <Skeleton className="h-3.5 w-2/5" />
          <Skeleton className="h-3.5 w-1/3" />
        </div>
        <div className="flex gap-3">
          <Skeleton variant="circle" className="h-9 flex-1" />
          <Skeleton variant="circle" className="h-9 w-20" />
        </div>
      </div>
    </div>
  )
}

function StatCardSkeleton() {
  return (
    <div className="glass-panel rounded-[1.5rem] p-5">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-8 w-12" />
        </div>
        <Skeleton variant="rounded" className="h-11 w-11" />
      </div>
    </div>
  )
}

function RegistrationRowSkeleton() {
  return (
    <div className="flex items-center justify-between rounded-[1.25rem] border border-slate-200/70 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-zinc-900/60">
      <div className="flex gap-4">
        <Skeleton className="hidden h-16 w-16 flex-shrink-0 rounded-xl sm:block" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
      <div className="flex gap-2">
        <Skeleton variant="circle" className="h-8 w-20" />
        <Skeleton variant="circle" className="h-8 w-24" />
        <Skeleton variant="circle" className="h-8 w-16" />
      </div>
    </div>
  )
}

function ProfileSkeleton() {
  return (
    <div className="glass-panel rounded-[2rem] p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-7 w-36" />
        </div>
        <Skeleton variant="circle" className="h-9 w-9" />
      </div>
      <Skeleton variant="rounded" className="h-24 w-full" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Skeleton variant="rounded" className="h-20 w-full" />
        <Skeleton variant="rounded" className="h-20 w-full" />
      </div>
    </div>
  )
}

function AdminTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="glass-panel rounded-[2rem] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200/50 dark:border-white/10">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-6 w-40" />
        </div>
        <div className="flex gap-2">
          <Skeleton variant="circle" className="h-9 w-28" />
          <Skeleton variant="circle" className="h-9 w-28" />
        </div>
      </div>
      {/* Column headers */}
      <div className="grid grid-cols-6 gap-4 px-6 py-3 border-b border-slate-200/50 dark:border-white/10">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-3.5 w-full" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="grid grid-cols-6 gap-4 px-6 py-4 border-b border-slate-100/50 dark:border-white/5 last:border-0">
          {Array.from({ length: 6 }).map((_, j) => (
            <Skeleton key={j} className="h-4 w-full" style={{ opacity: 1 - i * 0.08 }} />
          ))}
        </div>
      ))}
    </div>
  )
}

function ChartSkeleton({ height = 300 }: { height?: number }) {
  return (
    <div
      className="glass-panel rounded-[2rem] p-6 flex flex-col gap-4"
      style={{ minHeight: height + 80 }}
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-6 w-48" />
      </div>
      <Skeleton variant="rounded" className="flex-1 w-full" style={{ height }} />
    </div>
  )
}

export {
  Skeleton,
  EventCardSkeleton,
  StatCardSkeleton,
  RegistrationRowSkeleton,
  ProfileSkeleton,
  AdminTableSkeleton,
  ChartSkeleton,
}
