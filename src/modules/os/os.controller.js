const osService = require('./os.service');

// ==================================================
// TRATAMENTO DE ERROS
// ==================================================

function responderErro(res, err, contexto, mensagemPadrao) {
    if (
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status < 500
    ) {
        return res.status(err.status).json({
            error: err.message
        });
    }

    console.error(contexto, err.message);

    return res.status(500).json({
        error: mensagemPadrao
    });
}

// ==================================================
// CRIAR ORDEM DE SERVIÇO
// ==================================================

async function criar(req, res) {
    try {
        const os = await osService.criar(
            req.params.demandId,
            req.body === undefined ? {} : req.body
        );

        return res.status(201).json({
            message: 'Ordem de Serviço gerada com sucesso!',
            os
        });

    } catch (err) {
        return responderErro(
            res,
            err,
            'Erro ao criar OS:',
            'Erro ao criar Ordem de Serviço.'
        );
    }
}

// ==================================================
// LISTAR ORDENS DE SERVIÇO POR DEMANDA
// ==================================================

async function listarPorDemanda(req, res) {
    try {
        const ordens = await osService.listarPorDemanda(
            req.params.demandId
        );

        return res.json(ordens);

    } catch (err) {
        return responderErro(
            res,
            err,
            'Erro ao listar OS:',
            'Erro ao listar ordens de serviço.'
        );
    }
}

// ==================================================
// LISTAR HISTÓRICO
// ==================================================

async function listarHistorico(req, res) {
    try {
        const historico = await osService.listarHistorico(
            req.params.id
        );

        return res.json(historico);

    } catch (err) {
        return responderErro(
            res,
            err,
            'Erro ao buscar histórico:',
            'Erro ao carregar o histórico.'
        );
    }
}

// ==================================================
// BUSCAR ORDEM DE SERVIÇO
// ==================================================

async function buscarPorId(req, res) {
    try {
        const os = await osService.buscarPorId(
            req.params.id
        );

        return res.json(os);

    } catch (err) {
        return responderErro(
            res,
            err,
            'Erro ao buscar OS:',
            'Erro ao buscar OS.'
        );
    }
}

// ==================================================
// ATUALIZAR ORDEM DE SERVIÇO
// ==================================================

async function atualizar(req, res) {
    try {
        const os = await osService.atualizar(
            req.params.id,
            req.body === undefined ? {} : req.body,
            req.user
        );

        return res.json({
            message: 'Ordem de Serviço atualizada com sucesso!',
            os
        });

    } catch (err) {
        return responderErro(
            res,
            err,
            'Erro ao atualizar OS:',
            'Erro interno ao atualizar Ordem de Serviço.'
        );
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
