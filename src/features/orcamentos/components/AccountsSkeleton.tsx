const PLACEHOLDER_CARDS = 3;

export default function AccountsSkeleton() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" aria-hidden="true">
            {Array.from({ length: PLACEHOLDER_CARDS }).map((_, index) => (
                <div
                    key={index}
                    className="flex flex-col justify-between gap-6 rounded-(--radius-md) p-5 min-h-[180px] bg-(--color-dark)/10 animate-pulse"
                >
                    <div className="h-6 w-2/3 rounded-(--radius-md) bg-(--color-dark)/10" />
                    <div className="h-4 w-1/2 rounded-(--radius-md) bg-(--color-dark)/10" />
                    <div className="h-4 w-1/3 rounded-(--radius-md) bg-(--color-dark)/10" />
                </div>
            ))}
        </div>
    );
}
