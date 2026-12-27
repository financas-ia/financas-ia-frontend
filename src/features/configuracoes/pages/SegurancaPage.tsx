import Button from "@/components/ui/Button";
import SessionsCard from "@/features/configuracoes/components/SessionsCard";
import ChangeEmailForm from "@/features/perfil/components/ChangeEmailForm";
import ChangePasswordForm from "@/features/perfil/components/ChangePasswordForm";
import SecurityCard from "@/features/perfil/components/SecurityCard";
import { useProfile } from "@/features/perfil/hooks/useProfile";

export default function SegurancaPage() {
    const { profile, isLoading, error, refetch } = useProfile();

    if (isLoading) return <p className="text-sm text-(--color-muted)">Carregando...</p>;

    if (error || !profile) {
        return (
            <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-(--color-danger-text)">{error ?? "Não foi possível carregar sua conta."}</p>
                <Button type="button" variant="secondary" onClick={() => void refetch()}>
                    Tentar novamente
                </Button>
            </div>
        );
    }

    return (
        <>
            <ChangeEmailForm currentEmail={profile.email} />
            <ChangePasswordForm />
            <SecurityCard userId={profile.id} />
            <SessionsCard />
        </>
    );
}
