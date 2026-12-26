import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import { useProfile } from "@/features/perfil/hooks/useProfile";
import ProfileInfoForm from "@/features/perfil/components/ProfileInfoForm";
import ChangePasswordForm from "@/features/perfil/components/ChangePasswordForm";
import SecurityCard from "@/features/perfil/components/SecurityCard";
import ChangeEmailForm from "@/features/perfil/components/ChangeEmailForm";

export default function PerfilPage() {
    const { profile, isLoading, error, refetch, applyUpdate } = useProfile();

    return (
        <div className="flex flex-col gap-6 p-4 md:p-8 max-w-2xl mx-auto w-full">
            <h1 className="text-2xl font-medium text-(--color-dark)">Meu perfil</h1>

            {isLoading && <p className="text-sm text-(--color-muted)">Carregando perfil...</p>}

            {!isLoading && error && (
                <div className="flex flex-col items-start gap-3">
                    <p className="text-sm text-(--color-danger-text)">{error}</p>
                    <Button type="button" variant="secondary" onClick={() => void refetch()}>
                        Tentar novamente
                    </Button>
                </div>
            )}

            {!isLoading && !error && profile && (
                <>
                    <div className="flex items-center gap-3">
                        <Avatar name={profile.name} size="md" />
                        <div className="min-w-0">
                            <p className="text-base font-medium text-(--color-dark) truncate">{profile.name}</p>
                            <p className="text-sm text-(--color-muted) truncate">{profile.email}</p>
                        </div>
                    </div>

                    <ProfileInfoForm profile={profile} onSaved={applyUpdate} />
                    <ChangeEmailForm currentEmail={profile.email} />
                    <ChangePasswordForm />
                    <SecurityCard userId={profile.id} />
                </>
            )}
        </div>
    );
}
