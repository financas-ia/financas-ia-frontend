import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

/**
 * Rede de segurança de última instância: sem isso, qualquer erro não tratado
 * durante o render (ex. um campo inesperadamente nulo vindo da API) derruba
 * a árvore inteira do React e deixa a tela em branco, sem nenhuma pista pro
 * usuário do que aconteceu.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    state: ErrorBoundaryState = { hasError: false };

    static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error("Erro não tratado na interface:", error, info.componentStack);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center gap-4 min-h-screen p-6 text-center bg-(--color-background)">
                    <h1 className="text-xl font-medium text-(--color-dark)">Algo deu errado</h1>
                    <p className="text-sm text-(--color-muted) max-w-sm">
                        Ocorreu um erro inesperado nesta tela. Recarregue a página para continuar.
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 rounded-(--radius-md) bg-(--color-primary) text-(--color-background) shadow-(--shadow-sm) hover:opacity-80 transition-opacity duration-200"
                    >
                        Recarregar
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
