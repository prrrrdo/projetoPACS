
function validarOrigem(req, res, next) {
    const origin = req.get('Origin');

    if (origin) {
        const expected = `${req.protocol}://${req.get('host')}`;

        if (origin !== expected) {
            return res.status(403).json({
                error: 'Origem da requisição não permitida.'
            });
        }
    }

    next();
}

module.exports = {
    validarOrigem
};
