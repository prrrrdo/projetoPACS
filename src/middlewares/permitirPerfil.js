
function permitirPerfil(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Você não tem permissão para esta operação.'
            });
        }

        next();
    };
}

module.exports = {
    permitirPerfil
};
