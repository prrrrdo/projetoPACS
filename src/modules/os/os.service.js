const osRepository = require('./os.repository');

const ESPECIALIDADES_PERMITIDAS = [
    'Elétrica',
    'Hidráulica',
    'Marcenaria',
    'Serralheria',
    'Gasistas',
    'Biomédica',
    'Refrigeração'
];

const STATUS_PERMITIDOS = [
    'Aberta',
    'Em Andamento',
    'Aguardando Peças',
    'Pendente',
    'Concluída',
    'Finalizada'
];

const PRIORIDADES_PERMITIDAS = [
    'BAIXA',
    'MEDIA',
    'ALTA',
    'EMERGENCIA'
];

const MOTIVOS_PENDENCIA_PERMITIDOS = [
    'Falta de Material / Peça no Almoxarifado',
    'Equipamento Ocupado / Em Uso Clínico',
    'Aguardando Autorização de Terceiros / Contrato',
    'Falta de Acesso ao Local'
];

// ==================================================
// FUNÇÕES AUXILIARES
// ==================================================

function criarErro(mensagem, status = 400) {
    const error = new Error(mensagem);
    error.status = status;
    return error;
}

function validarDados(dados) {
    if (
        dados === null ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados da requisição inválidos.');
    }
}

function validarId(id) {
    if (
        (typeof id !== 'string' && typeof id !== 'number') ||
        !/^[0-9]+$/.test(String(id)) ||
        !Number.isInteger(Number(id)) ||
        Number(id) < 1 ||
        Number(id) > 2147483647
    ) {
        throw criarErro('Identificador inválido.');
    }

    return Number(id);
}

function validarTextoOpcional(valor, campo, limite) {
    if (valor === undefined || valor === null) {
        return;
    }

    if (typeof valor !== 'string') {
        throw criarErro(`${campo} deve ser um texto.`);
    }

    if (valor.includes('\u0000')) {
        throw criarErro(`${campo} contém caracteres inválidos.`);
    }

    if (limite !== undefined && [...valor].length > limite) {
        throw criarErro(
            `${campo} deve ter no máximo ${limite} caracteres.`
        );
    }
}

function validarContratoOpcional(valor) {
    if (
        valor === undefined ||
        valor === null ||
        valor === ''
    ) {
        return;
    }

    try {
        validarId(valor);
    } catch {
        throw criarErro('Identificador do contrato inválido.');
    }
}

function validarDataConclusao(valor) {
    if (
        valor === undefined ||
        valor === null ||
        valor === ''
    ) {
        return;
    }

    if (
        typeof valor !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(valor)
    ) {
        throw criarErro(
            'Formato da data de conclusão inválido.'
        );
    }

    const data = new Date(`${valor}:00Z`);

    if (
        valor.startsWith('0000-') ||
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 16) !== valor
    ) {
        throw criarErro('Data de conclusão inválida.');
    }
}

function tratarErroBanco(err) {
    if (err.code === '23503') {
        if (
            err.constraint ===
            'ordens_servico_demand_id_fkey'
        ) {
            return criarErro('Demanda não encontrada.', 404);
        }

        if (
            err.constraint ===
            'ordens_servico_contrato_id_fkey'
        ) {
            return criarErro('Contrato informado não encontrado.');
        }
    }

    return err;
}

// ==================================================
// CRIAR ORDEM DE SERVIÇO
// ==================================================

async function criar(demandId, dados) {
    demandId = validarId(demandId);

    validarDados(dados);

    const {
        specialty,
        instructions,
        contrato_id
    } = dados;

    if (
        typeof specialty !== 'string' ||
        !ESPECIALIDADES_PERMITIDAS.includes(specialty)
    ) {
        throw criarErro('Especialidade inválida.');
    }

    validarTextoOpcional(instructions, 'Instruções');
    validarContratoOpcional(contrato_id);

    try {
        return await osRepository.criar(
            demandId,
            specialty,
            instructions,
            contrato_id
        );
    } catch (err) {
        throw tratarErroBanco(err);
    }
}

// ==================================================
// LISTAR ORDENS DE SERVIÇO POR DEMANDA
// ==================================================

async function listarPorDemanda(demandId) {
    demandId = validarId(demandId);

    return osRepository.listarPorDemanda(demandId);
}

// ==================================================
// LISTAR HISTÓRICO
// ==================================================

async function listarHistorico(id) {
    id = validarId(id);

    return osRepository.listarHistorico(id);
}

// ==================================================
// BUSCAR ORDEM DE SERVIÇO
// ==================================================

async function buscarPorId(id) {
    id = validarId(id);

    const os = await osRepository.buscarPorId(id);

    if (!os) {
        throw criarErro(
            'Ordem de Serviço não encontrada.',
            404
        );
    }

    return os;
}

// ==================================================
// ATUALIZAR ORDEM DE SERVIÇO
// ==================================================

async function atualizar(id, dados, usuarioAutenticado) {
    id = validarId(id);

    validarDados(dados);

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

    if (
        status !== undefined &&
        !STATUS_PERMITIDOS.includes(status)
    ) {
        throw criarErro('Status inválido.');
    }

    if (
        priority !== undefined &&
        !PRIORIDADES_PERMITIDAS.includes(priority)
    ) {
        throw criarErro('Prioridade inválida.');
    }

    if (
        pending_reason !== undefined &&
        pending_reason !== null &&
        pending_reason !== '' &&
        !MOTIVOS_PENDENCIA_PERMITIDOS.includes(pending_reason)
    ) {
        throw criarErro('Motivo de pendência inválido.');
    }

    validarTextoOpcional(
        execution_notes,
        'Descrição da execução'
    );

    validarTextoOpcional(
        materials_used,
        'Materiais utilizados'
    );

    validarTextoOpcional(
        attachment_url,
        'Anexo',
        255
    );

    validarContratoOpcional(contrato_id);
    validarDataConclusao(completed_at);

    const client = await osRepository.obterConexao();

    let erroRollback = null;

    try {
        await client.query('BEGIN');

        const current =
            await osRepository.buscarStatusParaAtualizacao(
                client,
                id
            );

        if (!current) {
            throw criarErro(
                'Ordem de Serviço não encontrada.',
                404
            );
        }

        const previousStatus = current.status;
        const newStatus = status ?? previousStatus;

        // Impedir a reabertura de OS após o aceite fiscal.

        if (
            previousStatus === 'Finalizada' &&
            newStatus !== 'Finalizada'
        ) {
            throw criarErro(
                'Uma ordem de serviço com aceite fiscal não pode ser reaberta.',
                409
            );
        }

        // O aceite fiscal exige a conclusão técnica da OS.

        if (
            newStatus === 'Finalizada' &&
            previousStatus !== 'Finalizada' &&
            previousStatus !== 'Concluída'
        ) {
            throw criarErro(
                'A ordem de serviço deve estar concluída antes do aceite fiscal.',
                409
            );
        }

        // Considerar valores anteriormente armazenados
        // quando os campos forem omitidos ou nulos.

        const anexoEfetivo =
            attachment_url ?? current.attachment_url;

        const motivoEfetivo =
            pending_reason ?? current.pending_reason;

        // Exigir anexo para conclusão da OS.

        if (
            newStatus === 'Concluída' &&
            (
                typeof anexoEfetivo !== 'string' ||
                !anexoEfetivo.trim()
            )
        ) {
            throw criarErro(
                'O anexo da OS física assinada é obrigatório para concluir o serviço.'
            );
        }

        // Exigir motivo válido para OS pendente.

        if (
            newStatus === 'Pendente' &&
            !MOTIVOS_PENDENCIA_PERMITIDOS.includes(
                motivoEfetivo
            )
        ) {
            throw criarErro(
                'O motivo da pendência deve ser selecionado.'
            );
        }

        // Atualizar a ordem de serviço.

        const updated = await osRepository.atualizar(
            client,
            id,
            {
                status: newStatus,
                priority,
                execution_notes,
                materials_used,
                attachment_url,
                pending_reason,
                contrato_id,
                completed_at
            }
        );

        // Preparar a observação do histórico.

        let observation;

        if (previousStatus !== newStatus) {
            observation =
                `Status alterado de "${previousStatus || 'Início'}" para "${newStatus}".`;
        } else {
            observation =
                `Ordem de Serviço atualizada. Status mantido: "${newStatus}".`;
        }

        if (execution_notes && execution_notes.trim()) {
            observation += ` ${execution_notes.trim()}`;
        }

        // Registrar o histórico da alteração.

        await osRepository.registrarHistorico(
            client,
            id,
            previousStatus,
            newStatus,
            usuarioAutenticado.nome,
            observation
        );

        await client.query('COMMIT');

        return updated;

    } catch (err) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            erroRollback = rollbackError;

            console.error(
                'Erro ao desfazer transação da OS:',
                rollbackError.message
            );
        }

        throw tratarErroBanco(err);

    } finally {
        client.release(erroRollback || undefined);
    }
}

// ==================================================
// EXPORTAÇÕES
// ==================================================

module.exports = {
    criar,
    listarPorDemanda,
    listarHistorico,
    buscarPorId,
    atualizar
};