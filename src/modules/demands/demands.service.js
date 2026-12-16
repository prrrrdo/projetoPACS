
const demandsRepository = require('./demands.repository');

function validarId(id) {
    const numero = Number(id);

    if (
        !/^[0-9]+$/.test(String(id)) ||
        !Number.isInteger(numero) ||
        numero < 1 ||
        numero > 2147483647
    ) {
        const error = new Error('Identificador inválido.');
        error.status = 400;
        throw error;
    }

    return numero;
}

async function listarTodas() {
    return demandsRepository.listarTodas();
}

async function listarPorUsuario(userId, usuarioAutenticado) {
    const requestedId = validarId(userId);

    if (
        !['manutencao', 'administrador'].includes(usuarioAutenticado.role) &&
        requestedId !== Number(usuarioAutenticado.id)
    ) {
        const error = new Error(
            'Você só pode consultar suas próprias solicitações.'
        );
        error.status = 403;
        throw error;
    }

    const idConsulta =
        ['manutencao', 'administrador'].includes(usuarioAutenticado.role)
            ? requestedId
            : usuarioAutenticado.id;

    return demandsRepository.listarPorUsuario(idConsulta);
}

async function buscarPorId(id, usuarioAutenticado) {
    const idValidado = validarId(id);

    const demand = await demandsRepository.buscarPorId(idValidado);

    if (!demand) {
        const error = new Error('Demanda não encontrada.');
        error.status = 404;
        throw error;
    }

    if (
        !['manutencao', 'administrador'].includes(usuarioAutenticado.role) &&
        Number(demand.user_id) !== Number(usuarioAutenticado.id)
    ) {
        const error = new Error(
            'Você não tem acesso a esta solicitação.'
        );
        error.status = 403;
        throw error;
    }

    return demand;
}

async function criar(dados, usuarioAutenticado) {
    const { location, description } = dados;

    if (
        typeof location !== 'string' ||
        !location.trim()
    ) {
        const error = new Error('Informe um local válido.');
        error.status = 400;
        throw error;
    }

    if ([...location].length > 150) {
        const error = new Error(
            'O local deve ter no máximo 150 caracteres.'
        );
        error.status = 400;
        throw error;
    }

    if (
        typeof description !== 'string' ||
        !description.trim()
    ) {
        const error = new Error('Informe uma descrição válida.');
        error.status = 400;
        throw error;
    }

    return demandsRepository.criar(
        usuarioAutenticado.id,
        location,
        description
    );
}

async function atualizarStatus(id, status) {
    const idValidado = validarId(id);

    const statusPermitidos = [
        'Pendente',
        'Em andamento',
        'Concluído'
    ];

    if (!statusPermitidos.includes(status)) {
        const error = new Error('Status inválido.');
        error.status = 400;
        throw error;
    }

    const demand = await demandsRepository.atualizarStatus(
        idValidado,
        status
    );

    if (!demand) {
        const error = new Error('Demanda não encontrada.');
        error.status = 404;
        throw error;
    }

    return demand;
}

module.exports = {
    listarTodas,
    listarPorUsuario,
    buscarPorId,
    criar,
    atualizarStatus
};
