
const osRepository = require('./os.repository');

async function criar(demandId, dados) {
    const {
        specialty,
        instructions,
        contrato_id
    } = dados;

    if (!specialty) {
        const error = new Error('Informe a especialidade.');
        error.status = 400;
        throw error;
    }

    return osRepository.criar(
        demandId,
        specialty,
        instructions,
        contrato_id
    );
}

async function listarPorDemanda(demandId) {
    return osRepository.listarPorDemanda(demandId);
}

async function listarHistorico(id) {
    return osRepository.listarHistorico(id);
}

async function buscarPorId(id) {
    const os = await osRepository.buscarPorId(id);

    if (!os) {
        const error = new Error('Ordem de Serviço não encontrada.');
        error.status = 404;
        throw error;
    }

    return os;
}

async function atualizar(id, dados, usuarioAutenticado) {
    const {
        status,
        execution_notes,
        attachment_url,
        pending_reason
    } = dados;

    const client = await osRepository.obterConexao();

    try {
        await client.query('BEGIN');

        const current = await osRepository.buscarStatusParaAtualizacao(
            client,
            id
        );

        if (!current) {
            const error = new Error(
                'Ordem de Serviço não encontrada.'
            );
            error.status = 404;
            throw error;
        }

        const previousStatus = current.status;
        const newStatus = status || previousStatus;

        // Validação para conclusão da OS
        if (newStatus === 'Concluída' && !attachment_url) {
            const error = new Error(
                'O anexo da OS física assinada é obrigatório para concluir o serviço.'
            );
            error.status = 400;
            throw error;
        }

        // Validação para pendência da OS
        if (newStatus === 'Pendente' && !pending_reason) {
            const error = new Error(
                'O motivo da pendência deve ser selecionado.'
            );
            error.status = 400;
            throw error;
        }

        // Atualizar a ordem de serviço
        const updated = await osRepository.atualizar(
            client,
            id,
            {
                ...dados,
                status: newStatus
            }
        );

        // Preparar a observação do histórico
        const observation =
            execution_notes ||
            `Status alterado de "${previousStatus || 'Início'}" para "${newStatus}"`;

        // Registrar o histórico da alteração
        await osRepository.registrarHistorico(
            client,
            id,
            previousStatus,
            newStatus,
            usuarioAutenticado.nome,
            observation
        );

        // Confirmar a transação
        await client.query('COMMIT');

        return updated;

    } catch (err) {
        // Desfazer as alterações em caso de erro
        await client.query('ROLLBACK').catch(() => {});

        throw err;

    } finally {
        // Devolver a conexão ao pool
        client.release();
    }
}

module.exports = {
    criar,
    listarPorDemanda,
    listarHistorico,
    buscarPorId,
    atualizar
};
