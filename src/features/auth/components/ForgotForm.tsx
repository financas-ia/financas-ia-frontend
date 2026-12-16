import Input from "@/components/ui/Input";
import Button from '@/components/ui/Button';

// Icons
import emailIcon from "@/features/auth/assets/emailIcon.svg";

export default function ForgotForm(){
    
    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        alert("Enviando infos para o back!");
    };

    return(
        <>  
            <form onSubmit={handleSubmit} className="flex flex-col gap-(--space-form-gap) mt-5">
                <Input name="email" label="Endereço de e-mail" type="email" placeholder="Digite seu email" icon={emailIcon}/>
                <Input name="confirmarEmail" label="Confirmar endereço de e-mail" type="email" placeholder="Digite novamente seu email" icon={emailIcon}/>
                <Button size='md'>Enviar</Button> 
            </form>
        </>
    );

}