
const pool = require('../../config/database');

async function listarTodos() {
    const result = await pool.query(`
        SELECT
            c.id,
            c.numero_contrato,
            c.objeto,
            e.nome AS empresa_nome
        FROM contratos c
        JOIN empresas e ON c.empresa_id = e.id
        ORDER BY e.nome ASC
    `);

    return result.rows;
}

module.exports = {
    listarTodos
};
