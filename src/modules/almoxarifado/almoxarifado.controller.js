const almoxarifadoService = require('./almoxarifado.service');

// ==================================================
// TRATAMENTO DE ERROS
// ==================================================

function responderErro(res, erro) {
    if ([400, 401, 403, 404, 409].includes(erro.status)) {
        return res.status(erro.status).json({
            error: erro.message
        });
    }

    console.error('Erro no módulo de almoxarifado:', erro);

    return res.status(500).json({
        error: 'Erro interno ao processar a operação do almoxarifado.'
    });
}

// ==================================================
// LISTAR MATERIAIS
// ==================================================

async function listarTodos(req, res) {
    try {
        const materiais = await almoxarifadoService.listarTodos();

        return res.status(200).json(materiais);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// BUSCAR MATERIAL POR ID
// ==================================================

async function buscarPorId(req, res) {
    try {
        const material = await almoxarifadoService.buscarPorId(
            req.params.id
        );

        return res.status(200).json(material);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// CADASTRAR MATERIAL
// ==================================================

async function criar(req, res) {
    try {
        const material = await almoxarifadoService.criar(
            req.body
        );

        return res.status(201).json(material);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// ATUALIZAR MATERIAL
// ==================================================

async function atualizar(req, res) {
    try {
        const material = await almoxarifadoService.atualizar(
            req.params.id,
            req.body
        );

        return res.status(200).json(material);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// REGISTRAR ENTRADA
// ==================================================

async function registrarEntrada(req, res) {
    try {
        const resultado = await almoxarifadoService.registrarEntrada(
            req.body,
            req.user.id
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// REGISTRAR RETIRADA
// ==================================================

async function registrarRetirada(req, res) {
    try {
        const resultado = await almoxarifadoService.registrarRetirada(
            req.body,
            req.user.id
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

async function registrarRetiradaLote(req, res) {
    try {
        const resultado = await almoxarifadoService.registrarRetiradaLote(
            req.body,
            req.user.id
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// REGISTRAR DEVOLUÇÃO
// ==================================================

async function registrarDevolucao(req, res) {
    try {
        const resultado = await almoxarifadoService.registrarDevolucao(
            req.body,
            req.user.id
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// REGISTRAR PERDA OU AJUSTE
// ==================================================

async function registrarAjuste(req, res) {
    try {
        const resultado = await almoxarifadoService.registrarAjuste(
            req.body,
            req.user.id
        );

        return res.status(201).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// LISTAR HISTÓRICO GERAL
// ==================================================

async function listarMovimentacoes(req, res) {
    try {
        const movimentacoes =
            await almoxarifadoService.listarMovimentacoes();

        return res.status(200).json(movimentacoes);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// LISTAR HISTÓRICO POR MATERIAL
// ==================================================

async function listarMovimentacoesPorMaterial(req, res) {
    try {
        const movimentacoes =
            await almoxarifadoService.listarMovimentacoesPorMaterial(
                req.params.id
            );

        return res.status(200).json(movimentacoes);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// LISTAR MATERIAIS CONSUMIDOS POR OS
// ==================================================

async function listarMateriaisPorOS(req, res) {
    try {
        const resultado =
            await almoxarifadoService.listarMateriaisPorOS(
                req.params.id
            );

        return res.status(200).json(resultado);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// LISTAR OS ELEGÍVEIS
// ==================================================

async function listarOSElegiveis(req, res) {
    try {
        const ordens =
            await almoxarifadoService.listarOSElegiveis();

        return res.status(200).json(ordens);

    } catch (erro) {
        return responderErro(res, erro);
    }
}

// ==================================================
// LISTAR RETIRADAS DISPONÍVEIS PARA DEVOLUÇÃO
// ==================================================

async function listarRetiradasDevolviveis(req, res) {

    try {

        const retiradas =
            await almoxarifadoService.listarRetiradasDevolviveis(
                req.params.id
            );

        return res.status(200).json(retiradas);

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
    atualizar,
    registrarEntrada,
    registrarRetirada,
    registrarRetiradaLote,
    registrarDevolucao,
    registrarAjuste,
    listarMovimentacoes,
    listarMovimentacoesPorMaterial,
    listarMateriaisPorOS,
    listarOSElegiveis,
    listarMateriaisPorOS,
    listarOSElegiveis,
    listarRetiradasDevolviveis
};