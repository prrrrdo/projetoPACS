
const contratosService = require('./contratos.service');

async function listarTodos(req, res) {
    try {
        const contratos = await contratosService.listarTodos();

        return res.json(contratos);

    } catch (err) {
        console.error('Erro ao listar contratos:', err.message);

        return res.status(500).json({
            error: 'Erro ao listar contratos.'
        });
    }
}

module.exports = {
    listarTodos
};
