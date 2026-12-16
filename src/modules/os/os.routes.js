
const express = require('express');
const router = express.Router();

const osController = require('./os.controller');
const { permitirPerfil } = require('../../middlewares/permitirPerfil');

// Criar uma ordem de serviço
router.post(
    '/demands/:demandId/os',
    permitirPerfil('manutencao', 'administrador'),
    osController.criar
);

// Listar ordens de serviço de uma demanda
router.get(
    '/demands/:demandId/os',
    permitirPerfil('manutencao', 'administrador'),
    osController.listarPorDemanda
);

// Consultar histórico de uma ordem de serviço
router.get(
    '/os/:id/historico',
    permitirPerfil('manutencao', 'administrador'),
    osController.listarHistorico
);

// Consultar detalhes de uma ordem de serviço
router.get(
    '/os/:id',
    permitirPerfil('manutencao', 'administrador'),
    osController.buscarPorId
);

// Atualizar uma ordem de serviço
router.patch(
    '/os/:id',
    permitirPerfil('manutencao', 'administrador'),
    osController.atualizar
);

module.exports = router;
