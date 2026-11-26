
function autenticarPagina(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.redirect('/login.html');
    }

    req.user = req.session.user;

    // Evita armazenar páginas protegidas no cache do navegador.
    res.set('Cache-Control', 'no-store');
    res.set('Pragma', 'no-cache');

    next();
}

module.exports = {
    autenticarPagina
};
