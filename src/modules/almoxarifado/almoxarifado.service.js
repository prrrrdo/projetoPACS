const repository = require('./almoxarifado.repository');
const { randomUUID } = require('node:crypto');

function criarErro(mensagem, status = 400) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function validarId(id) {
    if (
        (typeof id !== 'number' && typeof id !== 'string') ||
        !/^\d+$/.test(String(id)) ||
        Number(id) <= 0 ||
        Number(id) > 2147483647
    ) {
        throw criarErro('ID do material inválido.');
    }

    return Number(id);
}

function validarCamposEditaveis(dados) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados do material inválidos.');
    }

    const campoInvalido = Object.keys(dados).find(
        campo => !repository.CAMPOS_EDITAVEIS.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(`Campo inválido para edição: ${campoInvalido}.`);
    }
}

function normalizarTexto(valor, campo, limite, obrigatorio = false) {
    if (valor != null && typeof valor !== 'string') {
        throw criarErro(`${campo} deve ser um texto.`);
    }

    const texto = valor?.trim() || null;

    if (obrigatorio && !texto) {
        throw criarErro(`O campo ${campo} é obrigatório.`);
    }

    if (texto?.includes('\0')) {
        throw criarErro(`${campo} contém um caractere inválido.`);
    }

    if (texto && limite && [...texto].length > limite) {
        throw criarErro(`${campo} deve ter até ${limite} caracteres.`);
    }

    return texto;
}

function normalizarDecimal(valor, campo, inteiros, decimais) {
    if (valor == null || (typeof valor === 'string' && !valor.trim())) {
        return null;
    }

    if (typeof valor !== 'string' && typeof valor !== 'number') {
        throw criarErro(`${campo} inválido.`);
    }

    const texto = String(valor).trim().replace(',', '.');
    const formato = new RegExp(`^\\d{1,${inteiros}}(\\.\\d{1,${decimais}})?$`);

    if (!formato.test(texto)) {
        throw criarErro(`${campo} inválido. Use até ${inteiros} dígitos inteiros e ${decimais} casas decimais.`);
    }

    const [parteInteira, parteDecimal = ''] = texto.split('.');
    const inteiro = parteInteira.replace(/^0+(?=\d)/, '');
    const fracao = parteDecimal.replace(/0+$/, '');
    return fracao ? `${inteiro}.${fracao}` : inteiro;
}

function validarBooleano(valor, campo) {
    if (typeof valor !== 'boolean') {
        throw criarErro(`${campo} deve ser verdadeiro ou falso.`);
    }

    return valor;
}

function validarDados(dados) {
    const unidadeEstoque = normalizarTexto(
        dados.unidade_estoque, 'Unidade de estoque', 20, true
    );
    const unidadeAquisicao = normalizarTexto(
        dados.unidade_aquisicao, 'Unidade de aquisição', 20, true
    );
    const fator = normalizarDecimal(dados.fator_conversao, 'Fator de conversão', 12, 3);
    const permiteFracionamento = validarBooleano(
        dados.permite_fracionamento, 'Permitir fracionamento'
    );

    if (fator === null || fator === '0') {
        throw criarErro('O fator de conversão deve ser maior que zero.');
    }

    if (unidadeEstoque.toLowerCase() === unidadeAquisicao.toLowerCase() && fator !== '1') {
        throw criarErro('Unidades iguais exigem fator de conversão igual a 1.');
    }

    if (!permiteFracionamento && fator.includes('.')) {
        throw criarErro('O fator de conversão deve ser inteiro para este material.');
    }

    return {
        gmat: normalizarTexto(dados.gmat, 'GMAT', 50),
        descricao: normalizarTexto(dados.descricao, 'Descrição', 255, true),
        categoria: normalizarTexto(dados.categoria, 'Categoria', 100),
        unidade_estoque: unidadeEstoque,
        unidade_aquisicao: unidadeAquisicao,
        fator_conversao: fator,
        permite_fracionamento: permiteFracionamento,
        valor_unitario_referencia: normalizarDecimal(
            dados.valor_unitario_referencia, 'Valor unitário de referência', 9, 6
        ),
        localizacao: normalizarTexto(dados.localizacao, 'Localização', 255),
        observacoes: normalizarTexto(dados.observacoes, 'Observações'),
        ativo: validarBooleano(dados.ativo, 'Ativo')
    };
}

async function listarTodos() {
    return repository.listarTodos();
}

async function buscarPorId(id) {
    const material = await repository.buscarPorId(validarId(id));

    if (!material) {
        throw criarErro('Material não encontrado.', 404);
    }

    return material;
}

async function criar(dados) {
    validarCamposEditaveis(dados);

    const unidadeEstoque = normalizarTexto(
        dados.unidade_estoque, 'Unidade de estoque', 20, true
    );
    const unidadeAquisicao = normalizarTexto(
        dados.unidade_aquisicao, 'Unidade de aquisição', 20
    ) ?? unidadeEstoque;

    const fatorPadrao = unidadeEstoque.toLowerCase() === unidadeAquisicao.toLowerCase()
        ? '1'
        : null;

    const material = validarDados({
        ...dados,
        unidade_estoque: unidadeEstoque,
        unidade_aquisicao: unidadeAquisicao,
        fator_conversao: dados.fator_conversao ?? fatorPadrao,
        permite_fracionamento: dados.permite_fracionamento ?? false,
        ativo: dados.ativo ?? true
    });

    return repository.criar(material);
}

async function atualizar(id, dados) {
    const materialId = validarId(id);
    validarCamposEditaveis(dados);

    return repository.emTransacao(async cliente => {
        // A movimentação de estoque deve usar o mesmo bloqueio do material.
        const atual = await repository.buscarPorId(materialId, cliente);

        if (!atual) {
            throw criarErro('Material não encontrado.', 404);
        }

        const material = validarDados({ ...atual, ...dados });

        if (
            material.unidade_estoque !== atual.unidade_estoque &&
            await repository.possuiMovimentacoes(materialId, cliente)
        ) {
            throw criarErro(
                'A unidade de estoque de um material com movimentações não pode ser alterada.',
                409
            );
        }

        if (
            !material.permite_fracionamento &&
            /\.[0-9]*[1-9]/.test(atual.saldo)
        ) {
            throw criarErro(
                'Regularize o saldo fracionário antes de desativar o fracionamento.',
                409
            );
        }

        return repository.atualizar(materialId, material, cliente);
    });
}

// ==================================================
// MOVIMENTAÇÕES DE ESTOQUE
// ==================================================

async function registrarEntrada(dados, usuarioId) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados da entrada inválidos.');
    }

    const camposPermitidos = [
        'material_id',
        'quantidade',
        'unidade',
        'justificativa'
    ];

    const campoInvalido = Object.keys(dados).find(
        campo => !camposPermitidos.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(`Campo inválido para entrada: ${campoInvalido}.`);
    }

    const materialId = validarId(dados.material_id);

    if (
        !['number', 'string'].includes(typeof usuarioId) ||
        !/^\d+$/.test(String(usuarioId)) ||
        Number(usuarioId) <= 0 ||
        Number(usuarioId) > 2147483647
    ) {
        throw criarErro('Usuário responsável inválido.');
    }

    const quantidadeInformada = normalizarDecimal(
        dados.quantidade,
        'Quantidade',
        12,
        3
    );

    if (
        quantidadeInformada === null ||
        quantidadeInformada === '0'
    ) {
        throw criarErro('A quantidade deve ser maior que zero.');
    }

    const unidadeInformada = normalizarTexto(
        dados.unidade,
        'Unidade',
        20,
        true
    );

    const justificativa = normalizarTexto(
        dados.justificativa,
        'Justificativa'
    );

    return repository.emTransacao(async cliente => {
        const material = await repository.buscarPorId(
            materialId,
            cliente
        );

        if (!material) {
            throw criarErro('Material não encontrado.', 404);
        }

        if (!material.ativo) {
            throw criarErro('O material está inativo.', 409);
        }

        let fator;
        let unidade;

        if (
            unidadeInformada.toLowerCase() ===
            material.unidade_estoque.toLowerCase()
        ) {
            fator = '1';
            unidade = material.unidade_estoque;

        } else if (
            unidadeInformada.toLowerCase() ===
            material.unidade_aquisicao.toLowerCase()
        ) {
            fator = material.fator_conversao;
            unidade = material.unidade_aquisicao;

        } else {
            throw criarErro(
                'Unidade incompatível com o cadastro do material.'
            );
        }

        const quantidadeCalculada = await repository.calcularQuantidade(
            quantidadeInformada,
            fator,
            cliente
        );

        const quantidade = normalizarDecimal(
            quantidadeCalculada.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''),
            'Quantidade convertida',
            12,
            3
        );

        if (!material.permite_fracionamento && quantidade.includes('.')) {
            throw criarErro(
                'Este material não permite quantidades fracionárias.'
            );
        }

        const atualizado = await repository.atualizarSaldo(
            materialId,
            quantidade,
            cliente
        );

        const movimentacao = await repository.registrarMovimentacao({
            material_id: materialId,
            usuario_id: Number(usuarioId),
            tipo: 'ENTRADA',
            quantidade,
            quantidade_informada: quantidadeInformada,
            unidade_informada: unidade,
            unidade_estoque: material.unidade_estoque,
            fator_conversao: fator,
            saldo_anterior: material.saldo,
            saldo_posterior: atualizado.saldo,
            valor_unitario_referencia: material.valor_unitario_referencia,
            justificativa
        }, cliente);

        return {
            material: atualizado,
            movimentacao
        };
    });
}

// ==================================================
// RETIRADAS DE ESTOQUE
// ==================================================

const STATUS_OS_PERMITIDOS = [
    'Aberta',
    'Em Andamento',
    'Em Execução',
    'Aguardando Peças',
    'Pendente',
    'Concluída'
];

function validarIdMovimentacao(id, campo) {
    if (
        !['number', 'string'].includes(typeof id) ||
        !/^\d+$/.test(String(id)) ||
        Number(id) <= 0 ||
        Number(id) > 2147483647
    ) {
        throw criarErro(`${campo} inválido.`);
    }

    return Number(id);
}

async function validarOSParaMovimentacao(osId, cliente) {
    const os = await repository.buscarOSParaMovimentacao(
        osId,
        cliente
    );

    if (!os) {
        throw criarErro(
            'Ordem de serviço não encontrada.',
            404
        );
    }

    if (os.possui_aceite) {
        throw criarErro(
            'Não são permitidas movimentações de materiais após o aceite fiscal da ordem de serviço.',
            409
        );
    }

    if (!STATUS_OS_PERMITIDOS.includes(os.status)) {
        throw criarErro(
            'A situação da ordem de serviço não permite movimentações.',
            409
        );
    }

    return os;
}


// ==================================================
// PROCESSAMENTO INDIVIDUAL DE UM ITEM
// ==================================================

async function processarItemRetirada(
    item,
    contexto,
    cliente
) {
    const {
        materialId,
        quantidade
    } = item;

    const {
        osId,
        responsavelId,
        tecnico,
        justificativa,
        atendimentoId
    } = contexto;

    const material = await repository.buscarPorId(
        materialId,
        cliente
    );

    if (!material) {
        throw criarErro(
            `Material ID ${materialId} não encontrado.`,
            404
        );
    }

    const identificacao =
        `${material.codigo_interno} — ${material.descricao}`;

    if (!material.ativo) {
        throw criarErro(
            `${identificacao}: material inativo.`,
            409
        );
    }

    if (
        !material.permite_fracionamento &&
        quantidade.includes('.')
    ) {
        throw criarErro(
            `${identificacao}: não permite quantidades fracionárias.`
        );
    }

    const saldoSuficiente =
        await repository.possuiSaldoSuficiente(
            materialId,
            quantidade,
            cliente
        );

    if (!saldoSuficiente) {
        throw criarErro(
            `${identificacao}: saldo insuficiente. ` +
            `Disponível: ${material.saldo} ${material.unidade_estoque}.`,
            409
        );
    }

    const atualizado = await repository.atualizarSaldo(
        materialId,
        `-${quantidade}`,
        cliente
    );

    const movimentacao =
        await repository.registrarMovimentacao({
            material_id: materialId,
            usuario_id: responsavelId,
            ordem_servico_id: osId,
            atendimento_id: atendimentoId,
            tipo: 'RETIRADA',
            quantidade,
            quantidade_informada: quantidade,
            unidade_informada: material.unidade_estoque,
            unidade_estoque: material.unidade_estoque,
            fator_conversao: '1',
            saldo_anterior: material.saldo,
            saldo_posterior: atualizado.saldo,
            valor_unitario_referencia:
                material.valor_unitario_referencia,
            tecnico,
            justificativa
        }, cliente);

    return {
        material: atualizado,
        movimentacao
    };
}

// ==================================================
// RETIRADA EM LOTE
// ==================================================

async function registrarRetiradaLote(dados, usuarioId) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados do atendimento inválidos.');
    }

    const camposPermitidos = [
        'ordem_servico_id',
        'tecnico',
        'justificativa',
        'itens'
    ];

    const campoInvalido = Object.keys(dados).find(
        campo => !camposPermitidos.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(
            `Campo inválido para atendimento: ${campoInvalido}.`
        );
    }

    const osId = validarIdMovimentacao(
        dados.ordem_servico_id,
        'ID da ordem de serviço'
    );

    const responsavelId = validarIdMovimentacao(
        usuarioId,
        'ID do usuário responsável'
    );

    const tecnico = normalizarTexto(
        dados.tecnico,
        'Técnico',
        150,
        true
    );

    const justificativa = normalizarTexto(
        dados.justificativa,
        'Justificativa'
    );

    if (
        !Array.isArray(dados.itens) ||
        dados.itens.length === 0
    ) {
        throw criarErro(
            'Informe pelo menos um material para retirada.'
        );
    }

    if (dados.itens.length > 100) {
        throw criarErro(
            'O atendimento permite até 100 materiais distintos.'
        );
    }

    const materiaisInformados = new Set();

    const itens = dados.itens.map((item, indice) => {
        if (
            !item ||
            typeof item !== 'object' ||
            Array.isArray(item)
        ) {
            throw criarErro(
                `Item ${indice + 1} inválido.`
            );
        }

        const campoInvalido = Object.keys(item).find(
            campo => ![
                'material_id',
                'quantidade'
            ].includes(campo)
        );

        if (campoInvalido !== undefined) {
            throw criarErro(
                `Item ${indice + 1}: campo inválido ${campoInvalido}.`
            );
        }

        const materialId = validarId(item.material_id);

        if (materiaisInformados.has(materialId)) {
            throw criarErro(
                `Material ID ${materialId} repetido no atendimento.`
            );
        }

        materiaisInformados.add(materialId);

        const quantidade = normalizarDecimal(
            item.quantidade,
            `Quantidade do material ID ${materialId}`,
            12,
            3
        );

        if (quantidade === null || quantidade === '0') {
            throw criarErro(
                `Material ID ${materialId}: ` +
                'a quantidade deve ser maior que zero.'
            );
        }

        return {
            materialId,
            quantidade
        };
    });

    // Ordem consistente de bloqueio dos materiais.
    itens.sort(
        (a, b) => a.materialId - b.materialId
    );

    const atendimentoId = randomUUID();

    const contexto = {
        osId,
        responsavelId,
        tecnico,
        justificativa,
        atendimentoId
    };

    return repository.emTransacao(async cliente => {
        // Bloquear e validar a OS uma única vez.
        await validarOSParaMovimentacao(
            osId,
            cliente
        );

        const resultados = [];

        for (const item of itens) {
            const resultado =
                await processarItemRetirada(
                    item,
                    contexto,
                    cliente
                );

            resultados.push(resultado);
        }

        return {
            atendimento_id: atendimentoId,
            ordem_servico_id: osId,
            tecnico,
            total_itens: resultados.length,
            itens: resultados
        };
    });
}

// ==================================================
// RETIRADA INDIVIDUAL — COMPATIBILIDADE
// ==================================================

async function registrarRetirada(dados, usuarioId) {
    if (
        !dados ||
        typeof dados !== 'object' ||
        Array.isArray(dados)
    ) {
        throw criarErro('Dados da retirada inválidos.');
    }

    const camposPermitidos = [
        'material_id',
        'ordem_servico_id',
        'quantidade',
        'tecnico',
        'justificativa'
    ];

    const campoInvalido = Object.keys(dados).find(
        campo => !camposPermitidos.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(
            `Campo inválido para retirada: ${campoInvalido}.`
        );
    }

    const resultado = await registrarRetiradaLote({
        ordem_servico_id: dados.ordem_servico_id,
        tecnico: dados.tecnico,
        justificativa: dados.justificativa,
        itens: [
            {
                material_id: dados.material_id,
                quantidade: dados.quantidade
            }
        ]
    }, usuarioId);

    return resultado.itens[0];
}


// ==================================================
// DEVOLUÇÕES DE ESTOQUE
// ==================================================

async function registrarDevolucao(dados, usuarioId) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados da devolução inválidos.');
    }

    const camposPermitidos = [
        'movimentacao_origem_id',
        'quantidade',
        'justificativa'
    ];

    const campoInvalido = Object.keys(dados).find(
        campo => !camposPermitidos.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(
            `Campo inválido para devolução: ${campoInvalido}.`
        );
    }

    const retiradaId = validarIdMovimentacao(
        dados.movimentacao_origem_id,
        'ID da retirada original'
    );

    const responsavelId = validarIdMovimentacao(
        usuarioId,
        'ID do usuário responsável'
    );

    const quantidade = normalizarDecimal(
        dados.quantidade,
        'Quantidade',
        12,
        3
    );

    if (quantidade === null || quantidade === '0') {
        throw criarErro('A quantidade deve ser maior que zero.');
    }

    const justificativa = normalizarTexto(
        dados.justificativa,
        'Justificativa',
        null,
        true
    );

    return repository.emTransacao(async cliente => {
        const retirada = await repository.buscarMovimentacaoPorId(
            retiradaId,
            cliente
        );

        if (!retirada) {
            throw criarErro(
                'Movimentação original não encontrada.',
                404
            );
        }

        if (retirada.tipo !== 'RETIRADA') {
            throw criarErro(
                'A devolução deve estar vinculada a uma retirada.'
            );
        }

        // Manter a mesma ordem de bloqueio das retiradas:
        // primeiro a OS e depois o material.

        await validarOSParaMovimentacao(
            retirada.ordem_servico_id,
            cliente
        );

        const material = await repository.buscarPorId(
            retirada.material_id,
            cliente
        );

        if (!material) {
            throw criarErro('Material não encontrado.', 404);
        }

        if (
            !material.permite_fracionamento &&
            quantidade.includes('.')
        ) {
            throw criarErro(
                'Este material não permite quantidades fracionárias.'
            );
        }

        const limite = await repository.consultarLimiteDevolucao(
            retiradaId,
            quantidade,
            cliente
        );

        if (!limite || !limite.permitido) {
            throw criarErro(
                'A quantidade excede o limite disponível para devolução.',
                409
            );
        }

        const atualizado = await repository.atualizarSaldo(
            material.id,
            quantidade,
            cliente
        );

        const movimentacao = await repository.registrarMovimentacao({
            material_id: material.id,
            usuario_id: responsavelId,
            ordem_servico_id: retirada.ordem_servico_id,
            movimentacao_origem_id: retirada.id,
            tipo: 'DEVOLUCAO',
            quantidade,
            quantidade_informada: quantidade,
            unidade_informada: retirada.unidade_estoque,
            unidade_estoque: retirada.unidade_estoque,
            fator_conversao: '1',
            saldo_anterior: material.saldo,
            saldo_posterior: atualizado.saldo,
            valor_unitario_referencia:
                retirada.valor_unitario_referencia,
            tecnico: retirada.tecnico,
            justificativa
        }, cliente);

        return {
            material: atualizado,
            movimentacao
        };
    });
}

// ==================================================
// PERDAS E AJUSTES DE ESTOQUE
// ==================================================

async function registrarAjuste(dados, usuarioId) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados da movimentação inválidos.');
    }

    const camposPermitidos = [
        'material_id',
        'tipo',
        'quantidade',
        'justificativa'
    ];

    const campoInvalido = Object.keys(dados).find(
        campo => !camposPermitidos.includes(campo)
    );

    if (campoInvalido !== undefined) {
        throw criarErro(
            `Campo inválido para ajuste: ${campoInvalido}.`
        );
    }

    const tiposPermitidos = [
        'PERDA',
        'AJUSTE_POSITIVO',
        'AJUSTE_NEGATIVO'
    ];

    if (!tiposPermitidos.includes(dados.tipo)) {
        throw criarErro('Tipo de movimentação inválido.');
    }

    const materialId = validarId(dados.material_id);

    const responsavelId = validarIdMovimentacao(
        usuarioId,
        'ID do usuário responsável'
    );

    const quantidade = normalizarDecimal(
        dados.quantidade,
        'Quantidade',
        12,
        3
    );

    if (quantidade === null || quantidade === '0') {
        throw criarErro('A quantidade deve ser maior que zero.');
    }

    const justificativa = normalizarTexto(
        dados.justificativa,
        'Justificativa',
        null,
        true
    );

    const reduzSaldo = dados.tipo !== 'AJUSTE_POSITIVO';

    return repository.emTransacao(async cliente => {
        const material = await repository.buscarPorId(
            materialId,
            cliente
        );

        if (!material) {
            throw criarErro('Material não encontrado.', 404);
        }

        if (
            !material.ativo &&
            dados.tipo === 'AJUSTE_POSITIVO'
        ) {
            throw criarErro('O material está inativo.', 409);
        }

        if (
            !material.permite_fracionamento &&
            quantidade.includes('.')
        ) {
            throw criarErro(
                'Este material não permite quantidades fracionárias.'
            );
        }

        if (reduzSaldo) {
            const saldoSuficiente =
                await repository.possuiSaldoSuficiente(
                    materialId,
                    quantidade,
                    cliente
                );

            if (!saldoSuficiente) {
                throw criarErro(
                    'Saldo insuficiente em estoque.',
                    409
                );
            }
        }

        const variacao = reduzSaldo
            ? `-${quantidade}`
            : quantidade;

        const atualizado = await repository.atualizarSaldo(
            materialId,
            variacao,
            cliente
        );

        const movimentacao = await repository.registrarMovimentacao({
            material_id: materialId,
            usuario_id: responsavelId,
            tipo: dados.tipo,
            quantidade,
            quantidade_informada: quantidade,
            unidade_informada: material.unidade_estoque,
            unidade_estoque: material.unidade_estoque,
            fator_conversao: '1',
            saldo_anterior: material.saldo,
            saldo_posterior: atualizado.saldo,
            valor_unitario_referencia:
                material.valor_unitario_referencia,
            justificativa
        }, cliente);

        return {
            material: atualizado,
            movimentacao
        };
    });
}

// ==================================================
// CONSULTAS DE MOVIMENTAÇÕES
// ==================================================

async function listarMovimentacoes() {
    return repository.listarMovimentacoes();
}

async function listarMovimentacoesPorMaterial(id) {
    const material = await buscarPorId(id);

    return repository.listarMovimentacoes(material.id);
}

async function listarMateriaisPorOS(id) {
    const osId = validarIdMovimentacao(
        id,
        'ID da ordem de serviço'
    );

    const os = await repository.buscarOSPorId(osId);

    if (!os) {
        throw criarErro(
            'Ordem de serviço não encontrada.',
            404
        );
    }

    const materiais = await repository.listarMateriaisPorOS(
        osId
    );

    return {
        ordem_servico: os,
        materiais
    };
}

async function listarOSElegiveis() {
    return repository.listarOSElegiveis(
        STATUS_OS_PERMITIDOS
    );
}

async function listarRetiradasDevolviveis(id) {

    const osId = validarIdMovimentacao(
        id,
        'ID da ordem de serviço'
    );

    const os = await repository.buscarOSPorId(osId);

    if (!os) {
        throw criarErro(
            'Ordem de serviço não encontrada.',
            404
        );
    }

    return repository.listarRetiradasDevolviveis(
        osId,
        STATUS_OS_PERMITIDOS
    );
}

module.exports = {
    listarTodos,
    buscarPorId,
    criar,
    atualizar,
    registrarEntrada,
    registrarRetirada,
    registrarRetiradaLote,
    registrarDevolucao,
    registrarAjuste,
    listarMovimentacoes,
    listarMovimentacoesPorMaterial,
    listarMateriaisPorOS,
    listarOSElegiveis,
        listarMateriaisPorOS,
    listarOSElegiveis,
    listarRetiradasDevolviveis
};