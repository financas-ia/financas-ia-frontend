interface PlaceholderPageProps {
    title: string;
}

/** Página temporária para rotas cujo conteúdo definitivo será feito em épicos futuros. */
export default function PlaceholderPage({ title }: PlaceholderPageProps) {
    return (
        <div className="flex items-center justify-center h-full min-h-[60vh]">
            <h1 className="text-2xl font-medium text-(--color-dark)">{title}</h1>
        </div>
    );
}
