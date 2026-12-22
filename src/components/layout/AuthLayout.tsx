// Funcionalidades
import {useNavigate, useLocation} from 'react-router-dom'
import { useTheme } from "@/hooks/useTheme";

// Componentes
import Chip from "../ui/Chip";

// Icons
import loginIcon from "/loginIcon.svg";
import cadastroIcon from "/cadastroIcon.svg";
import loginIconDark from "/loginIconDark.svg";
import cadastroIconLight from "/cadastroIconLight.svg";

// Images
import loginImage from "/loginImage.svg";
import cadastroImage from "/cadastroImage.svg";
import forgotImage from "/forgotImage.svg"

interface AuthLayoutProps {
    children: React.ReactNode;
}

export default function AuthLayout( { children }: AuthLayoutProps ) {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme } = useTheme();
  const currentPage = location.pathname.replace('/', '');
  /**
   * `icon` é sempre claro: é mostrado no chip ativo, cujo fundo (--color-primary)
   * continua um roxo médio nos dois temas. `iconInactive` precisa trocar com o
   * tema: o chip inativo usa --color-background como fundo, que vira escuro no
   * tema escuro — nesse caso o ícone também precisa ser claro, senão some.
   */
  const pageStates = {
    login: {
      image: loginImage,
      icon: loginIcon,
      iconInactive: theme === "dark" ? loginIcon : loginIconDark,
      label: "Login",
      title: "Já faz parte do PredictIA?",
      subtitle: "Por favor, insira suas credenciais para fazer o login"
    },
    cadastro: {
      image: cadastroImage,
      icon: cadastroIconLight,
      iconInactive: theme === "dark" ? cadastroIconLight : cadastroIcon,
      label: "Cadastre-se",
      title: "Faça parte do PredictIA ",
      subtitle: "Crie sua conta de maneira gratuita"

    },
    'recuperar-senha': {
      image: forgotImage,
      icon: null,
      iconInactive: null,
      label: "Recuperar",
      title: "Esqueceu a senha?",
      subtitle: "Digite seu endereço de e-mail. Enviaremos um token para a recuperação de senha"
    }
  }
  const config = pageStates[currentPage as keyof typeof pageStates] || pageStates.login;

  return (
    <div className="flex flex-row w-full p-10">
      <div className="flex flex-col items-center w-full lg:w-[60%] lg:mt-10">
        <img src={theme === "dark" ? "/logoWhite.svg" : "/logoDark.svg"} alt="Logo" className="w-[70%] md:w-[40%] lg:w-[30%] mb-8" />
        <div className="flex md:flex-row flex-col  gap-3.5">
          <Chip active={currentPage === 'login'} onClick={() => navigate("/login")} icon={currentPage === 'login' ? pageStates.login.icon : pageStates.login.iconInactive}>Login</Chip>
          <Chip active={currentPage === 'cadastro'} onClick={() => navigate("/cadastro")} icon={currentPage === 'cadastro' ? pageStates.cadastro.icon : pageStates.cadastro.iconInactive}>Cadastre-se</Chip>
        </div>
        <h1 className="text-3xl lg:text-4xl font-semibold text-(--color-dark) mt-6">{config.title}</h1>
        <p className="text-base lg:text-lg text-(--color-muted) text-center lg:px-[30%] mt-2">{config.subtitle}</p>
        <div className='w-full max-w-[400px] px-2'>
          {children}
        </div>
      </div>
      <div className="hidden lg:flex lg:w-[40%] align-center justify-center mt-10">
        <div className="relative w-[63%] aspect-[3/5] flex items-center justify-center rounded-(--radius-lg) bg-gradient-to-br from-(--color-primary) to-(--color-secondary) shadow-(--shadow-lg)">
          <img
            src={config.image}
            alt={`Imagem de ${config.label}`}
            className="relative animate-[float_6s_ease-in-out_infinite]"
          />
        </div>
      </div>
    </div>
  );
}

