/** Aviso para uma faixa de valor impossível; os valores vêm da máscara ("" quando vazio). */
export function getAmountRangeError(min: string, max: string): string | undefined {
    if (min && max && Number(min) > Number(max)) return "O máximo é menor que o mínimo.";
    return undefined;
}
