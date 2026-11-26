
const pool = require('../../config/database');
const bcrypt = require('bcrypt');

async function registrarUsuario(dados) {
    const {
        nome,
        matricula,
        email,
        senha,
        cargo,
        unidade,
        setor,
        ramal
    } = dados;

    const hashedPassword = await bcrypt.hash(senha, 10);

    return pool.query(
        `INSERT INTO users
            (nome, matricula, email, senha, cargo, unidade, setor, ramal, role)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'requisitante')
         RETURNING id, nome, email, unidade`,
        [
            nome,
            matricula,
            email,
            hashedPassword,
            cargo || null,
            unidade,
            setor || null,
            ramal || null
        ]
    );
}

async function buscarUsuarioPorIdentificador(identifier) {
    const result = await pool.query(
        `SELECT id, nome, matricula, email, cargo, ramal,
                unidade, setor, role, senha
         FROM users
         WHERE matricula = $1 OR email = $1`,
        [identifier]
    );

    return result.rows[0] || null;
}

async function validarSenha(senha, senhaHash) {
    return bcrypt.compare(senha, senhaHash);
}

module.exports = {
    registrarUsuario,
    buscarUsuarioPorIdentificador,
    validarSenha
};