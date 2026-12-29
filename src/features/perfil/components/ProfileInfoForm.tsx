import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import DatePicker from "@/components/ui/DatePicker";
import { todayIso } from "@/lib/dates";
import Button from "@/components/ui/Button";
import ProfilePhotoField from "@/features/auth/components/ui/ProfilePhotoField";
import { useProfileForm } from "@/features/perfil/hooks/useProfileForm";
import type { ProfileUser } from "@/features/perfil/types/profile";

interface ProfileInfoFormProps {
    profile: ProfileUser;
    onSaved: (profile: ProfileUser) => void;
}

export default function ProfileInfoForm({ profile, onSaved }: ProfileInfoFormProps) {
    const { values, errors, isSubmitting, handleChange, handleBlur, handleSubmit } = useProfileForm(profile, onSaved);

    return (
        <Card className="flex flex-col gap-(--space-form-gap)">
            <h2 className="text-lg font-medium text-(--color-dark)">Dados pessoais</h2>

            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap)">
                <Input
                    name="name"
                    label="Nome"
                    type="text"
                    value={values.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    error={errors.name}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <Input
                    name="email"
                    label="E-mail"
                    type="email"
                    value={profile.email}
                    disabled
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <Input
                    name="cpf"
                    label="CPF"
                    type="text"
                    value={profile.cpf}
                    disabled
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <Input
                    name="phoneNumber"
                    label="Telefone"
                    type="text"
                    inputMode="tel"
                    value={values.phoneNumber}
                    onChange={(e) => handleChange("phoneNumber", e.target.value)}
                    onBlur={() => handleBlur("phoneNumber")}
                    error={errors.phoneNumber}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <DatePicker
                    id="dateOfBirth"
                    label="Data de nascimento"
                    max={todayIso()}
                    startWithYears
                    value={values.dateOfBirth}
                    onChange={(value) => handleChange("dateOfBirth", value)}
                    onBlur={() => handleBlur("dateOfBirth")}
                    error={errors.dateOfBirth}
                    wrapperClassName="flex flex-col gap-[5px] w-full max-w-none"
                />

                <ProfilePhotoField
                    name="foto"
                    file={values.foto}
                    onChange={(e) => handleChange("foto", e.target.files?.[0] ?? null)}
                />

                <Button type="submit" variant="primary" className="self-start" disabled={isSubmitting}>
                    {isSubmitting ? "Salvando..." : "Salvar alterações"}
                </Button>
            </form>
        </Card>
    );
}
