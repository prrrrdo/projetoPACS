
const demandsRepository = require('./demands.repository');

async function listarTodas() {
    return demandsRepository.listarTodas();
}

async function listarPorUsuario(userId, usuarioAutenticado) {
    const requestedId = Number(userId);

    if (
        usuarioAutenticado.role !== 'manutencao' &&
        requestedId !== Number(usuarioAutenticado.id)
    ) {
        const error = new Error(
            'Você só pode consultar suas próprias solicitações.'
        );
        error.status = 403;
        throw error;
    }

    const idConsulta =
        usuarioAutenticado.role === 'manutencao'
            ? requestedId
            : usuarioAutenticado.id;

    return demandsRepository.listarPorUsuario(idConsulta);
}

async function buscarPorId(id, usuarioAutenticado) {
    const demand = await demandsRepository.buscarPorId(id);

    if (!demand) {
        const error = new Error('Demanda não encontrada.');
        error.status = 404;
        throw error;
    }

    if (
        usuarioAutenticado.role !== 'manutencao' &&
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

    if (!location || !description) {
        const error = new Error('Informe local e descrição.');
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
    if (!status) {
        const error = new Error('Informe o status.');
        error.status = 400;
        throw error;
    }

    const demand = await demandsRepository.atualizarStatus(id, status);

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
