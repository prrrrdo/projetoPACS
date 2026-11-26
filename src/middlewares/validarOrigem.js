
function validarOrigem(req, res, next) {
    const origin = req.get('Origin');
    const expected = `${req.protocol}://${req.get('host')}`;

    // Preserva a validação existente quando Origin está presente.
    if (origin !== undefined) {
        if (origin !== expected) {
            return res.status(403).json({
                error: 'Origem da requisição não permitida.'
            });
        }

        return next();
    }

    // Permite métodos seguros sem o cabeçalho Origin.
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
    }

    // Utiliza Referer como alternativa para operações de escrita.
    const referer = req.get('Referer');

    if (referer) {
        try {
            if (new URL(referer).origin === expected) {
                return next();
            }
        } catch {
            // Referer inválido: a requisição será rejeitada.
        }
    }

    return res.status(403).json({
        error: 'Origem da requisição não permitida.'
    });
}

module.exports = {
    validarOrigem
};
