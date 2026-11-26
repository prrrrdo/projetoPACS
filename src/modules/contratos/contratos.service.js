
const contratosRepository = require('./contratos.repository');

async function listarTodos() {
    return contratosRepository.listarTodos();
}

module.exports = {
    listarTodos
};
