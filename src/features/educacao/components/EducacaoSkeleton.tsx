import Card from "@/components/ui/Card";

const PLACEHOLDER_CARDS = 6;

export default function EducacaoSkeleton() {
    return (
        <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6"
            aria-hidden="true"
        >
            {Array.from({ length: PLACEHOLDER_CARDS }).map((_, index) => (
                <Card key={index} className="flex flex-col gap-3 p-0 overflow-hidden">
                    <div className="h-40 w-full bg-(--color-dark)/10 animate-pulse" />
                    <div className="flex flex-col gap-2 p-4 pt-0">
                        <div className="h-4 w-3/4 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                        <div className="h-3 w-full rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                        <div className="h-3 w-2/3 rounded-(--radius-md) bg-(--color-dark)/10 animate-pulse" />
                    </div>
                </Card>
            ))}
        </div>
    );
}
