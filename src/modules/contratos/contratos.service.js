
const contratosRepository = require('./contratos.repository');

// ==================================================
// ERROS DE NEGÓCIO
// ==================================================

function criarErro(mensagem, status = 400) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

// ==================================================
// VALIDAÇÕES AUXILIARES
// ==================================================

function validarId(id) {
    const numero = Number(id);

    if (
        !Number.isSafeInteger(numero) ||
        numero <= 0 ||
        numero > 2147483647
    ) {
        throw criarErro('ID do contrato inválido.');
    }

    return numero;
}

function normalizarTexto(valor, campo, limite, obrigatorio = false) {
    if (valor != null && typeof valor !== 'string') {
        throw criarErro(`${campo} deve ser um texto.`);
    }

    const texto = valor?.trim() || null;

    if (obrigatorio && !texto) {
        throw criarErro(`${campo} é obrigatório.`);
    }

    if (texto && limite && texto.length > limite) {
        throw criarErro(
            `${campo} deve possuir até ${limite} caracteres.`
        );
    }

    return texto;
}

function validarData(valor, campo) {
    if (valor == null || valor === '') return null;

    if (
        typeof valor !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(valor) ||
        valor.startsWith('0000-')
    ) {
        throw criarErro(`${campo} inválida.`);
    }

    const data = new Date(`${valor}T00:00:00Z`);

    if (
        Number.isNaN(data.getTime()) ||
        data.toISOString().slice(0, 10) !== valor
    ) {
        throw criarErro(`${campo} inválida.`);
    }

    return valor;
}

function validarValor(valor) {
    if (valor == null || valor === '') return null;

    if (!['string', 'number'].includes(typeof valor)) {
        throw criarErro('Valor global inválido.');
    }

    const texto = String(valor).trim().replace(',', '.');

    if (!/^\d{1,13}(\.\d{1,2})?$/.test(texto)) {
        throw criarErro('Valor global inválido.');
    }

    return texto;
}


function validarCnpj(valor) {
    if (!valor) return null;

    const cnpj = valor
        .toUpperCase()
        .replace(/[.\-/\s]/g, '');

    if (
        !/^[A-Z0-9]{12}\d{2}$/.test(cnpj) ||
        /^(\d)\1{13}$/.test(cnpj)
    ) {
        throw criarErro('CNPJ inválido.');
    }

    function calcularDigito(base) {
        let peso = base.length - 7;
        let soma = 0;

        for (const caractere of base) {
            soma += (caractere.charCodeAt(0) - 48) * peso;

            peso--;

            if (peso < 2) peso = 9;
        }

        const resto = soma % 11;

        return resto < 2 ? 0 : 11 - resto;
    }

    const primeiro = calcularDigito(cnpj.slice(0, 12));
    const segundo = calcularDigito(cnpj.slice(0, 13));

    if (
        primeiro !== Number(cnpj[12]) ||
        segundo !== Number(cnpj[13])
    ) {
        throw criarErro('CNPJ inválido.');
    }

    return cnpj.replace(
        /^(.{2})(.{3})(.{3})(.{4})(.{2})$/,
        '$1.$2.$3/$4-$5'
    );
}


// ==================================================
// VALIDAR DADOS DO CONTRATO
// ==================================================

function validarDados(dados, contratoAtual = null) {
    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados do contrato inválidos.');
    }

    const contrato = {
        numero_contrato: normalizarTexto(
            dados.numero_contrato, 'Número do contrato', 100, true
        ),

        objeto: normalizarTexto(
            dados.objeto, 'Objeto do contrato', null, true
        ),

        numero_sei: normalizarTexto(
            dados.numero_sei, 'Número SEI', 100
        ),

        empresa_nome: normalizarTexto(
            dados.empresa_nome, 'Razão social', 255, true
        ),

        nome_fantasia: normalizarTexto(
            dados.nome_fantasia, 'Nome fantasia', 255
        ),

        cnpj: contratoAtual &&
            dados.cnpj === contratoAtual.cnpj
            ? contratoAtual.cnpj
            : validarCnpj(
            normalizarTexto(dados.cnpj, 'CNPJ', 20)
        ),

        representante: normalizarTexto(
            dados.representante, 'Representante', 150
        ),

        telefone: normalizarTexto(
            dados.telefone, 'Telefone', 30
        ),

        email: normalizarTexto(
            dados.email, 'E-mail', 150
        ),

        data_inicio: validarData(
            dados.data_inicio, 'Data de início'
        ),

        data_fim: validarData(
            dados.data_fim, 'Data de término'
        ),

        valor_global: validarValor(dados.valor_global),

        gestor: normalizarTexto(
            dados.gestor, 'Gestor', 150
        ),

        fiscal_titular: normalizarTexto(
            dados.fiscal_titular, 'Fiscal titular', 150
        ),

        fiscal_substituto: normalizarTexto(
            dados.fiscal_substituto, 'Fiscal substituto', 150
        ),

        supervisor: normalizarTexto(
            dados.supervisor, 'Supervisor', 150
        ),

        observacoes: normalizarTexto(
            dados.observacoes, 'Observações'
        ),

        situacao: normalizarTexto(
            dados.situacao, 'Situação contratual', 30
        )
    };

    if (
        contrato.email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contrato.email)
    ) {
        throw criarErro('E-mail inválido.');
    }

    if (
        contrato.data_inicio &&
        contrato.data_fim &&
        contrato.data_fim < contrato.data_inicio
    ) {
        throw criarErro(
            'A data de término não pode ser anterior à data de início.'
        );
    }

    const situacoesPermitidas = [
    'Ativo',
    'Suspenso',
    'Encerrado',
    'Rescindido'
    ];

    if (
        contrato.situacao &&
        !situacoesPermitidas.includes(contrato.situacao)
    ) {
     throw criarErro('Situação contratual inválida.');
    }

    return contrato;
}

// ==================================================
// LISTAR CONTRATOS
// ==================================================


function calcularVigencia(contrato) {
    const hoje = new Intl.DateTimeFormat('sv-SE', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).format(new Date());

    const { data_inicio, data_fim } = contrato;

    const diasRestantes = data_fim
        ? Math.round(
            (
                Date.parse(data_fim) -
                Date.parse(hoje)
            ) / 86400000
        )
        : null;

    let vigencia;

    if (data_inicio && data_inicio > hoje) {
        vigencia = 'A iniciar';

    } else if (diasRestantes === null) {
        vigencia = 'Não informada';

    } else if (diasRestantes < 0) {
        vigencia = 'Vencido';

    } else if (!data_inicio) {
        vigencia = 'Não informada';

    } else if (diasRestantes <= 30) {
        vigencia = 'Vencimento iminente';

    } else if (diasRestantes <= 60) {
        vigencia = 'Vencimento próximo';

    } else if (diasRestantes <= 90) {
        vigencia = 'Atenção';

    } else {
        vigencia = 'Vigente';
    }

    return {
        ...contrato,
        vigencia,
        dias_restantes: diasRestantes
    };
}


async function listarTodos() {
    const contratos = await contratosRepository.listarTodos();

    return contratos.map(calcularVigencia);
}

// ==================================================
// BUSCAR CONTRATO
// ==================================================

async function buscarPorId(id) {
    const contrato = await contratosRepository.buscarPorId(
        validarId(id)
    );

    if (!contrato) {
        throw criarErro('Contrato não encontrado.', 404);
    }

    return calcularVigencia(contrato);
}

// ==================================================
// CADASTRAR CONTRATO
// ==================================================

async function criar(dados) {
    const contrato = validarDados(dados);

    try {
        return calcularVigencia(
        await contratosRepository.criar(contrato)
        );

    } catch (erro) {
        if (
            erro.code === '23505' &&
            erro.constraint === 'contratos_numero_contrato_key'
        ) {
            throw criarErro(
                'Já existe um contrato com esse número.', 409
            );
        }

        throw erro;
    }
}

// ==================================================
// ATUALIZAR CONTRATO
// ==================================================

async function atualizar(id, dados) {
    const contratoId = validarId(id);

    const atual = await buscarPorId(contratoId);

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        throw criarErro('Dados do contrato inválidos.');
    }

    const contrato = validarDados({
    ...atual,
    ...dados
    }, atual);

    try {
        const resultado = await contratosRepository.atualizar(
            contratoId,
            contrato
        );

        if (!resultado) {
            throw criarErro('Contrato não encontrado.', 404);
        }

        return calcularVigencia(resultado);

    } catch (erro) {
        if (
            erro.code === '23505' &&
            erro.constraint === 'contratos_numero_contrato_key'
        ) {
            throw criarErro(
                'Já existe um contrato com esse número.', 409
            );
        }

        throw erro;
    }
}

// ==================================================
// EXPORTAÇÕES
// ==================================================

module.exports = {
    listarTodos,
    buscarPorId,
    criar,
    atualizar
};
