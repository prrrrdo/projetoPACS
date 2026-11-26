const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');
const { validarOrigem } = require('../../middlewares/validarOrigem');

router.post('/register', validarOrigem, authController.register);
router.post('/login', validarOrigem, authController.login);
router.post('/logout', validarOrigem, authController.logout);

module.exports = router;