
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
        cargo,
        unidade,
        setor,
        ramal
    } = req.body || {};

    const obrigatorios = [
        { campo: 'Nome', valor: nome, max: 150 },
        { campo: 'Matrícula', valor: matricula, max: 50 },
        { campo: 'E-mail', valor: email, max: 150 },
        { campo: 'Unidade', valor: unidade, max: 50 }
    ];

    for (const { campo, valor, max } of obrigatorios) {
        if (typeof valor !== 'string' || !valor.trim()) {
            return res.status(400).json({
                error: `${campo} deve ser um texto válido.`
            });
        }

        if ([...valor].length > max) {
            return res.status(400).json({
                error: `${campo} deve ter no máximo ${max} caracteres.`
            });
        }
    }

    const opcionais = [
        { campo: 'Cargo', valor: cargo, max: 100 },
        { campo: 'Setor', valor: setor, max: 100 },
        { campo: 'Ramal', valor: ramal, max: 20 }
    ];

    for (const { campo, valor, max } of opcionais) {
        if (valor === undefined || valor === null) {
            continue;
        }

        if (typeof valor !== 'string' || [...valor].length > max) {
            return res.status(400).json({
                error: `${campo} deve ser um texto de até ${max} caracteres.`
            });
        }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({
            error: 'Informe um e-mail válido.'
        });
    }

    if (typeof senha !== 'string' || senha.length < 8 || !senha.trim()) {
        return res.status(400).json({
            error: 'A senha deve ter pelo menos 8 caracteres e não pode conter apenas espaços.'
        });
    }

    if (Buffer.byteLength(senha, 'utf8') > 72) {
        return res.status(400).json({
            error: 'A senha deve ter no máximo 72 bytes.'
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

    if (
        typeof identifier !== 'string' ||
        !identifier.trim() ||
        [...identifier].length > 150 ||
        typeof senha !== 'string' ||
        !senha.length
    ) {
        return res.status(400).json({
            error: 'Informe matrícula/e-mail e senha válidos.'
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

        if (!['requisitante', 'manutencao', 'administrador', 'almoxarife'].includes(user.role)) {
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
