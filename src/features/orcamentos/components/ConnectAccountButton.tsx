import { PluggyConnect } from "react-pluggy-connect";
import Button from "@/components/ui/Button";
import InstitutionPicker from "@/features/orcamentos/components/InstitutionPicker";
import { INCLUDE_SANDBOX, usePluggyConnect } from "@/features/orcamentos/hooks/usePluggyConnect";
import { getCurrentTheme } from "@/lib/theme";

interface ConnectAccountButtonProps {
    /** Chamado após o item ser salvo com sucesso no backend, para recarregar a listagem. */
    onConnected: () => void;
    variant?: "primary" | "secondary";
}

/**
 * Botão de entrada do fluxo de conexão de conta bancária via Pluggy Connect.
 * O próprio SDK (`react-pluggy-connect`) renderiza seu modal/overlay quando
 * `connectToken` está disponível; não é necessário um modal próprio.
 */
export default function ConnectAccountButton({ onConnected, variant = "primary" }: ConnectAccountButtonProps) {
    const {
        connectToken,
        institutions,
        institutionId,
        selectInstitution,
        isWidgetOpen,
        isFetchingToken,
        isImporting,
        startConnect,
        handleSuccess,
        handleError,
        handleLoadError,
        handleClose,
    } = usePluggyConnect(onConnected);

    return (
        <>
            <Button type="button" variant={variant} onClick={startConnect} disabled={isFetchingToken || isImporting}>
                {isImporting ? "Importando..." : isFetchingToken ? "Conectando..." : "Conectar conta"}
            </Button>
            {institutions && (
                <InstitutionPicker institutions={institutions} onSelect={selectInstitution} onClose={handleClose} />
            )}
            {isWidgetOpen && connectToken && (
                <PluggyConnect
                    connectToken={connectToken}
                    onSuccess={handleSuccess}
                    onError={handleError}
                    onLoadError={handleLoadError}
                    includeSandbox={INCLUDE_SANDBOX}
                    selectedConnectorId={institutionId}
                    theme={getCurrentTheme()}
                    onClose={handleClose}
                />
            )}
        </>
    );
}
