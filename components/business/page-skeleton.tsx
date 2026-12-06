import { Skeleton, SkeletonCard, SkeletonList } from "@/components/ui/skeleton";

/** 移动端路由骨架：沿用移动端内容宽度与间距 */
export function MobilePageSkeleton() {
  return (
    <div className="mx-auto w-full max-w-mobile space-y-4 p-4">
      <SkeletonCard />
      <div className="grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-20 rounded-xl" />
        ))}
      </div>
      <SkeletonList rows={3} />
    </div>
  );
}

/** 后台路由骨架：指标卡 + 内容区 */
export function AdminPageSkeleton() {
  return (
    <div className="space-y-5 p-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-24" />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
      <SkeletonList rows={4} />
    </div>
  );
}
