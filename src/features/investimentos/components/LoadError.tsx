import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

export default function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <Card className="flex flex-col items-start gap-3">
            <p role="alert" className="text-sm text-(--color-muted)">
                {message}
            </p>
            <Button type="button" variant="secondary" onClick={onRetry}>
                Tentar novamente
            </Button>
        </Card>
    );
}
