import { Link } from "react-router-dom";
import Card from "@/components/ui/Card";

export default function EmptyPortfolio() {
    return (
        <Card className="flex flex-col items-start gap-2">
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhum investimento importado</h2>
            <p className="text-sm text-(--color-muted)">
                Os investimentos chegam quando um banco é conectado ou sincronizado. Nem todo banco envia esses dados, então
                a carteira pode ficar vazia mesmo que você invista.
            </p>
            <Link
                to="/bancos"
                className="rounded-(--radius-md) py-2 text-sm font-medium text-(--color-primary) underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-(--color-primary)"
            >
                Ir para Bancos
            </Link>
        </Card>
    );
}
