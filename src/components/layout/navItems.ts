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

/** Itens de navegação do sidebar autenticado, na ordem definida pelo Figma. */
export const NAV_ITEMS: NavItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: Home },
    { to: "/transacoes", label: "Transações", icon: ArrowLeftRight },
    { to: "/bancos", label: "Bancos", icon: Landmark },
    { to: "/orcamentos", label: "Orçamentos", icon: Wallet },
    { to: "/previsao", label: "Previsão", icon: TrendingUp },
    { to: "/insights", label: "Insights", icon: Lightbulb },
    { to: "/relatorio", label: "Relatório", icon: FileSpreadsheet },
    { to: "/investimentos", label: "Investimentos", icon: ChartPie },
    { to: "/educacao", label: "Educação", icon: BookOpen },
    { to: "/chatbot", label: "Chatbot", icon: MessageSquare },
    { to: "/admin", label: "Painel Admin", icon: BarChart, adminOnly: true },
];
