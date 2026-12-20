import Card from "@/components/ui/Card";

const PLACEHOLDER_CARDS = 3;

export default function CategoryLimitsSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
            {Array.from({ length: PLACEHOLDER_CARDS }).map((_, index) => (
                <Card key={index} className="flex flex-col gap-3 min-h-[180px]">
                    <div className="h-4 w-1/2 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    <div className="h-6 w-2/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    <div className="h-2 w-full rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    <div className="h-3 w-1/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                </Card>
            ))}
        </div>
    );
}
