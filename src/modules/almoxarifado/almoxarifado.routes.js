const express = require('express');
const router = express.Router();

const controller = require('./almoxarifado.controller');

const {
    permitirPerfil
} = require('../../middlewares/permitirPerfil');

// ==================================================
// PERMISSÕES
// ==================================================

const permitirConsulta = permitirPerfil(
    'administrador',
    'almoxarife',
    'manutencao'
);

const permitirEscrita = permitirPerfil(
    'administrador',
    'almoxarife'
);

// ==================================================
// MATERIAIS
// ==================================================

router.get(
    '/materiais',
    permitirConsulta,
    controller.listarTodos
);

router.get(
    '/materiais/:id',
    permitirConsulta,
    controller.buscarPorId
);

router.post(
    '/materiais',
    permitirEscrita,
    controller.criar
);

router.patch(
    '/materiais/:id',
    permitirEscrita,
    controller.atualizar
);

// ==================================================
// MOVIMENTAÇÕES
// ==================================================

router.post(
    '/entradas',
    permitirEscrita,
    controller.registrarEntrada
);

router.post(
    '/retiradas',
    permitirEscrita,
    controller.registrarRetirada
);

router.post(
    '/retiradas/lote',
    permitirEscrita,
    controller.registrarRetiradaLote
);

router.post(
    '/devolucoes',
    permitirEscrita,
    controller.registrarDevolucao
);

router.post(
    '/ajustes',
    permitirEscrita,
    controller.registrarAjuste
);

// ==================================================
// HISTÓRICO
// ==================================================

router.get(
    '/movimentacoes',
    permitirConsulta,
    controller.listarMovimentacoes
);

router.get(
    '/materiais/:id/movimentacoes',
    permitirConsulta,
    controller.listarMovimentacoesPorMaterial
);

// ==================================================
// ORDENS DE SERVIÇO
// ==================================================

router.get(
    '/os/elegiveis',
    permitirConsulta,
    controller.listarOSElegiveis
);

router.get(
    '/os/:id/materiais',
    permitirConsulta,
    controller.listarMateriaisPorOS
);

router.get(
    '/os/:id/retiradas-devolviveis',
    permitirConsulta,
    controller.listarRetiradasDevolviveis
);

// ==================================================
// EXPORTAÇÃO
// ==================================================

module.exports = router;