
function permitirPagina(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {

            if (['manutencao', 'administrador'].includes(req.user?.role)) {
                return res.redirect('/manutencao.html');
            }

            if (req.user?.role === 'requisitante') {
                return res.redirect('/requisitante.html');
            }

            return res.redirect('/login.html');
        }

        next();
    };
}

module.exports = {
    permitirPagina
};
