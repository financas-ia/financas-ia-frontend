import { BookOpen } from "lucide-react";
import Card from "@/components/ui/Card";

export default function EducacaoEmptyState() {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <BookOpen className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhum conteúdo disponível ainda</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Em breve novos artigos de educação financeira serão publicados aqui.
            </p>
        </Card>
    );
}
