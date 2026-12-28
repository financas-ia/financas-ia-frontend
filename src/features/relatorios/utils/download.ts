/** Salva o conteúdo como arquivo e libera a URL temporária. */
export function saveFile(content: Blob, filename: string): void {
    const url = URL.createObjectURL(content);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Alguns navegadores só começam o download depois do clique retornar.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
