import Card from "@/components/ui/Card";

export default function ArticleSkeleton() {
    return (
        <Card className="flex flex-col gap-4 p-0 overflow-hidden" aria-hidden="true">
            <div className="h-56 md:h-72 w-full bg-(--color-dark)/10 animate-pulse" />
            <div className="flex flex-col gap-3 p-4 md:p-6">
                <div className="h-6 w-3/4 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                <div className="h-3 w-1/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                <div className="h-3 w-full rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse mt-3" />
                <div className="h-3 w-full rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                <div className="h-3 w-2/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
            </div>
        </Card>
    );
}
