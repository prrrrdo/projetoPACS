const pool = require('../../config/database');

const CAMPOS_EDITAVEIS = [
    'gmat',
    'descricao',
    'categoria',
    'unidade_estoque',
    'unidade_aquisicao',
    'fator_conversao',
    'permite_fracionamento',
    'valor_unitario_referencia',
    'localizacao',
    'observacoes',
    'ativo'
];

const CAMPOS_RETORNO = [
    'id',
    'codigo_interno',
    ...CAMPOS_EDITAVEIS,
    'saldo',
    'created_at',
    'updated_at'
].join(', ');

async function emTransacao(operacao) {
    const cliente = await pool.connect();
    let descartarCliente = false;

    try {
        await cliente.query('BEGIN');
        const resultado = await operacao(cliente);
        await cliente.query('COMMIT');
        return resultado;
    } catch (erro) {
        try {
            await cliente.query('ROLLBACK');
        } catch {
            descartarCliente = true;
        }

        throw erro;
    } finally {
        cliente.release(descartarCliente);
    }
}

async function listarTodos() {
    const resultado = await pool.query(`
        SELECT ${CAMPOS_RETORNO}
        FROM public.almoxarifado_materiais
        ORDER BY descricao, id
    `);

    return resultado.rows;
}

async function buscarPorId(id, cliente) {
    const executor = cliente ?? pool;
    const resultado = await executor.query(`
        SELECT ${CAMPOS_RETORNO}
        FROM public.almoxarifado_materiais
        WHERE id = $1
        ${cliente ? 'FOR UPDATE' : ''}
    `, [id]);

    return resultado.rows[0] ?? null;
}

async function possuiMovimentacoes(id, cliente) {
    const resultado = await cliente.query(`
        SELECT EXISTS (
            SELECT 1
            FROM public.almoxarifado_movimentacoes
            WHERE material_id = $1
        ) AS possui_movimentacoes
    `, [id]);

    return resultado.rows[0].possui_movimentacoes;
}

async function criar(dados) {
    const valores = CAMPOS_EDITAVEIS.map(campo => dados[campo]);
    const parametros = CAMPOS_EDITAVEIS.map((_, indice) => `$${indice + 1}`);

    const resultado = await pool.query(`
        INSERT INTO public.almoxarifado_materiais (${CAMPOS_EDITAVEIS.join(', ')})
        VALUES (${parametros.join(', ')})
        RETURNING ${CAMPOS_RETORNO}
    `, valores);

    return resultado.rows[0];
}

async function atualizar(id, dados, cliente) {
    const valores = CAMPOS_EDITAVEIS.map(campo => dados[campo]);
    const atribuicoes = CAMPOS_EDITAVEIS.map(
        (campo, indice) => `${campo} = $${indice + 1}`
    );

    const resultado = await cliente.query(`
        UPDATE public.almoxarifado_materiais
        SET ${atribuicoes.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = $${valores.length + 1}
        RETURNING ${CAMPOS_RETORNO}
    `, [...valores, id]);

    return resultado.rows[0] ?? null;
}

async function calcularQuantidade(quantidade, fator, cliente) {
    const resultado = await cliente.query(`
        SELECT ($1::numeric * $2::numeric)::text AS quantidade
    `, [quantidade, fator]);

    return resultado.rows[0].quantidade;
}

async function atualizarSaldo(id, variacao, cliente) {
    const resultado = await cliente.query(`
        UPDATE public.almoxarifado_materiais
        SET
            saldo = saldo + $2::numeric,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
        RETURNING ${CAMPOS_RETORNO}
    `, [id, variacao]);

    return resultado.rows[0] ?? null;
}

async function registrarMovimentacao(dados, cliente) {
    const campos = [
        'material_id',
        'usuario_id',
        'ordem_servico_id',
        'movimentacao_origem_id',
        'atendimento_id',
        'tipo',
        'quantidade',
        'quantidade_informada',
        'unidade_informada',
        'unidade_estoque',
        'fator_conversao',
        'saldo_anterior',
        'saldo_posterior',
        'valor_unitario_referencia',
        'tecnico',
        'justificativa'
    ];

    const valores = campos.map(campo => dados[campo] ?? null);

    const parametros = campos.map(
        (_, indice) => `$${indice + 1}`
    );

    const resultado = await cliente.query(`
        INSERT INTO public.almoxarifado_movimentacoes (
            ${campos.join(', ')}
        )
        VALUES (${parametros.join(', ')})
        RETURNING *
    `, valores);

    return resultado.rows[0];
}

async function buscarOSParaMovimentacao(id, cliente) {
    const resultado = await cliente.query(`
        SELECT
            os.id,
            os.status,
            os.specialty
        FROM public.ordens_servico os
        WHERE os.id = $1
        FOR UPDATE
    `, [id]);

    const os = resultado.rows[0];

    if (!os) {
        return null;
    }

    const historico = await cliente.query(`
        SELECT EXISTS (
            SELECT 1
            FROM public.os_historicos h
            WHERE h.ordem_servico_id = $1
            AND (
                h.new_status = 'Finalizada'
                OR h.previous_status = 'Finalizada'
            )
        ) AS possui_aceite
    `, [id]);

    return {
        ...os,
        possui_aceite:
            os.status === 'Finalizada' ||
            historico.rows[0].possui_aceite
    };
}

async function possuiSaldoSuficiente(id, quantidade, cliente) {
    const resultado = await cliente.query(`
        SELECT saldo >= $2::numeric AS suficiente
        FROM public.almoxarifado_materiais
        WHERE id = $1
    `, [id, quantidade]);

    return resultado.rows[0]?.suficiente ?? false;
}

async function buscarMovimentacaoPorId(id, cliente) {
    const executor = cliente ?? pool;

    const resultado = await executor.query(`
        SELECT *
        FROM public.almoxarifado_movimentacoes
        WHERE id = $1
    `, [id]);

    return resultado.rows[0] ?? null;
}

async function consultarLimiteDevolucao(retiradaId, quantidade, cliente) {
    const resultado = await cliente.query(`
        SELECT
            r.quantidade AS quantidade_retirada,

            COALESCE(SUM(d.quantidade), 0)
                AS quantidade_devolvida,

            r.quantidade - COALESCE(SUM(d.quantidade), 0)
                AS quantidade_disponivel,

            (
                r.quantidade - COALESCE(SUM(d.quantidade), 0)
                >= $2::numeric
            ) AS permitido

        FROM public.almoxarifado_movimentacoes r

        LEFT JOIN public.almoxarifado_movimentacoes d
            ON d.movimentacao_origem_id = r.id
            AND d.tipo = 'DEVOLUCAO'

        WHERE r.id = $1
        AND r.tipo = 'RETIRADA'

        GROUP BY r.id, r.quantidade
    `, [retiradaId, quantidade]);

    return resultado.rows[0] ?? null;
}

async function listarMovimentacoes(materialId = null) {
    const resultado = await pool.query(`
        SELECT
            mov.*,
            mat.codigo_interno,
            mat.gmat,
            mat.descricao AS material_descricao,
            u.nome AS usuario_nome,
            os.status AS ordem_servico_status,

            ROUND(
                mov.quantidade * mov.valor_unitario_referencia,
                2
            ) AS valor_estimado

        FROM public.almoxarifado_movimentacoes mov

        INNER JOIN public.almoxarifado_materiais mat
            ON mat.id = mov.material_id

        INNER JOIN public.users u
            ON u.id = mov.usuario_id

        LEFT JOIN public.ordens_servico os
            ON os.id = mov.ordem_servico_id

        WHERE (
            $1::integer IS NULL
            OR mov.material_id = $1
        )

        ORDER BY mov.created_at DESC, mov.id DESC
    `, [materialId]);

    return resultado.rows;
}

async function buscarOSPorId(id) {
    const resultado = await pool.query(`
        SELECT id, status, specialty
        FROM public.ordens_servico
        WHERE id = $1
    `, [id]);

    return resultado.rows[0] ?? null;
}

async function listarMateriaisPorOS(osId) {
    const resultado = await pool.query(`
        SELECT
            mat.id AS material_id,
            mat.codigo_interno,
            mat.gmat,
            mat.descricao,
            mov.unidade_estoque,

            SUM(
                CASE
                    WHEN mov.tipo = 'RETIRADA'
                    THEN mov.quantidade
                    ELSE 0
                END
            ) AS quantidade_retirada,

            SUM(
                CASE
                    WHEN mov.tipo = 'DEVOLUCAO'
                    THEN mov.quantidade
                    ELSE 0
                END
            ) AS quantidade_devolvida,

            SUM(
                CASE
                    WHEN mov.tipo = 'RETIRADA'
                    THEN mov.quantidade
                    ELSE -mov.quantidade
                END
            ) AS quantidade_consumida,

            ROUND(
                SUM(
                    CASE
                        WHEN mov.tipo = 'RETIRADA'
                        THEN mov.quantidade
                            * mov.valor_unitario_referencia
                        ELSE -mov.quantidade
                            * mov.valor_unitario_referencia
                    END
                ),
                2
            ) AS custo_estimado_conhecido,

            SUM(
                CASE
                    WHEN mov.valor_unitario_referencia IS NULL
                    THEN CASE
                        WHEN mov.tipo = 'RETIRADA'
                        THEN mov.quantidade
                        ELSE -mov.quantidade
                    END
                    ELSE 0
                END
            ) AS quantidade_sem_valor

        FROM public.almoxarifado_movimentacoes mov

        INNER JOIN public.almoxarifado_materiais mat
            ON mat.id = mov.material_id

        WHERE mov.ordem_servico_id = $1
        AND mov.tipo IN ('RETIRADA', 'DEVOLUCAO')

        GROUP BY
            mat.id,
            mat.codigo_interno,
            mat.gmat,
            mat.descricao,
            mov.unidade_estoque

        ORDER BY mat.descricao, mat.id
    `, [osId]);

    return resultado.rows;
}

async function listarOSElegiveis(statusPermitidos) {
    const resultado = await pool.query(`
        SELECT
            os.id,
            os.demand_id,
            os.specialty,
            os.status,
            os.created_at,
            os.contrato_id,
            c.numero_contrato,
            c.empresa_nome

        FROM public.ordens_servico os

        LEFT JOIN public.contratos c
            ON c.id = os.contrato_id

        WHERE os.status = ANY($1::varchar[])

        AND NOT EXISTS (
            SELECT 1
            FROM public.os_historicos h
            WHERE h.ordem_servico_id = os.id
            AND (
                h.new_status = 'Finalizada'
                OR h.previous_status = 'Finalizada'
            )
        )

        ORDER BY os.id DESC
    `, [statusPermitidos]);

    return resultado.rows;
}

async function listarRetiradasDevolviveis(osId, statusPermitidos) {

    const resultado = await pool.query(`
        SELECT
            r.id AS movimentacao_origem_id,
            r.material_id,
            r.ordem_servico_id,
            mat.codigo_interno,
            mat.gmat,
            mat.descricao AS material_descricao,
            mat.localizacao,
            mat.permite_fracionamento,
            mat.ativo,
            r.tecnico,
            r.created_at,
            r.unidade_estoque,

            r.quantidade AS quantidade_retirada,

            COALESCE(SUM(d.quantidade), 0)
                AS quantidade_devolvida,

            r.quantidade - COALESCE(SUM(d.quantidade), 0)
                AS quantidade_disponivel

        FROM public.almoxarifado_movimentacoes r

        INNER JOIN public.almoxarifado_materiais mat
            ON mat.id = r.material_id

        INNER JOIN public.ordens_servico os
            ON os.id = r.ordem_servico_id

        LEFT JOIN public.almoxarifado_movimentacoes d
            ON d.movimentacao_origem_id = r.id
            AND d.tipo = 'DEVOLUCAO'

        WHERE r.ordem_servico_id = $1
        AND r.tipo = 'RETIRADA'

        AND os.status = ANY($2::varchar[])

        AND NOT EXISTS (
            SELECT 1
            FROM public.os_historicos h
            WHERE h.ordem_servico_id = os.id
            AND (
                h.new_status = 'Finalizada'
                OR h.previous_status = 'Finalizada'
            )
        )

        GROUP BY r.id, mat.id

        HAVING
            r.quantidade - COALESCE(SUM(d.quantidade), 0) > 0

        ORDER BY
            mat.descricao,
            r.created_at DESC,
            r.id DESC

    `, [osId, statusPermitidos]);

    return resultado.rows;
}

module.exports = {
    CAMPOS_EDITAVEIS,
    emTransacao,
    listarTodos,
    buscarPorId,
    possuiMovimentacoes,
    criar,
    atualizar,
    calcularQuantidade,
    atualizarSaldo,
    registrarMovimentacao,
    buscarOSParaMovimentacao,
    possuiSaldoSuficiente,
    buscarMovimentacaoPorId,
    consultarLimiteDevolucao,
    listarMovimentacoes,
    buscarOSPorId,
    listarMateriaisPorOS,
    listarOSElegiveis,
    listarMateriaisPorOS,
    listarOSElegiveis,
    listarRetiradasDevolviveis
};
