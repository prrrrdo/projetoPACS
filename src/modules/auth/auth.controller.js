
const authService = require('./auth.service');

function publicUser(user) {
    return {
        id: user.id,
        nome: user.nome,
        matricula: user.matricula,
        email: user.email,
        cargo: user.cargo,
        ramal: user.ramal,
        unidade: user.unidade,
        setor: user.setor,
        role: user.role
    };
}

async function register(req, res) {
    const {
        nome,
        matricula,
        email,
        senha,
        unidade
    } = req.body || {};

    if (!nome || !matricula || !email || !senha || !unidade) {
        return res.status(400).json({
            error: 'Preencha nome, matrícula, e-mail, senha e unidade.'
        });
    }

    if (String(senha).length < 8) {
        return res.status(400).json({
            error: 'A senha deve ter pelo menos 8 caracteres.'
        });
    }

    try {
        const result = await authService.registrarUsuario(req.body);

        return res.status(201).json({
            message: 'Cadastro realizado com sucesso!',
            user: result.rows[0]
        });

    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({
                error: 'Matrícula ou e-mail já cadastrado.'
            });
        }

        console.error('Erro no cadastro:', err.message);

        return res.status(500).json({
            error: 'Erro ao cadastrar usuário.'
        });
    }
}

async function login(req, res) {
    const { identifier, senha } = req.body || {};

    if (!identifier || !senha) {
        return res.status(400).json({
            error: 'Informe matrícula/e-mail e senha.'
        });
    }

    try {
        const user = await authService.buscarUsuarioPorIdentificador(identifier);

        if (!user) {
            return res.status(401).json({
                error: 'Usuário ou senha inválidos.'
            });
        }

        const match = await authService.validarSenha(senha, user.senha);

        if (!match) {
            return res.status(401).json({
                error: 'Usuário ou senha inválidos.'
            });
        }

        if (!['requisitante', 'manutencao'].includes(user.role)) {
            return res.status(403).json({
                error: 'Perfil de usuário não autorizado.'
            });
        }

        req.session.regenerate((err) => {
            if (err) {
                console.error('Erro ao criar sessão:', err.message);

                return res.status(500).json({
                    error: 'Não foi possível iniciar a sessão.'
                });
            }

            req.session.user = publicUser(user);

            req.session.save((saveErr) => {
                if (saveErr) {
                    console.error('Erro ao salvar sessão:', saveErr.message);

                    return res.status(500).json({
                        error: 'Não foi possível salvar a sessão.'
                    });
                }

                return res.json({
                    message: 'Login realizado com sucesso!',
                    user: publicUser(user)
                });
            });
        });

    } catch (err) {
        console.error('Erro no login:', err.message);

        return res.status(500).json({
            error: 'Erro no servidor durante o login.'
        });
    }
}

function logout(req, res) {
    if (!req.session) {
        return res.json({ message: 'Sessão encerrada.' });
    }

    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                error: 'Não foi possível encerrar a sessão.'
            });
        }

        res.clearCookie('pacs.sid', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax'
        });

        return res.json({
            message: 'Logout realizado com sucesso.'
        });
    });
}

function me(req, res) {
    return res.json({ user: req.user });
}

module.exports = {
    register,
    login,
    logout,
    me
};
