import Card from "@/components/ui/Card";

const PLACEHOLDER_ROWS = 6;

export default function TransactionsSkeleton() {
    return (
        <div className="flex flex-col gap-3" aria-hidden="true">
            {Array.from({ length: PLACEHOLDER_ROWS }).map((_, index) => (
                <Card key={index} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse shrink-0" />
                    <div className="flex flex-col gap-2 flex-1">
                        <div className="h-4 w-1/2 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                        <div className="h-3 w-1/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    </div>
                    <div className="h-4 w-20 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                </Card>
            ))}
        </div>
    );
}
