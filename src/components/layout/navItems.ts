import {
    ArrowLeftRight,
    BarChart,
    BookOpen,
    ChartPie,
    FileSpreadsheet,
    Home,
    Landmark,
    Lightbulb,
    MessageSquare,
    TrendingUp,
    Wallet,
    type LucideIcon,
} from "lucide-react";

export interface NavItem {
    to: string;
    label: string;
    icon: LucideIcon;
    adminOnly?: boolean;
}

/** Item que abre o assistente sobre a tela, em vez de navegar. */
export const ASSISTANT_PATH = "/chatbot";

/** Destinos da barra inferior do celular, na ordem; os demais ficam em "Mais". */
export const BOTTOM_NAV_PATHS = ["/dashboard", "/transacoes", "/chatbot", "/investimentos"];

/** Itens de navegação do sidebar autenticado, na ordem definida pelo Figma. */
export const NAV_ITEMS: NavItem[] = [
    { to: "/dashboard", label: "Início", icon: Home },
    { to: "/transacoes", label: "Lançamentos", icon: ArrowLeftRight },
    { to: "/bancos", label: "Bancos", icon: Landmark },
    { to: "/orcamentos", label: "Orçamentos", icon: Wallet },
    { to: "/previsao", label: "Previsão", icon: TrendingUp },
    { to: "/insights", label: "Insights", icon: Lightbulb },
    { to: "/relatorio", label: "Relatório", icon: FileSpreadsheet },
    { to: "/investimentos", label: "Investimentos", icon: ChartPie },
    { to: "/educacao", label: "Educação", icon: BookOpen },
    { to: "/chatbot", label: "Assistente", icon: MessageSquare },
    { to: "/admin", label: "Painel Admin", icon: BarChart, adminOnly: true },
];
