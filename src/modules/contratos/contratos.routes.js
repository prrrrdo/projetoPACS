
const express = require('express');
const router = express.Router();

const contratosController = require('./contratos.controller');
const { permitirPerfil } = require('../../middlewares/permitirPerfil');

// ==================================================
// LISTAR CONTRATOS
// ==================================================

router.get(
    '/',
    permitirPerfil('manutencao', 'administrador'),
    contratosController.listarTodos
);

// ==================================================
// CONSULTAR CONTRATO
// ==================================================

router.get(
    '/:id',
    permitirPerfil('manutencao', 'administrador'),
    contratosController.buscarPorId
);

// ==================================================
// CADASTRAR CONTRATO
// ==================================================

router.post(
    '/',
    permitirPerfil('administrador'),
    contratosController.criar
);

// ==================================================
// ATUALIZAR CONTRATO
// ==================================================

router.patch(
    '/:id',
    permitirPerfil('administrador'),
    contratosController.atualizar
);

module.exports = router;
