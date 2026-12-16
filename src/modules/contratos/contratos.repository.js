
const pool = require('../../config/database');

// ==================================================
// CAMPOS EDITÁVEIS
// ==================================================

const CAMPOS_EDITAVEIS = [
    'numero_contrato',
    'objeto',
    'numero_sei',
    'empresa_nome',
    'nome_fantasia',
    'cnpj',
    'representante',
    'telefone',
    'email',
    'data_inicio',
    'data_fim',
    'valor_global',
    'gestor',
    'fiscal_titular',
    'fiscal_substituto',
    'supervisor',
    'observacoes',
    'situacao'
];

// ==================================================
// PADRONIZAÇÃO DOS CAMPOS DE RETORNO
// ==================================================

const CAMPOS_RETORNO = CAMPOS_EDITAVEIS.map(campo => {
    if (campo === 'data_inicio' || campo === 'data_fim') {
        return `TO_CHAR(${campo}, 'YYYY-MM-DD') AS ${campo}`;
    }

    return campo;
}).join(', ');

// ==================================================
// LISTAR CONTRATOS
// ==================================================

async function listarTodos() {
    const result = await pool.query(`
        SELECT
            id,
            numero_contrato,
            objeto,
            empresa_nome,
            numero_sei,
            cnpj,
            TO_CHAR(data_inicio, 'YYYY-MM-DD') AS data_inicio,
            TO_CHAR(data_fim, 'YYYY-MM-DD') AS data_fim,
            valor_global,
            situacao
        FROM contratos
        ORDER BY numero_contrato ASC
    `);

    return result.rows;
}

// ==================================================
// BUSCAR CONTRATO POR ID
// ==================================================

async function buscarPorId(id) {
    const result = await pool.query(`
        SELECT
            id,
            ${CAMPOS_RETORNO},
            created_at,
            updated_at
        FROM contratos
        WHERE id = $1
    `, [id]);

    return result.rows[0] || null;
}

// ==================================================
// CADASTRAR CONTRATO
// ==================================================

async function criar(dados) {
    const valores = CAMPOS_EDITAVEIS.map(
        campo => dados[campo] ?? null
    );

    const parametros = CAMPOS_EDITAVEIS.map(
        (_, indice) => `$${indice + 1}`
    );

    const result = await pool.query(`
        INSERT INTO contratos (
            ${CAMPOS_EDITAVEIS.join(', ')}
        )
        VALUES (
            ${parametros.join(', ')}
        )
        RETURNING
            id,
            ${CAMPOS_RETORNO},
            created_at,
            updated_at
    `, valores);

    return result.rows[0];
}

// ==================================================
// ATUALIZAR CONTRATO
// ==================================================

async function atualizar(id, dados) {
    const valores = CAMPOS_EDITAVEIS.map(
        campo => dados[campo] ?? null
    );

    const atribuicoes = CAMPOS_EDITAVEIS.map(
        (campo, indice) => `${campo} = $${indice + 1}`
    );

    valores.push(id);

    const result = await pool.query(`
        UPDATE contratos
        SET
            ${atribuicoes.join(', ')},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $${valores.length}
        RETURNING
            id,
            ${CAMPOS_RETORNO},
            created_at,
            updated_at
    `, valores);

    return result.rows[0] || null;
}

// ==================================================
// EXPORTAÇÕES
// ==================================================

module.exports = {
    listarTodos,
    buscarPorId,
    criar,
    atualizar
};