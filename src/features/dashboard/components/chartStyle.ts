/** Aparência comum dos gráficos: grade discreta e texto nas cores de texto, não nas das séries. */
export const AXIS_PROPS = { stroke: "var(--color-muted)", fontSize: 12, tickLine: false, axisLine: false } as const;

export const GRID_PROPS = { stroke: "var(--color-border)", vertical: false } as const;

export const TOOLTIP_PROPS = {
    contentStyle: {
        borderRadius: 10,
        border: "1px solid var(--color-border)",
        background: "var(--color-surface)",
        color: "var(--color-dark)",
    },
    itemStyle: { color: "var(--color-dark)" },
    cursor: { fill: "var(--color-primary)", fillOpacity: 0.08, stroke: "var(--color-border)" },
} as const;

/** Valores curtos no eixo: 1500 → "1,5 mil". */
export function formatAxisValue(value: number): string {
    return value.toLocaleString("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
}
