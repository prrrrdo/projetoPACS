
const express = require('express');
const router = express.Router();

const demandsController = require('./demands.controller');
const { permitirPerfil } = require('../../middlewares/permitirPerfil');

// Listar todas as demandas
router.get(
    '/',
    permitirPerfil('manutencao', 'administrador'),
    demandsController.listarTodas
);

// Listar demandas de um usuário
router.get(
    '/user/:userId',
    demandsController.listarPorUsuario
);

// Consultar uma demanda específica
router.get(
    '/:id',
    demandsController.buscarPorId
);

// Registrar uma nova demanda
router.post(
    '/',
    permitirPerfil('requisitante'),
    demandsController.criar
);

// Atualizar o status de uma demanda
router.patch(
    '/:id/status',
    permitirPerfil('manutencao', 'administrador'),
    demandsController.atualizarStatus
);

module.exports = router;
