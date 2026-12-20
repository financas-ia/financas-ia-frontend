import Card from "@/components/ui/Card";

function SkeletonBlock({ className = "" }: { className?: string }) {
    return <div className={`rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse ${className}`} />;
}

export default function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-6" aria-hidden="true">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {Array.from({ length: 4 }).map((_, index) => (
                    <Card key={index} className="flex items-center gap-4">
                        <SkeletonBlock className="w-11 h-11 shrink-0" />
                        <div className="flex flex-col gap-2 flex-1">
                            <SkeletonBlock className="h-3 w-16" />
                            <SkeletonBlock className="h-5 w-24" />
                        </div>
                    </Card>
                ))}
            </div>

            <Card className="flex flex-col gap-3">
                <SkeletonBlock className="h-5 w-40" />
                {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="flex items-center gap-3">
                        <SkeletonBlock className="w-9 h-9 shrink-0" />
                        <SkeletonBlock className="h-4 flex-1" />
                        <SkeletonBlock className="h-4 w-20" />
                    </div>
                ))}
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="flex flex-col gap-3">
                    <SkeletonBlock className="h-5 w-32" />
                    <SkeletonBlock className="h-56 w-full" />
                </Card>
                <Card className="flex flex-col gap-3">
                    <SkeletonBlock className="h-5 w-40" />
                    <SkeletonBlock className="h-56 w-full" />
                </Card>
            </div>

            <Card className="flex flex-col gap-3">
                <SkeletonBlock className="h-5 w-48" />
                <SkeletonBlock className="h-56 w-full" />
            </Card>
        </div>
    );
}
