
const express = require('express');
const router = express.Router();

const contratosController = require('./contratos.controller');
const { permitirPerfil } = require('../../middlewares/permitirPerfil');

// Listar todos os contratos
router.get(
    '/',
    permitirPerfil('manutencao'),
    contratosController.listarTodos
);

module.exports = router;
