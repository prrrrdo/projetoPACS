/**
 * Escapa caracteres especiais para inserção segura
 * de valores dinâmicos em conteúdo HTML.
 */
function escapeHTML(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const FUSO_BRASILIA = 'America/Sao_Paulo';

function formatarDataBrasilia(valor, { comHora = false } = {}) {
    if (!valor) return '—';

    const data = new Date(valor);
    const opcoes = { timeZone: FUSO_BRASILIA };
    return comHora
        ? data.toLocaleString('pt-BR', opcoes)
        : data.toLocaleDateString('pt-BR', opcoes);
}
