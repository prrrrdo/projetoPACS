
function autenticar(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            error: 'Autenticação necessária.'
        });
    }

    req.user = req.session.user;

    next();
}

module.exports = {
    autenticar
};
