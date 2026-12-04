// Zamienia przykład kodu na bezpieczny HTML do <pre>: znaki specjalne jako encje,
// nawiasy klamrowe jako &#123; i &#125; (tak jak każe AGENTS.md dla treści w plikach .astro).
export const kodHtml = (kod: string) =>
  kod
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
