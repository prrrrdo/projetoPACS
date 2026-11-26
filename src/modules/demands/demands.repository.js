
const pool = require('../../config/database');

async function listarTodas() {
    const result = await pool.query(`
        SELECT d.id, d.location, d.description, d.status, d.created_at,
               u.nome AS solicitante, u.unidade, u.setor
        FROM demands d
        JOIN users u ON d.user_id = u.id
        ORDER BY d.created_at DESC
    `);

    return result.rows;
}

async function listarPorUsuario(userId) {
    const result = await pool.query(
        'SELECT * FROM demands WHERE user_id = $1 ORDER BY created_at DESC',
        [userId]
    );

    return result.rows;
}

async function buscarPorId(id) {
    const result = await pool.query(`
        SELECT d.id, d.location, d.description, d.status, d.created_at,
               u.id AS user_id, u.nome, u.matricula, u.cargo,
               u.unidade, u.setor, u.ramal
        FROM demands d
        JOIN users u ON d.user_id = u.id
        WHERE d.id = $1
    `, [id]);

    return result.rows[0] || null;
}

async function criar(userId, location, description) {
    const result = await pool.query(
        `INSERT INTO demands (user_id, location, description, status)
         VALUES ($1, $2, $3, 'Pendente')
         RETURNING id, location, description, status, created_at`,
        [userId, location, description]
    );

    return result.rows[0];
}

async function atualizarStatus(id, status) {
    const result = await pool.query(
        'UPDATE demands SET status = $1 WHERE id = $2 RETURNING *',
        [status, id]
    );

    return result.rows[0] || null;
}

module.exports = {
    listarTodas,
    listarPorUsuario,
    buscarPorId,
    criar,
    atualizarStatus
};
