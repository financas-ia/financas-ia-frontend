import Card from "@/components/ui/Card";

export default function AdminStatsSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
            {Array.from({ length: 3 }).map((_, index) => (
                <Card key={index} className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse shrink-0" />
                    <div className="flex flex-col gap-2 flex-1">
                        <div className="h-3 w-1/2 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                        <div className="h-5 w-1/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    </div>
                </Card>
            ))}
        </div>
    );
}
