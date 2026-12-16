
const contratosService = require('./contratos.service');

// ==================================================
// TRATAMENTO DE ERROS
// ==================================================

function responderErro(res, erro) {
    if ([400, 404, 409].includes(erro.status)) {
        return res.status(erro.status).json({
            error: erro.message
        });
    }

    console.error('Erro no módulo de contratos:', erro);

    return res.status(500).json({
        error: 'Erro interno ao processar o contrato.'
    });
}

// ==================================================
// LISTAR CONTRATOS
// ==================================================

async function listarTodos(req, res) {
    try {
        const contratos = await contratosService.listarTodos();

        return res.status(200).json(contratos);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// BUSCAR CONTRATO POR ID
// ==================================================

async function buscarPorId(req, res) {
    try {
        const contrato = await contratosService.buscarPorId(
            req.params.id
        );

        return res.status(200).json(contrato);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// CADASTRAR CONTRATO
// ==================================================

async function criar(req, res) {
    try {
        const contrato = await contratosService.criar(
            req.body
        );

        return res.status(201).json(contrato);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// ATUALIZAR CONTRATO
// ==================================================

async function atualizar(req, res) {
    try {
        const contrato = await contratosService.atualizar(
            req.params.id,
            req.body
        );

        return res.status(200).json(contrato);

    } catch (erro) {
        return responderErro(res, erro);
    }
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
