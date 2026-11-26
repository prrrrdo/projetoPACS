
const demandsService = require('./demands.service');

async function listarTodas(req, res) {
    try {
        const demands = await demandsService.listarTodas();

        return res.json(demands);

    } catch (err) {
        console.error('Erro ao buscar demandas:', err.message);

        return res.status(500).json({
            error: 'Erro ao buscar demandas.'
        });
    }
}

async function listarPorUsuario(req, res) {
    try {
        const demands = await demandsService.listarPorUsuario(
            req.params.userId,
            req.user
        );

        return res.json(demands);

    } catch (err) {
        console.error('Erro ao buscar demandas do usuário:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao buscar demandas.'
        });
    }
}

async function buscarPorId(req, res) {
    try {
        const demand = await demandsService.buscarPorId(
            req.params.id,
            req.user
        );

        return res.json(demand);

    } catch (err) {
        console.error('Erro ao buscar demanda:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao buscar detalhes da demanda.'
        });
    }
}

async function criar(req, res) {
    try {
        const demand = await demandsService.criar(
            req.body || {},
            req.user
        );

        return res.status(201).json({
            message: 'Demanda aberta com sucesso!',
            demand
        });

    } catch (err) {
        console.error('Erro ao registrar demanda:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao registrar demanda.'
        });
    }
}

async function atualizarStatus(req, res) {
    try {
        const demand = await demandsService.atualizarStatus(
            req.params.id,
            req.body?.status
        );

        return res.json({
            message: 'Status atualizado!',
            demand
        });

    } catch (err) {
        console.error('Erro ao atualizar demanda:', err.message);

        return res.status(err.status || 500).json({
            error: err.status
                ? err.message
                : 'Erro ao atualizar status.'
        });
    }
}

module.exports = {
    listarTodas,
    listarPorUsuario,
    buscarPorId,
    criar,
    atualizarStatus
};
