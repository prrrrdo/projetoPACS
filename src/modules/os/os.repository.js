const pool = require('../../config/database');

// ==================================================
// OBTER CONEXÃO
// ==================================================

async function obterConexao() {
    return pool.connect();
}

// ==================================================
// CRIAR ORDEM DE SERVIÇO
// ==================================================

async function criar(demandId, specialty, instructions, contratoId) {
    const result = await pool.query(
        `INSERT INTO ordens_servico
            (
                demand_id,
                specialty,
                instructions,
                contrato_id,
                status
            )
         VALUES ($1, $2, $3, $4, 'Aberta')
         RETURNING *`,
        [
            demandId,
            specialty,
            instructions || null,
            contratoId || null
        ]
    );

    return result.rows[0];
}

// ==================================================
// LISTAR ORDENS DE SERVIÇO POR DEMANDA
// ==================================================

async function listarPorDemanda(demandId) {
    const result = await pool.query(
        `SELECT *
         FROM ordens_servico
         WHERE demand_id = $1
         ORDER BY created_at DESC`,
        [demandId]
    );

    return result.rows;
}

// ==================================================
// LISTAR HISTÓRICO
// ==================================================

async function listarHistorico(id) {
    const result = await pool.query(
        `SELECT *
         FROM os_historicos
         WHERE ordem_servico_id = $1
         ORDER BY created_at DESC`,
        [id]
    );

    return result.rows;
}

// ==================================================
// BUSCAR ORDEM DE SERVIÇO
// ==================================================

async function buscarPorId(id) {
    const result = await pool.query(`
        SELECT
            os.*,
            d.location,
            d.description AS demand_description,
            d.created_at AS demand_date,
            u.nome AS solicitante,
            u.unidade,
            u.setor,
            c.numero_contrato,
            c.objeto AS contrato_objeto,
            e.nome AS empresa_nome,
            e.cnpj AS empresa_cnpj

        FROM ordens_servico os

        JOIN demands d
            ON os.demand_id = d.id

        JOIN users u
            ON d.user_id = u.id

        LEFT JOIN contratos c
            ON os.contrato_id = c.id

        LEFT JOIN empresas e
            ON c.empresa_id = e.id

        WHERE os.id = $1
    `, [id]);

    return result.rows[0] || null;
}

// ==================================================
// BUSCAR DADOS ATUAIS PARA ATUALIZAÇÃO
// ==================================================

async function buscarStatusParaAtualizacao(client, id) {
    const result = await client.query(
        `SELECT
            status,
            attachment_url,
            pending_reason
         FROM ordens_servico
         WHERE id = $1
         FOR UPDATE`,
        [id]
    );

    return result.rows[0] || null;
}

// ==================================================
// ATUALIZAR ORDEM DE SERVIÇO
// ==================================================

async function atualizar(client, id, dados) {
    const {
        status,
        priority,
        execution_notes,
        materials_used,
        attachment_url,
        pending_reason,
        contrato_id,
        completed_at
    } = dados;

    const result = await client.query(`
        UPDATE ordens_servico SET

            status = $1::varchar,

            priority = COALESCE(
                NULLIF($2::text, '')::os_prioridade,
                priority
            ),

            execution_notes = COALESCE(
                $3::text,
                execution_notes
            ),

            materials_used = COALESCE(
                $4::text,
                materials_used
            ),

            attachment_url = COALESCE(
                $5::text,
                attachment_url
            ),

            pending_reason = COALESCE(
                $6::text,
                pending_reason
            ),

            contrato_id = CASE
                WHEN $7::text IS NULL OR $7::text = ''
                    THEN contrato_id
                ELSE $7::integer
            END,

            completed_at = CASE
                WHEN $1::varchar = 'Concluída'
                    THEN COALESCE(
                        completed_at,
                        (NULLIF($8::text, '')::timestamp AT TIME ZONE 'America/Sao_Paulo'),
                        CURRENT_TIMESTAMP
                    )
                ELSE completed_at
            END

        WHERE id = $9

        RETURNING *

    `, [
        status,
        priority ?? null,
        execution_notes ?? null,
        materials_used ?? null,
        attachment_url ?? null,
        pending_reason ?? null,
        contrato_id == null ? null : String(contrato_id),
        completed_at || null,
        id
    ]);

    return result.rows[0] || null;
}

// ==================================================
// REGISTRAR HISTÓRICO
// ==================================================

async function registrarHistorico(
    client,
    id,
    previousStatus,
    newStatus,
    changedBy,
    observations
) {
    await client.query(
        `INSERT INTO os_historicos
            (
                ordem_servico_id,
                previous_status,
                new_status,
                changed_by,
                observations
            )
         VALUES ($1, $2, $3, $4, $5)`,
        [
            id,
            previousStatus,
            newStatus,
            changedBy,
            observations
        ]
    );
}

// ==================================================
// EXPORTAÇÕES
// ==================================================

module.exports = {
    obterConexao,
    criar,
    listarPorDemanda,
    listarHistorico,
    buscarPorId,
    buscarStatusParaAtualizacao,
    atualizar,
    registrarHistorico
};