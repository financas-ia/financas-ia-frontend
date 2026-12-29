const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Opção que começa com o que foi digitado; a mesma letra repetida passa para a próxima. */
export function findByTyping(labels: string[], typed: string, current: number): number {
    const repeated = [...typed].every((char) => char === typed[0]);
    const query = plain(repeated ? typed[0] : typed);
    const start = repeated ? current + 1 : current;
    for (let step = 0; step < labels.length; step += 1) {
        const index = (start + step) % labels.length;
        if (plain(labels[index]).startsWith(query)) return index;
    }
    return -1;
}
