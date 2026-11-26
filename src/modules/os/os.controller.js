
const osService = require('./os.service');

async function criar(req, res) {
    try {
        const os = await osService.criar(
            req.params.demandId,
            req.body || {}
        );

        return res.status(201).json({
            message: 'Ordem de Serviço gerada com sucesso!',
            os
        });

    } catch (err) {
        console.error('Erro ao criar OS:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao criar Ordem de Serviço.'
        });
    }
}

async function listarPorDemanda(req, res) {
    try {
        const ordens = await osService.listarPorDemanda(
            req.params.demandId
        );

        return res.json(ordens);

    } catch (err) {
        console.error('Erro ao listar OS:', err.message);

        return res.status(500).json({
            error: 'Erro ao listar ordens de serviço.'
        });
    }
}

async function listarHistorico(req, res) {
    try {
        const historico = await osService.listarHistorico(
            req.params.id
        );

        return res.json(historico);

    } catch (err) {
        console.error('Erro ao buscar histórico:', err.message);

        return res.status(500).json({
            error: 'Erro ao carregar o histórico.'
        });
    }
}

async function buscarPorId(req, res) {
    try {
        const os = await osService.buscarPorId(
            req.params.id
        );

        return res.json(os);

    } catch (err) {
        console.error('Erro ao buscar OS:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao buscar OS.'
        });
    }
}

async function atualizar(req, res) {
    try {
        const os = await osService.atualizar(
            req.params.id,
            req.body || {},
            req.user
        );

        return res.json({
            message: 'Ordem de Serviço atualizada com sucesso!',
            os
        });

    } catch (err) {
        console.error('Erro ao atualizar OS:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro interno ao atualizar Ordem de Serviço.'
        });
    }
}

module.exports = {
    criar,
    listarPorDemanda,
    listarHistorico,
    buscarPorId,
    atualizar
};
