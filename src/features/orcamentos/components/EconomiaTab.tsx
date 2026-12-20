import Card from "@/components/ui/Card";

/** Aba sem design definido ainda — mantida como placeholder até a próxima entrega. */
export default function EconomiaTab() {
    return (
        <Card className="flex flex-col items-center justify-center gap-2 py-12 text-center">
            <h2 className="text-lg font-medium text-(--color-dark)">Em breve</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Essa seção ainda está em desenvolvimento.
            </p>
        </Card>
    );
}
