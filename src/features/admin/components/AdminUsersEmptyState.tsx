import { Users } from "lucide-react";
import Card from "@/components/ui/Card";

export default function AdminUsersEmptyState() {
    return (
        <Card className="flex flex-col items-center justify-center gap-4 py-12 text-center">
            <Users className="w-10 h-10 text-(--color-muted)" aria-hidden="true" />
            <h2 className="text-lg font-medium text-(--color-dark)">Nenhum usuário cadastrado</h2>
            <p className="text-sm text-(--color-muted) max-w-sm">
                Ainda não há usuários cadastrados na plataforma.
            </p>
        </Card>
    );
}
