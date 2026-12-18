
document.addEventListener('DOMContentLoaded', async () => {

    const el = id => document.getElementById(id);
    const tabela = el('materiaisTableBody');

    let usuario;
    let materiais = [];
    let podeMovimentar = false;
    let carregando = false;

    const dialog = el('materialDialog');
    const form = el('materialForm');
    const btnSalvar = el('btnSalvar');

    let materialId = null;
    let modo = 'consulta';
    let salvando = false;

    const entradaDialog = el('entradaDialog');
    const entradaForm = el('entradaForm');

    let registrandoEntrada = false;
    let abrindoEntrada = false;

    const retiradaDialog = el('retiradaDialog');
    const retiradaForm = el('retiradaForm');

    let registrandoRetirada = false;
    let abrindoRetirada = false;

    let ordensElegiveisRetirada = [];
    let materiaisRetirada = [];

    let osSelecionadaRetirada = null;
    let materialSelecionadoRetirada = null;

    let sugestoesOSRetirada = [];
    let sugestoesMaterialRetirada = [];

    let indiceSugestaoOS = -1;
    let indiceSugestaoMaterial = -1;
    let itensRetirada = [];

    const devolucaoDialog = el('devolucaoDialog');
    const devolucaoForm = el('devolucaoForm');

    let registrandoDevolucao = false;
    let abrindoDevolucao = false;

    let ordensElegiveisDevolucao = [];
    let retiradasDevolviveis = [];

    let osSelecionadaDevolucao = null;
    let retiradaSelecionadaDevolucao = null;

    let sugestoesOSDevolucao = [];
    let indiceSugestaoOSDevolucao = -1;
    let consultaDevolucaoId = 0;

    const camposTexto = [
        'gmat',
        'descricao',
        'categoria',
        'localizacao',
        'unidade_estoque',
        'unidade_aquisicao',
        'fator_conversao',
        'observacoes'
    ];

    // ==================================================
    // COMUNICAÇÃO COM A API
    // ==================================================

    async function api(rota, opcoes = {}) {
        const resposta = await fetch(rota, opcoes);

        if (resposta.status === 401) {
            window.location.replace('/login.html');
            throw new Error('Sessão expirada.');
        }

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.error || 'Erro ao processar solicitação.'
            );
        }

        return dados;
    }

    // ==================================================
    // FUNÇÕES AUXILIARES
    // ==================================================

    function showToast(mensagem, tipo = 'success') {
        const toast = document.createElement('div');

        toast.className = `toast toast-${tipo}`;
        toast.textContent = mensagem;

        el('toastContainer').appendChild(toast);

        setTimeout(() => toast.remove(), 4000);
    }

    function normalizarPesquisa(valor) {
        return String(valor ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function formatarQuantidade(valor) {
        if (valor === null || valor === undefined || valor === '') {
            return '—';
        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) return '—';

        return numero.toLocaleString('pt-BR', {
            maximumFractionDigits: 3
        });
    }

    function formatarValor(valor, casasDecimais = 2) {
        if (valor === null || valor === undefined || valor === '') {
            return 'Não informado';
        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) return '—';

        return numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: casasDecimais
        });
    }

    function calcularValorEstoque(material) {
        if (
            material.valor_unitario_referencia === null ||
            material.valor_unitario_referencia === undefined ||
            material.valor_unitario_referencia === ''
        ) {
            return null;
        }

        return Number(material.saldo) *
            Number(material.valor_unitario_referencia);
    }

    // ==================================================
    // AUTENTICAÇÃO E PERMISSÕES
    // ==================================================

    try {
        const dados = await api('/api/me');

        usuario = dados.user;

        const perfisPermitidos = [
            'administrador',
            'manutencao',
            'almoxarife'
        ];

        if (!perfisPermitidos.includes(usuario.role)) {
            window.location.replace('/requisitante.html');
            return;
        }

    } catch (erro) {
        window.location.replace('/login.html');
        return;
    }

    const nomesPerfis = {
        administrador: 'Administrador',
        manutencao: 'Manutenção',
        almoxarife: 'Almoxarife'
    };

    el('headerUserName').textContent =
        `${nomesPerfis[usuario.role]}: ${usuario.nome}`;

    podeMovimentar = [
        'administrador',
        'almoxarife'
    ].includes(usuario.role);
    el('btnNovoMaterial').hidden = !podeMovimentar;
    el('btnEntrada').hidden = !podeMovimentar;
    el('btnRetirada').hidden = !podeMovimentar;
    el('btnDevolucao').hidden = !podeMovimentar;

    const podeAcessarOutrosModulos = [
        'administrador',
        'manutencao'
    ].includes(usuario.role);

    el('navDemandas').hidden = !podeAcessarOutrosModulos;
    el('navContratos').hidden = !podeAcessarOutrosModulos;

    // ==================================================
    // INDICADORES
    // ==================================================

    function atualizarIndicadores() {
        const ativos = materiais.filter(m => m.ativo);

        el('totalMateriais').textContent = ativos.length;

        el('totalComSaldo').textContent = ativos.filter(
            m => Number(m.saldo) > 0
        ).length;

        el('totalSemSaldo').textContent = ativos.filter(
            m => Number(m.saldo) === 0
        ).length;
    }

    // ==================================================
    // CATEGORIAS
    // ==================================================

    function atualizarCategorias() {
        const select = el('filtroCategoria');
        const selecionada = select.value;

        const categorias = [...new Set(
            materiais
                .map(m => m.categoria)
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b, 'pt-BR'));

        select.replaceChildren(new Option('Todas', ''));

        for (const categoria of categorias) {
            select.add(new Option(categoria, categoria));
        }

        if (categorias.includes(selecionada)) {
            select.value = selecionada;
        }
    }

    // ==================================================
    // LISTAGEM E FILTROS
    // ==================================================

    function renderizarMateriais() {
        const pesquisa = normalizarPesquisa(el('pesquisa').value);
        const categoria = el('filtroCategoria').value;
        const situacao = el('filtroSituacao').value;
        const saldo = el('filtroSaldo').value;

        const filtrados = materiais.filter(m => {

            const texto = normalizarPesquisa([
                m.codigo_interno,
                m.gmat,
                m.descricao,
                m.categoria,
                m.localizacao
            ].join(' '));

            const correspondePesquisa = texto.includes(pesquisa);

            const correspondeCategoria =
                !categoria || m.categoria === categoria;

            const correspondeSituacao =
                !situacao ||
                (situacao === 'ativo' && m.ativo) ||
                (situacao === 'inativo' && !m.ativo);

            const correspondeSaldo =
                !saldo ||
                (saldo === 'com-saldo' && Number(m.saldo) > 0) ||
                (saldo === 'sem-saldo' && Number(m.saldo) === 0);

            return correspondePesquisa &&
                correspondeCategoria &&
                correspondeSituacao &&
                correspondeSaldo;
        });

        el('quantidadeResultados').textContent =
            `${filtrados.length} de ${materiais.length} material(is)`;

        if (!filtrados.length) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center text-muted">
                        Nenhum material encontrado.
                    </td>
                </tr>
            `;

            return;
        }

        tabela.innerHTML = filtrados.map(m => `
            <tr>
                <td>
                    <span class="material-codigo">
                        ${escapeHTML(m.codigo_interno)}
                    </span>

                    <span class="material-secundario">
                        ${escapeHTML(
            m.gmat ? `GMAT: ${m.gmat}` : 'Sem GMAT'
        )}
                    </span>
                </td>

                <td>
                    <strong>${escapeHTML(m.descricao)}</strong>

                    <span class="material-secundario">
                        ${escapeHTML(m.categoria || 'Sem categoria')}
                    </span>
                </td>

                <td>
                    ${escapeHTML(m.localizacao || '—')}
                </td>

                <td>
                    <span class="${Number(m.saldo) > 0
                ? 'saldo-positivo'
                : 'saldo-zero'
            }">
                        ${escapeHTML(formatarQuantidade(m.saldo))}
                        ${escapeHTML(m.unidade_estoque)}
                    </span>
                </td>

                <td>
                    ${escapeHTML(
                formatarValor(m.valor_unitario_referencia, 6)
            )}
                </td>

                <td>
                    ${escapeHTML(
                formatarValor(calcularValorEstoque(m))
            )}
                </td>

                <td>
                    <span class="status-material ${m.ativo ? 'material-ativo' : 'material-inativo'
            }">
                        ${m.ativo ? 'Ativo' : 'Inativo'}
                    </span>
                </td>
                <td>
    <div class="material-acoes">

        <button type="button"
            class="btn-ghost-sm"
            data-acao="consulta"
            data-id="${escapeHTML(m.id)}">
            Consultar
        </button>

        ${podeMovimentar ? `
            <button type="button"
                class="btn-ghost-sm"
                data-acao="edicao"
                data-id="${escapeHTML(m.id)}">
                Editar
            </button>
        ` : ''}

    </div>
</td>
            </tr>
        `).join('');
    }

    // ==================================================
    // CARREGAMENTO DOS MATERIAIS
    // ==================================================

    async function carregarMateriais() {
        if (carregando) return;

        carregando = true;
        el('btnAtualizar').disabled = true;

        try {
            materiais = await api('/api/almoxarifado/materiais');

            atualizarIndicadores();
            atualizarCategorias();
            renderizarMateriais();

        } catch (erro) {
            materiais = [];

            for (const id of [
                'totalMateriais',
                'totalComSaldo',
                'totalSemSaldo'
            ]) {
                el(id).textContent = '—';
            }

            atualizarCategorias();
            el('quantidadeResultados').textContent = '';

            tabela.innerHTML = `
                <tr>
                    <td colspan="8" class="text-center">
                        ${escapeHTML(erro.message)}
                    </td>
                </tr>
            `;

            showToast(erro.message, 'error');

        } finally {
            carregando = false;
            el('btnAtualizar').disabled = false;
        }
    }

    // ==================================================
    // FORMULÁRIO DE MATERIAIS
    // ==================================================

    function lerDecimal(valor) {
        const texto = String(valor ?? '')
            .trim()
            .replace(',', '.');

        if (!texto) return null;

        if (!/^\d+(?:\.\d+)?$/.test(texto)) {
            return NaN;
        }

        const numero = Number(texto);

        return Number.isFinite(numero) ? numero : NaN;
    }

    function obterValorUnitario() {
        const texto = el('valorInformado').value.trim();

        if (!texto) return null;

        const valor = lerDecimal(texto);
        const fator = lerDecimal(el('fator_conversao').value);

        if (!Number.isFinite(valor) || valor < 0) {
            throw new Error('Informe um valor de referência válido.');
        }

        if (!Number.isFinite(fator) || fator <= 0) {
            throw new Error('Informe um fator de conversão válido.');
        }

        const unitario = el('modoValor').value === 'aquisicao'
            ? valor / fator
            : valor;

        if (!Number.isFinite(unitario)) {
            throw new Error('Valor unitário inválido.');
        }

        const arredondado = unitario.toFixed(6);

        if (Number(arredondado) >= 1000000000) {
            throw new Error('Valor unitário acima do limite permitido.');
        }

        if (valor > 0 && Number(arredondado) === 0) {
            throw new Error(
                'Valor unitário inferior à precisão permitida.'
            );
        }

        return arredondado;
    }

    function atualizarConversao() {
        const estoque = el('unidade_estoque').value.trim();
        const aquisicao = el('unidade_aquisicao').value.trim();
        const fator = lerDecimal(el('fator_conversao').value);

        if (
            estoque &&
            aquisicao &&
            Number.isFinite(fator) &&
            fator > 0
        ) {
            el('resumoConversao').textContent =
                `1 ${aquisicao} = ${formatarQuantidade(fator)} ${estoque}`;
        } else {
            el('resumoConversao').textContent = '';
        }

        try {
            const valor = obterValorUnitario();

            el('valorEstoque').value = valor === null
                ? ''
                : formatarValor(valor, 6);

            el('valorAquisicao').value = valor === null
                ? ''
                : formatarValor(Number(valor) * fator, 6);

        } catch {
            el('valorEstoque').value = '';
            el('valorAquisicao').value = '';
        }
    }

    function configurarFormulario(novoModo, material = null) {
        modo = novoModo;
        materialId = material?.id ?? null;

        form.reset();

        el('formErro').hidden = true;
        el('formErro').textContent = '';

        const somenteLeitura = modo === 'consulta';

        for (const campo of camposTexto) {
            const elemento = el(campo);

            elemento.value = material?.[campo] ??
                (campo === 'fator_conversao' ? '1' : '');

            elemento.disabled = somenteLeitura;
        }

        el('codigo_interno').value =
            material?.codigo_interno ?? 'Gerado automaticamente';

        el('saldo_atual').value = material
            ? `${formatarQuantidade(material.saldo)} ${material.unidade_estoque}`
            : '0';

        el('permite_fracionamento').checked =
            material?.permite_fracionamento ?? false;

        el('permite_fracionamento').disabled = somenteLeitura;

        el('ativo').value = String(material?.ativo ?? true);
        el('ativo').disabled = somenteLeitura;

        el('modoValor').value = 'estoque';
        el('modoValor').disabled = somenteLeitura;

        el('valorInformado').value =
            material?.valor_unitario_referencia ?? '';

        el('valorInformado').disabled = somenteLeitura;

        const titulos = {
            cadastro: 'Novo material',
            edicao: 'Editar material',
            consulta: 'Consultar material'
        };

        el('dialogTitulo').textContent = titulos[modo];

        btnSalvar.hidden = somenteLeitura || !podeMovimentar;

        el('btnCancelar').textContent =
            somenteLeitura ? 'Fechar' : 'Cancelar';

        atualizarConversao();

        dialog.showModal();
        dialog.scrollTop = 0;
    }

    function fecharFormulario() {
        if (!salvando) dialog.close();
    }

    async function abrirMaterial(id, acao) {
        if (dialog.open || salvando) return;

        if (acao === 'edicao' && !podeMovimentar) return;

        try {
            const material = await api(
                `/api/almoxarifado/materiais/${encodeURIComponent(id)}`
            );

            if (!dialog.open) {
                configurarFormulario(acao, material);
            }

        } catch (erro) {
            showToast(erro.message, 'error');
        }
    }

    // ==================================================
    // CADASTRO E EDIÇÃO
    // ==================================================

    form.addEventListener('submit', async evento => {
        evento.preventDefault();

        if (!podeMovimentar || modo === 'consulta' || salvando) {
            return;
        }

        el('formErro').hidden = true;

        try {
            const dados = {};

            for (const campo of camposTexto) {
                dados[campo] = el(campo).value.trim() || null;
            }

            const fator = lerDecimal(dados.fator_conversao);

            if (!Number.isFinite(fator) || fator <= 0) {
                throw new Error(
                    'O fator de conversão deve ser maior que zero.'
                );
            }

            dados.permite_fracionamento =
                el('permite_fracionamento').checked;

            dados.ativo = el('ativo').value === 'true';

            dados.valor_unitario_referencia =
                obterValorUnitario();

            const editando = modo === 'edicao';

            const rota = editando
                ? `/api/almoxarifado/materiais/${encodeURIComponent(materialId)}`
                : '/api/almoxarifado/materiais';

            salvando = true;
            btnSalvar.disabled = true;
            btnSalvar.textContent = 'Salvando...';

            await api(rota, {
                method: editando ? 'PATCH' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dados)
            });

            dialog.close();

            showToast(
                editando
                    ? 'Material atualizado com sucesso.'
                    : 'Material cadastrado com sucesso.'
            );

            await carregarMateriais();

        } catch (erro) {
            el('formErro').textContent = erro.message;
            el('formErro').hidden = false;

            el('formErro').scrollIntoView({
                block: 'nearest'
            });

        } finally {
            salvando = false;
            btnSalvar.disabled = false;
            btnSalvar.textContent = 'Salvar material';
        }
    });

    // ==================================================
    // ENTRADA DE MATERIAIS
    // ==================================================

    function obterMaterialEntrada() {
        const id = el('entradaMaterial').value;

        return materiais.find(
            m => String(m.id) === id && m.ativo
        );
    }

    function limparResumoEntrada() {
        el('entradaQuantidadeConvertida').textContent = '—';
        el('entradaSaldoPrevisto').textContent = '—';
        el('entradaValorEstimado').textContent = '—';
    }

    function calcularEntrada() {
        const material = obterMaterialEntrada();

        if (!material) {
            throw new Error('Selecione um material ativo.');
        }

        const texto = el('entradaQuantidade').value
            .trim()
            .replace(',', '.');

        if (!/^\d{1,12}(?:\.\d{1,3})?$/.test(texto)) {
            throw new Error(
                'Informe uma quantidade válida, com até três casas decimais.'
            );
        }

        const quantidade = Number(texto);

        if (!Number.isFinite(quantidade) || quantidade <= 0) {
            throw new Error(
                'A quantidade deve ser maior que zero.'
            );
        }

        const unidade = el('entradaUnidade').value;

        let fator;

        if (unidade === material.unidade_estoque) {
            fator = 1;

        } else if (unidade === material.unidade_aquisicao) {
            fator = Number(material.fator_conversao);

        } else {
            throw new Error('Selecione uma unidade válida.');
        }

        if (!Number.isFinite(fator) || fator <= 0) {
            throw new Error('Fator de conversão inválido.');
        }

        // Utiliza inteiros escalonados para validar a
        // precisão decimal da conversão sem arredondamento.

        const paraMilesimos = valor => {
            const [inteiro, decimal = ''] = String(valor)
                .replace(',', '.')
                .split('.');

            return BigInt(inteiro) * 1000n +
                BigInt(decimal.padEnd(3, '0'));
        };

        const quantidadeEscalada = paraMilesimos(texto);
        const fatorEscalado = paraMilesimos(
            fator === 1 ? '1' : material.fator_conversao
        );

        const produto = quantidadeEscalada * fatorEscalado;

        if (produto % 1000n !== 0n) {
            throw new Error(
                'A quantidade convertida excede três casas decimais.'
            );
        }

        const quantidadeConvertidaEscalada = produto / 1000n;

        if (
            !material.permite_fracionamento &&
            quantidadeConvertidaEscalada % 1000n !== 0n
        ) {
            throw new Error(
                'Este material não permite quantidades fracionadas.'
            );
        }

        const saldoEscalado = paraMilesimos(material.saldo);

        const saldoPrevistoEscalado =
            saldoEscalado + quantidadeConvertidaEscalada;

        if (saldoPrevistoEscalado >= 1000000000000000n) {
            throw new Error(
                'O saldo previsto excede o limite permitido.'
            );
        }

        const quantidadeConvertida =
            Number(quantidadeConvertidaEscalada) / 1000;

        const saldoPrevisto =
            Number(saldoPrevistoEscalado) / 1000;

        const valorEstimado =
            material.valor_unitario_referencia === null ||
                material.valor_unitario_referencia === undefined ||
                material.valor_unitario_referencia === ''
                ? null
                : quantidadeConvertida *
                Number(material.valor_unitario_referencia);

        return {
            material,
            quantidade: texto,
            unidade,
            quantidadeConvertida,
            saldoPrevisto,
            valorEstimado
        };
    }

    function atualizarResumoEntrada() {
        limparResumoEntrada();

        el('entradaErro').hidden = true;

        if (!el('entradaQuantidade').value.trim()) return;

        try {
            const resultado = calcularEntrada();
            const unidade = resultado.material.unidade_estoque;

            el('entradaQuantidadeConvertida').textContent =
                `+${formatarQuantidade(resultado.quantidadeConvertida)} ${unidade}`;

            el('entradaSaldoPrevisto').textContent =
                `${formatarQuantidade(resultado.saldoPrevisto)} ${unidade}`;

            el('entradaValorEstimado').textContent =
                formatarValor(resultado.valorEstimado);

        } catch (erro) {
            el('entradaErro').textContent = erro.message;
            el('entradaErro').hidden = false;
        }
    }

    function atualizarMaterialEntrada() {
        const material = obterMaterialEntrada();
        const selectUnidade = el('entradaUnidade');

        selectUnidade.replaceChildren();

        if (!material) {
            selectUnidade.add(
                new Option('Selecione o material', '')
            );

            el('entradaSaldoAtual').value = '';
            el('entradaValorUnitario').value = '';
            el('entradaLocalizacao').value = '';
            el('entradaResumoConversao').textContent = '';

            el('entradaErro').hidden = true;

            limparResumoEntrada();

            return;
        }

        el('entradaSaldoAtual').value =
            `${formatarQuantidade(material.saldo)} ${material.unidade_estoque}`;

        el('entradaValorUnitario').value =
            formatarValor(material.valor_unitario_referencia, 6);

        el('entradaLocalizacao').value =
            material.localizacao || 'Não informada';

        selectUnidade.add(
            new Option(
                `${material.unidade_estoque} — Estoque`,
                material.unidade_estoque
            )
        );

        if (
            material.unidade_aquisicao.toLowerCase() !==
            material.unidade_estoque.toLowerCase()
        ) {
            selectUnidade.add(
                new Option(
                    `${material.unidade_aquisicao} — Aquisição`,
                    material.unidade_aquisicao
                )
            );
        }

        el('entradaResumoConversao').textContent =
            `1 ${material.unidade_aquisicao} = ` +
            `${formatarQuantidade(material.fator_conversao)} ` +
            material.unidade_estoque;

        atualizarResumoEntrada();
    }

    async function abrirFormularioEntrada() {
        if (
            !podeMovimentar ||
            registrandoEntrada ||
            abrindoEntrada ||
            entradaDialog.open
        ) {
            return;
        }

        abrindoEntrada = true;
        el('btnEntrada').disabled = true;

        try {
            // Consulta novamente o estoque antes de abrir o modal.

            materiais = await api('/api/almoxarifado/materiais');

            atualizarIndicadores();
            atualizarCategorias();
            renderizarMateriais();

            const ativos = materiais.filter(m => m.ativo);

            if (!ativos.length) {
                showToast(
                    'Não existem materiais ativos para entrada.',
                    'error'
                );

                return;
            }

            entradaForm.reset();

            el('entradaErro').hidden = true;

            const select = el('entradaMaterial');

            select.replaceChildren(
                new Option('Selecione um material', '')
            );

            for (const material of ativos) {
                select.add(
                    new Option(
                        `${material.codigo_interno} — ${material.descricao}`,
                        String(material.id)
                    )
                );
            }

            atualizarMaterialEntrada();

            entradaDialog.showModal();
            entradaDialog.scrollTop = 0;

        } catch (erro) {
            showToast(erro.message, 'error');

        } finally {
            abrindoEntrada = false;
            el('btnEntrada').disabled = false;
        }
    }

    function fecharFormularioEntrada() {
        if (!registrandoEntrada) {
            entradaDialog.close();
        }
    }

    // ==================================================
    // REGISTRO DA ENTRADA
    // ==================================================

    entradaForm.addEventListener('submit', async evento => {
        evento.preventDefault();

        if (!podeMovimentar || registrandoEntrada) return;

        const botao = el('btnRegistrarEntrada');

        el('entradaErro').hidden = true;

        try {
            const resultado = calcularEntrada();

            const dados = {
                material_id: resultado.material.id,
                quantidade: resultado.quantidade,
                unidade: resultado.unidade,
                justificativa:
                    el('entradaJustificativa').value.trim() || null
            };

            registrandoEntrada = true;

            botao.disabled = true;
            botao.textContent = 'Registrando...';

            const resposta = await api(
                '/api/almoxarifado/entradas',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(dados)
                }
            );

            entradaDialog.close();

            showToast(
                'Entrada registrada com sucesso. Novo saldo: ' +
                formatarQuantidade(resposta.material.saldo) +
                ' ' +
                resposta.material.unidade_estoque
            );

            await carregarMateriais();

        } catch (erro) {
            el('entradaErro').textContent = erro.message;
            el('entradaErro').hidden = false;

            el('entradaErro').scrollIntoView({
                block: 'nearest'
            });

        } finally {
            registrandoEntrada = false;

            botao.disabled = false;
            botao.textContent = 'Registrar entrada';
        }
    });

    // ==================================================
    // RETIRADA DE MATERIAIS
    // ==================================================


    function fecharSugestoesRetirada(tipo) {

        const campo = tipo === 'os'
            ? el('retiradaOS')
            : el('retiradaPesquisaMaterial');

        const lista = tipo === 'os'
            ? el('retiradaSugestoesOS')
            : el('retiradaSugestoesMaterial');

        lista.hidden = true;

        campo.setAttribute('aria-expanded', 'false');
        campo.removeAttribute('aria-activedescendant');

        if (tipo === 'os') {
            indiceSugestaoOS = -1;
        } else {
            indiceSugestaoMaterial = -1;
        }
    }

    function exibirSugestoesRetirada(tipo) {

        const campo = tipo === 'os'
            ? el('retiradaOS')
            : el('retiradaPesquisaMaterial');

        const lista = tipo === 'os'
            ? el('retiradaSugestoesOS')
            : el('retiradaSugestoesMaterial');

        lista.hidden = false;

        campo.setAttribute('aria-expanded', 'true');
    }

    function destacarSugestaoRetirada(tipo, indice) {

        const campo = tipo === 'os'
            ? el('retiradaOS')
            : el('retiradaPesquisaMaterial');

        const lista = tipo === 'os'
            ? el('retiradaSugestoesOS')
            : el('retiradaSugestoesMaterial');

        const botoes = lista.querySelectorAll(
            '.retirada-sugestao'
        );

        botoes.forEach((botao, i) => {

            const selecionado = i === indice;

            botao.classList.toggle(
                'selecionada',
                selecionado
            );

            botao.setAttribute(
                'aria-selected',
                String(selecionado)
            );

        });

        if (botoes[indice]) {

            campo.setAttribute(
                'aria-activedescendant',
                botoes[indice].id
            );

            botoes[indice].scrollIntoView({
                block: 'nearest'
            });

        } else {
            campo.removeAttribute('aria-activedescendant');
        }
    }

    function pesquisarOSRetirada() {

        const campo = el('retiradaOS');
        const lista = el('retiradaSugestoesOS');
        const status = el('retiradaStatusOS');

        campo.value = campo.value.replace(/\D/g, '');

        const pesquisa = campo.value;

        osSelecionadaRetirada = null;
        indiceSugestaoOS = -1;
        atualizarConfirmacaoRetirada();

        status.textContent = '';
        status.className = 'material-secundario';

        lista.replaceChildren();

        if (!pesquisa) {

            sugestoesOSRetirada = [];
            fecharSugestoesRetirada('os');

            return;
        }

        sugestoesOSRetirada = ordensElegiveisRetirada
            .filter(os =>
                String(os.id).startsWith(pesquisa)
            )
            .sort((a, b) => Number(a.id) - Number(b.id));

        if (!sugestoesOSRetirada.length) {

            const mensagem = document.createElement('p');

            mensagem.className = 'retirada-sem-resultados';

            mensagem.textContent =
                'Nenhuma OS elegível encontrada.';

            lista.appendChild(mensagem);

            status.textContent = 'OS não disponível para retirada.';
            status.classList.add('os-invalida');

            exibirSugestoesRetirada('os');

            return;
        }

        sugestoesOSRetirada.forEach((os, indice) => {

            const botao = document.createElement('button');

            botao.type = 'button';
            botao.id = `retirada-os-opcao-${indice}`;

            botao.className = 'retirada-sugestao';

            botao.setAttribute('role', 'option');
            botao.setAttribute('aria-selected', 'false');

            botao.tabIndex = -1;

            // Exibe exclusivamente o número da OS.
            botao.textContent = String(os.id);

            botao.addEventListener('click', () => {
                selecionarOSRetirada(os);
            });

            lista.appendChild(botao);

        });

        exibirSugestoesRetirada('os');
    }

    function selecionarOSRetirada(os) {

        osSelecionadaRetirada = os;

        el('retiradaOS').value = String(os.id);

        const status = el('retiradaStatusOS');

        status.textContent = 'OS selecionada.';

        status.className =
            'material-secundario os-valida';

        fecharSugestoesRetirada('os');

        limparErroRetirada();

        atualizarConfirmacaoRetirada();

        el('retiradaTecnico').focus();
    }

    function limparMaterialSelecionadoRetirada() {

        materialSelecionadoRetirada = null;

        el('retiradaMaterialNome').textContent = '—';
        el('retiradaSaldo').textContent = '—';
        el('retiradaLocalizacao').textContent = '—';

        el('retiradaQuantidade').value = '';
        el('retiradaQuantidade').disabled = true;

        el('retiradaUnidade').value = '';

        el('btnAdicionarRetirada').disabled = true;
    }

    function pesquisarMaterialRetirada() {

        const campo = el('retiradaPesquisaMaterial');
        const lista = el('retiradaSugestoesMaterial');

        const pesquisa = normalizarPesquisa(campo.value);

        limparMaterialSelecionadoRetirada();

        indiceSugestaoMaterial = -1;

        lista.replaceChildren();

        if (!pesquisa) {

            sugestoesMaterialRetirada = [];

            fecharSugestoesRetirada('material');

            return;
        }

        sugestoesMaterialRetirada = materiaisRetirada
            .filter(material => {

                const texto = normalizarPesquisa([
                    material.codigo_interno,
                    material.gmat,
                    material.descricao
                ].join(' '));

                return pesquisa
                    .split(/\s+/)
                    .every(termo => texto.includes(termo));

            });

        if (!sugestoesMaterialRetirada.length) {

            const mensagem = document.createElement('p');

            mensagem.className = 'retirada-sem-resultados';

            mensagem.textContent =
                'Nenhum material disponível encontrado.';

            lista.appendChild(mensagem);

            exibirSugestoesRetirada('material');

            return;
        }

        sugestoesMaterialRetirada.forEach((material, indice) => {

            const botao = document.createElement('button');

            botao.type = 'button';
            botao.id = `retirada-material-opcao-${indice}`;

            botao.className = 'retirada-sugestao';

            botao.setAttribute('role', 'option');
            botao.setAttribute('aria-selected', 'false');

            botao.tabIndex = -1;

            const nome = document.createElement('strong');

            nome.textContent =
                `${material.codigo_interno} — ${material.descricao}`;

            const detalhes = document.createElement('small');

            detalhes.className = 'material-secundario';

            detalhes.textContent = [
                material.gmat
                    ? `GMAT: ${material.gmat}`
                    : 'Sem GMAT',

                `Saldo: ${formatarQuantidade(material.saldo)} ` +
                material.unidade_estoque,

                material.localizacao || 'Sem localização'

            ].join(' • ');

            botao.append(nome, detalhes);

            botao.addEventListener('click', () => {
                selecionarMaterialRetirada(material);
            });

            lista.appendChild(botao);

        });

        exibirSugestoesRetirada('material');
    }

    function selecionarMaterialRetirada(material) {

        materialSelecionadoRetirada = material;

        el('retiradaPesquisaMaterial').value =
            `${material.codigo_interno} — ${material.descricao}`;

        el('retiradaMaterialNome').textContent =
            material.descricao;

        el('retiradaSaldo').textContent =
            `${formatarQuantidade(material.saldo)} ` +
            material.unidade_estoque;

        el('retiradaLocalizacao').textContent =
            material.localizacao || 'Não informada';

        el('retiradaUnidade').value =
            material.unidade_estoque;

        el('retiradaQuantidade').value = '';

        el('retiradaQuantidade').disabled = false;

        el('btnAdicionarRetirada').disabled = false;

        limparErroRetirada();

        fecharSugestoesRetirada('material');

        el('retiradaQuantidade').focus();
    }

    function navegarSugestoesRetirada(evento, tipo) {

        const lista = tipo === 'os'
            ? el('retiradaSugestoesOS')
            : el('retiradaSugestoesMaterial');

        const sugestoes = tipo === 'os'
            ? sugestoesOSRetirada
            : sugestoesMaterialRetirada;

        let indice = tipo === 'os'
            ? indiceSugestaoOS
            : indiceSugestaoMaterial;

        if (evento.key === 'Escape' && !lista.hidden) {

            evento.preventDefault();
            evento.stopPropagation();

            fecharSugestoesRetirada(tipo);

            return;
        }

        if (evento.key === 'Enter') {

            evento.preventDefault();

            if (lista.hidden || !sugestoes.length) {
                return;
            }

            let selecionado;

            if (indice >= 0) {

                selecionado = sugestoes[indice];

            } else if (tipo === 'os') {

                selecionado = sugestoes.find(os =>
                    String(os.id) === el('retiradaOS').value
                );

            } else if (sugestoes.length === 1) {

                selecionado = sugestoes[0];
            }

            if (!selecionado) return;

            if (tipo === 'os') {
                selecionarOSRetirada(selecionado);
            } else {
                selecionarMaterialRetirada(selecionado);
            }

            return;
        }

        if (lista.hidden || !sugestoes.length) return;

        if (evento.key === 'ArrowDown') {

            evento.preventDefault();

            indice = (indice + 1) % sugestoes.length;

        } else if (evento.key === 'ArrowUp') {

            evento.preventDefault();

            indice = indice <= 0
                ? sugestoes.length - 1
                : indice - 1;

        } else {
            return;
        }

        if (tipo === 'os') {
            indiceSugestaoOS = indice;
        } else {
            indiceSugestaoMaterial = indice;
        }

        destacarSugestaoRetirada(tipo, indice);
    }

    function quantidadeRetiradaEmMilesimos(valor) {

        const texto = String(valor ?? '')
            .trim()
            .replace(',', '.');

        if (!/^\d{1,12}(?:\.\d{1,3})?$/.test(texto)) {

            throw new Error(
                'Informe uma quantidade válida, com até três casas decimais.'
            );
        }

        const [inteiro, decimal = ''] = texto.split('.');

        return BigInt(inteiro) * 1000n +
            BigInt(decimal.padEnd(3, '0'));
    }

    function quantidadeRetiradaEmTexto(valor) {

        const inteiro = valor / 1000n;

        const decimal = String(valor % 1000n)
            .padStart(3, '0')
            .replace(/0+$/, '');

        return decimal
            ? `${inteiro}.${decimal}`
            : String(inteiro);
    }

    function validarQuantidadeRetirada(material, quantidade) {

        const valor = quantidadeRetiradaEmMilesimos(quantidade);

        if (valor <= 0n) {

            throw new Error(
                'A quantidade deve ser maior que zero.'
            );
        }

        if (
            !material.permite_fracionamento &&
            valor % 1000n !== 0n
        ) {

            throw new Error(
                `${material.codigo_interno}: este material não permite quantidades fracionadas.`
            );
        }

        const saldo = quantidadeRetiradaEmMilesimos(
            material.saldo
        );

        if (valor > saldo) {

            throw new Error(
                `${material.codigo_interno}: saldo insuficiente. ` +
                `Disponível: ${formatarQuantidade(material.saldo)} ` +
                material.unidade_estoque + '.'
            );
        }

        return valor;
    }

    function exibirErroRetirada(mensagem) {

        el('retiradaErro').textContent = mensagem;
        el('retiradaErro').hidden = false;
    }

    function limparErroRetirada() {

        el('retiradaErro').textContent = '';
        el('retiradaErro').hidden = true;
    }

    function validarAtendimentoRetirada() {

        if (!osSelecionadaRetirada) {

            throw new Error(
                'Selecione uma ordem de serviço válida.'
            );
        }

        if (
            el('retiradaOS').value !==
            String(osSelecionadaRetirada.id)
        ) {

            throw new Error(
                'Selecione novamente a ordem de serviço.'
            );
        }

        if (!el('retiradaTecnico').value.trim()) {

            throw new Error(
                'Informe o técnico responsável.'
            );
        }

        if (!itensRetirada.length) {

            throw new Error(
                'Adicione pelo menos um material.'
            );
        }

        if (itensRetirada.length > 100) {

            throw new Error(
                'O atendimento permite até 100 materiais distintos.'
            );
        }

        for (const item of itensRetirada) {

            validarQuantidadeRetirada(
                item.material,
                item.quantidade
            );
        }
    }

    function atualizarConfirmacaoRetirada() {

        const botao = el('btnConfirmarRetirada');

        botao.disabled = true;

        if (!podeMovimentar || registrandoRetirada) {
            return;
        }

        try {

            validarAtendimentoRetirada();

            botao.disabled = false;

        } catch {
            // O atendimento ainda não está completo.
        }
    }

    function bloquearFormularioRetirada(bloquear) {

        const campos = retiradaDialog.querySelectorAll(
            'input, select, textarea, button'
        );

        if (bloquear) {

            for (const campo of campos) {

                campo.dataset.disabledAnterior =
                    String(campo.disabled);

                campo.disabled = true;
            }

        } else {

            for (const campo of campos) {

                campo.disabled =
                    campo.dataset.disabledAnterior === 'true';

                delete campo.dataset.disabledAnterior;
            }
        }

        el('btnConfirmarRetirada').textContent = bloquear
            ? 'Registrando...'
            : 'Confirmar retirada';

        if (!bloquear) {
            atualizarConfirmacaoRetirada();
        }
    }

    async function registrarAtendimentoRetirada(evento) {

        evento.preventDefault();

        if (
            !podeMovimentar ||
            registrandoRetirada ||
            !retiradaDialog.open
        ) {
            return;
        }

        limparErroRetirada();

        try {

            validarAtendimentoRetirada();

        } catch (erro) {

            exibirErroRetirada(erro.message);

            return;
        }

        const dados = {

            ordem_servico_id:
                osSelecionadaRetirada.id,

            tecnico:
                el('retiradaTecnico').value.trim(),

            justificativa:
                el('retiradaJustificativa').value.trim() || null,

            itens: itensRetirada.map(item => ({

                material_id: item.material.id,

                quantidade: quantidadeRetiradaEmTexto(
                    quantidadeRetiradaEmMilesimos(
                        item.quantidade
                    )
                )

            }))
        };

        registrandoRetirada = true;

        fecharSugestoesRetirada('os');
        fecharSugestoesRetirada('material');

        bloquearFormularioRetirada(true);

        try {

            const resposta = await api(
                '/api/almoxarifado/retiradas/lote',
                {
                    method: 'POST',

                    headers: {
                        'Content-Type': 'application/json'
                    },

                    body: JSON.stringify(dados)
                }
            );

            retiradaDialog.close();

            itensRetirada = [];

            showToast(
                `Retirada registrada com sucesso! ` +
                `OS ${resposta.ordem_servico_id} — ` +
                `${resposta.total_itens} material(is).`
            );

            await carregarMateriais();

        } catch (erro) {

            exibirErroRetirada(erro.message);

            el('retiradaErro').scrollIntoView({
                block: 'nearest'
            });

        } finally {

            registrandoRetirada = false;

            bloquearFormularioRetirada(false);
        }
    }

    async function abrirFormularioRetirada() {

        if (
            !podeMovimentar ||
            registrandoRetirada ||
            abrindoRetirada ||
            retiradaDialog.open
        ) {
            return;
        }

        abrindoRetirada = true;

        el('btnRetirada').disabled = true;

        try {

            const [ordens, estoque] = await Promise.all([

                api('/api/almoxarifado/os/elegiveis'),

                api('/api/almoxarifado/materiais')

            ]);

            ordensElegiveisRetirada = ordens;

            materiais = estoque;

            atualizarIndicadores();
            atualizarCategorias();
            renderizarMateriais();

            materiaisRetirada = materiais.filter(material =>
                material.ativo && Number(material.saldo) > 0
            );

            if (!ordensElegiveisRetirada.length) {

                showToast(
                    'Não existem OS elegíveis para retirada.',
                    'error'
                );

                return;
            }

            if (!materiaisRetirada.length) {

                showToast(
                    'Não existem materiais disponíveis para retirada.',
                    'error'
                );

                return;
            }

            retiradaForm.reset();

            osSelecionadaRetirada = null;

            itensRetirada = [];

            renderizarItensRetirada();

            sugestoesOSRetirada = [];
            sugestoesMaterialRetirada = [];

            limparMaterialSelecionadoRetirada();

            el('retiradaStatusOS').textContent = '';

            el('retiradaStatusOS').className =
                'material-secundario';

            el('retiradaErro').hidden = true;
            el('retiradaErro').textContent = '';

            el('retiradaSugestoesOS').replaceChildren();

            el('retiradaSugestoesMaterial').replaceChildren();

            fecharSugestoesRetirada('os');
            fecharSugestoesRetirada('material');

            el('btnConfirmarRetirada').disabled = true;

            retiradaDialog.showModal();
            retiradaDialog.scrollTop = 0;

            el('retiradaOS').focus();

        } catch (erro) {

            showToast(erro.message, 'error');

        } finally {

            abrindoRetirada = false;

            el('btnRetirada').disabled = false;
        }
    }

    function renderizarItensRetirada() {

        const corpo = el('retiradaItensBody');

        el('retiradaTotalItens').textContent =
            `${itensRetirada.length} ` +
            (itensRetirada.length === 1
                ? 'material adicionado'
                : 'materiais adicionados');

        if (!itensRetirada.length) {

            corpo.innerHTML = `
            <tr>
                <td colspan="5"
                    class="text-center text-muted">
                    Nenhum material adicionado.
                </td>
            </tr>
        `;

            atualizarConfirmacaoRetirada();

            return;
        }

        corpo.innerHTML = itensRetirada.map(item => {

            const material = item.material;

            return `
            <tr>

                <td>
                    <strong>
                        ${escapeHTML(material.descricao)}
                    </strong>

                    <span class="material-secundario">
                        ${escapeHTML(material.codigo_interno)}
                    </span>
                </td>

                <td>
                    ${escapeHTML(material.localizacao || '—')}
                </td>

                <td>
                    <input
                        class="retirada-quantidade-item"
                        inputmode="decimal"
                        maxlength="16"
                        aria-label="Quantidade de ${escapeHTML(material.descricao)}"
                        data-material-id="${escapeHTML(material.id)}"
                        value="${escapeHTML(item.quantidade)}">
                </td>

                <td>
                    ${escapeHTML(material.unidade_estoque)}
                </td>

                <td>
                    <button
                        type="button"
                        class="btn-ghost-sm retirada-remover"
                        data-remover-material="${escapeHTML(material.id)}">
                        Remover
                    </button>
                </td>

            </tr>
        `;

        }).join('');

        atualizarConfirmacaoRetirada();
    }

    function adicionarItemRetirada() {

        if (
            !podeMovimentar ||
            registrandoRetirada ||
            !retiradaDialog.open
        ) {
            return;
        }

        limparErroRetirada();

        try {

            const material = materialSelecionadoRetirada;

            if (!material) {

                throw new Error(
                    'Selecione um material.'
                );
            }

            const quantidade = validarQuantidadeRetirada(
                material,
                el('retiradaQuantidade').value
            );

            const existente = itensRetirada.find(item =>
                item.material.id === material.id
            );

            if (existente) {

                const quantidadeAnterior =
                    quantidadeRetiradaEmMilesimos(
                        existente.quantidade
                    );

                const total = quantidadeAnterior + quantidade;

                const totalTexto =
                    quantidadeRetiradaEmTexto(total);

                validarQuantidadeRetirada(
                    material,
                    totalTexto
                );

                existente.quantidade = totalTexto;

            } else {

                if (itensRetirada.length >= 100) {

                    throw new Error(
                        'Limite de 100 materiais por atendimento atingido.'
                    );
                }

                itensRetirada.push({

                    material,

                    quantidade:
                        quantidadeRetiradaEmTexto(quantidade)

                });
            }

            renderizarItensRetirada();

            el('retiradaPesquisaMaterial').value = '';

            limparMaterialSelecionadoRetirada();

            fecharSugestoesRetirada('material');

            el('retiradaPesquisaMaterial').focus();

        } catch (erro) {

            exibirErroRetirada(erro.message);

            el('retiradaQuantidade').focus();
        }
    }

    function fecharFormularioRetirada() {

        if (!registrandoRetirada) {
            retiradaDialog.close();
        }

    }

    // ==================================================
    // DEVOLUÇÃO DE MATERIAL
    // ==================================================

    function limparRetiradaSelecionadaDevolucao() {

        retiradaSelecionadaDevolucao = null;

        el('devolucaoTecnico').value = '';
        el('devolucaoDataRetirada').value = '';
        el('devolucaoLocalizacao').value = '';

        el('devolucaoQuantidadeRetirada').textContent = '—';
        el('devolucaoQuantidadeDevolvida').textContent = '—';
        el('devolucaoQuantidadeDisponivel').textContent = '—';

        el('devolucaoQuantidade').value = '';
        el('devolucaoQuantidade').disabled = true;

        el('devolucaoQuantidade').removeAttribute(
            'aria-invalid'
        );

        el('devolucaoUnidade').value = '';

        el('btnConfirmarDevolucao').disabled = true;
        limparErroDevolucao();
    }

    function fecharSugestoesOSDevolucao() {

        el('devolucaoSugestoesOS').hidden = true;

        el('devolucaoOS').setAttribute(
            'aria-expanded', 'false'
        );

        el('devolucaoOS').removeAttribute(
            'aria-activedescendant'
        );

        indiceSugestaoOSDevolucao = -1;
    }

    function limparMateriaisDevolucao() {

        retiradasDevolviveis = [];

        el('devolucaoPesquisaMaterial').value = '';
        el('devolucaoPesquisaMaterial').disabled = true;

        const select = el('devolucaoRetiradaOrigem');

        select.replaceChildren(
            new Option('Selecione uma OS', '')
        );

        select.disabled = true;

        limparRetiradaSelecionadaDevolucao();
    }

    function pesquisarOSDevolucao() {

        consultaDevolucaoId++;

        const campo = el('devolucaoOS');

        campo.value = campo.value.replace(/\D/g, '');

        const pesquisa = campo.value;

        osSelecionadaDevolucao = null;

        limparMateriaisDevolucao();
        fecharSugestoesOSDevolucao();

        const status = el('devolucaoStatusOS');
        const lista = el('devolucaoSugestoesOS');

        status.textContent = '';
        status.className = 'material-secundario';

        lista.replaceChildren();

        sugestoesOSDevolucao = [];

        if (!pesquisa) {
            return;
        }

        sugestoesOSDevolucao =
            ordensElegiveisDevolucao.filter(os =>
                String(os.id).startsWith(pesquisa)
            );

        if (!sugestoesOSDevolucao.length) {

            status.textContent = 'Nenhuma OS elegível encontrada.';
            status.classList.add('os-invalida');

            return;
        }

        sugestoesOSDevolucao.forEach((os, indice) => {

            const botao = document.createElement('button');

            botao.type = 'button';

            botao.id = `devolucao-sugestao-os-${indice}`;

            botao.setAttribute('role', 'option');
            botao.setAttribute('aria-selected', 'false');

            botao.textContent = String(os.id);

            botao.addEventListener('click', () => {
                selecionarOSDevolucao(os);
            });

            lista.appendChild(botao);
        });

        lista.hidden = false;

        campo.setAttribute('aria-expanded', 'true');
    }

    function navegarSugestoesOSDevolucao(evento) {

        const lista = el('devolucaoSugestoesOS');

        if (evento.key === 'Escape' && !lista.hidden) {

            evento.preventDefault();

            fecharSugestoesOSDevolucao();

            return;
        }

        if (evento.key === 'Enter') {

            evento.preventDefault();

            if (
                !lista.hidden &&
                indiceSugestaoOSDevolucao >= 0
            ) {

                selecionarOSDevolucao(
                    sugestoesOSDevolucao[
                    indiceSugestaoOSDevolucao
                    ]
                );

                return;
            }

            const os = ordensElegiveisDevolucao.find(
                item => String(item.id) === el('devolucaoOS').value
            );

            if (os) {
                selecionarOSDevolucao(os);
            }

            return;
        }

        if (
            lista.hidden ||
            !sugestoesOSDevolucao.length ||
            !['ArrowDown', 'ArrowUp'].includes(evento.key)
        ) {
            return;
        }

        evento.preventDefault();

        const total = sugestoesOSDevolucao.length;

        if (evento.key === 'ArrowDown') {

            indiceSugestaoOSDevolucao =
                (indiceSugestaoOSDevolucao + 1) % total;

        } else {

            indiceSugestaoOSDevolucao =
                indiceSugestaoOSDevolucao <= 0
                    ? total - 1
                    : indiceSugestaoOSDevolucao - 1;
        }

        const botoes = lista.querySelectorAll('button');

        botoes.forEach((botao, indice) => {

            const selecionado =
                indice === indiceSugestaoOSDevolucao;

            botao.classList.toggle(
                'selecionado', selecionado
            );

            botao.setAttribute(
                'aria-selected', String(selecionado)
            );
        });

        const selecionado =
            botoes[indiceSugestaoOSDevolucao];

        if (selecionado) {

            el('devolucaoOS').setAttribute(
                'aria-activedescendant',
                selecionado.id
            );

            selecionado.scrollIntoView({
                block: 'nearest'
            });
        }
    }

    async function selecionarOSDevolucao(os) {

        const consultaId = ++consultaDevolucaoId;

        osSelecionadaDevolucao = os;

        el('devolucaoOS').value = String(os.id);

        fecharSugestoesOSDevolucao();
        limparMateriaisDevolucao();

        const status = el('devolucaoStatusOS');

        status.className = 'material-secundario';
        status.textContent = 'Consultando retiradas...';

        try {

            const resultado = await api(
                `/api/almoxarifado/os/${os.id}/retiradas-devolviveis`
            );

            if (
                consultaId !== consultaDevolucaoId ||
                !devolucaoDialog.open
            ) {
                return;
            }

            retiradasDevolviveis = resultado;

            if (!retiradasDevolviveis.length) {

                status.textContent =
                    'Esta OS não possui retiradas disponíveis para devolução.';

                status.classList.add('os-invalida');

                el('devolucaoRetiradaOrigem').replaceChildren(
                    new Option('Nenhuma retirada disponível', '')
                );

                return;
            }

            status.textContent =
                `${retiradasDevolviveis.length} retirada(s) disponível(is).`;

            status.classList.add('os-valida');

            el('devolucaoPesquisaMaterial').disabled = false;

            renderizarRetiradasDevolucao();

            el('devolucaoPesquisaMaterial').focus();

        } catch (erro) {

            if (
                consultaId !== consultaDevolucaoId ||
                !devolucaoDialog.open
            ) {
                return;
            }

            status.textContent = erro.message;
            status.classList.add('os-invalida');
        }
    }

    function renderizarRetiradasDevolucao() {

        const pesquisa = normalizarPesquisa(
            el('devolucaoPesquisaMaterial').value
        );

        const termos = pesquisa.split(/\s+/).filter(Boolean);

        const filtradas = retiradasDevolviveis.filter(
            retirada => {

                const texto = normalizarPesquisa([
                    retirada.codigo_interno,
                    retirada.gmat,
                    retirada.material_descricao
                ].filter(Boolean).join(' '));

                return termos.every(
                    termo => texto.includes(termo)
                );
            }
        );

        const select = el('devolucaoRetiradaOrigem');

        select.replaceChildren(
            new Option(
                filtradas.length
                    ? 'Selecione a retirada original'
                    : 'Nenhuma retirada encontrada',
                ''
            )
        );

        limparRetiradaSelecionadaDevolucao();

        filtradas.forEach(retirada => {

            const quantidade = formatarQuantidade(
                retirada.quantidade_disponivel
            );

            const data = formatarDataBrasilia(
                retirada.created_at
            );

            const descricao = [
                retirada.codigo_interno,
                retirada.material_descricao,
                `Retirada #${retirada.movimentacao_origem_id}`,
                data,
                retirada.tecnico || 'Técnico não informado',
                `Disponível: ${quantidade} ${retirada.unidade_estoque}`
            ].join(' | ');

            select.appendChild(
                new Option(
                    descricao,
                    String(retirada.movimentacao_origem_id)
                )
            );
        });

        select.disabled = !filtradas.length;
    }

    function selecionarRetiradaDevolucao() {

        limparRetiradaSelecionadaDevolucao();

        const id = el('devolucaoRetiradaOrigem').value;

        if (!id) {
            return;
        }

        const retirada = retiradasDevolviveis.find(
            item => String(item.movimentacao_origem_id) === id
        );

        if (!retirada) {
            return;
        }

        retiradaSelecionadaDevolucao = retirada;

        el('devolucaoTecnico').value =
            retirada.tecnico || 'Não informado';

        el('devolucaoDataRetirada').value =
            formatarDataBrasilia(retirada.created_at);

        el('devolucaoLocalizacao').value =
            retirada.localizacao || 'Não informada';

        const unidade = retirada.unidade_estoque;

        el('devolucaoQuantidadeRetirada').textContent =
            `${formatarQuantidade(retirada.quantidade_retirada)} ${unidade}`;

        el('devolucaoQuantidadeDevolvida').textContent =
            `${formatarQuantidade(retirada.quantidade_devolvida)} ${unidade}`;

        el('devolucaoQuantidadeDisponivel').textContent =
            `${formatarQuantidade(retirada.quantidade_disponivel)} ${unidade}`;

        el('devolucaoUnidade').value = unidade;

        el('devolucaoQuantidade').disabled = false;

        el('devolucaoQuantidade').focus();
        atualizarConfirmacaoDevolucao();
    }

    function validarDevolucao() {

        if (
            !osSelecionadaDevolucao ||
            String(osSelecionadaDevolucao.id) !==
            el('devolucaoOS').value
        ) {
            throw new Error('Selecione uma OS válida.');
        }

        if (
            !retiradaSelecionadaDevolucao ||
            String(retiradaSelecionadaDevolucao.movimentacao_origem_id) !==
            el('devolucaoRetiradaOrigem').value
        ) {
            throw new Error('Selecione a retirada original.');
        }

        const quantidade = quantidadeRetiradaEmMilesimos(
            el('devolucaoQuantidade').value
        );

        const disponivel = quantidadeRetiradaEmMilesimos(
            retiradaSelecionadaDevolucao.quantidade_disponivel
        );

        if (quantidade <= 0n) {

            throw new Error(
                'Informe uma quantidade maior que zero.'
            );
        }

        if (
            !retiradaSelecionadaDevolucao.permite_fracionamento &&
            quantidade % 1000n !== 0n
        ) {

            throw new Error(
                'Este material não permite quantidades fracionadas.'
            );
        }

        if (quantidade > disponivel) {

            throw new Error(
                'A quantidade excede o limite disponível para devolução.'
            );
        }

        const justificativa =
            el('devolucaoJustificativa').value.trim();

        if (!justificativa) {

            throw new Error(
                'Informe a justificativa da devolução.'
            );
        }

        return {
            movimentacao_origem_id:
                Number(retiradaSelecionadaDevolucao.movimentacao_origem_id),

            quantidade:
                quantidadeRetiradaEmTexto(quantidade),

            justificativa
        };
    }

    function exibirErroDevolucao(mensagem) {

        el('devolucaoErro').textContent = mensagem;
        el('devolucaoErro').hidden = false;
    }

    function limparErroDevolucao() {

        el('devolucaoErro').textContent = '';
        el('devolucaoErro').hidden = true;

        el('devolucaoQuantidade').removeAttribute(
            'aria-invalid'
        );
    }

    function atualizarConfirmacaoDevolucao() {

        const botao = el('btnConfirmarDevolucao');

        botao.disabled = true;

        if (
            !podeMovimentar ||
            registrandoDevolucao
        ) {
            return;
        }

        try {

            validarDevolucao();

            botao.disabled = false;

        } catch {

            botao.disabled = true;
        }
    }

    function validarQuantidadeDevolucaoInterface() {

        limparErroDevolucao();

        const campo = el('devolucaoQuantidade');

        if (
            retiradaSelecionadaDevolucao &&
            campo.value.trim()
        ) {

            try {

                const quantidade =
                    quantidadeRetiradaEmMilesimos(campo.value);

                const disponivel =
                    quantidadeRetiradaEmMilesimos(
                        retiradaSelecionadaDevolucao.quantidade_disponivel
                    );

                if (quantidade <= 0n) {

                    throw new Error(
                        'Informe uma quantidade maior que zero.'
                    );
                }

                if (
                    !retiradaSelecionadaDevolucao.permite_fracionamento &&
                    quantidade % 1000n !== 0n
                ) {

                    throw new Error(
                        'Este material não permite fracionamento.'
                    );
                }

                if (quantidade > disponivel) {

                    throw new Error(
                        'Quantidade superior à disponível para devolução.'
                    );
                }

            } catch (erro) {

                campo.setAttribute('aria-invalid', 'true');

                exibirErroDevolucao(erro.message);
            }
        }

        atualizarConfirmacaoDevolucao();
    }

    function bloquearFormularioDevolucao(bloquear) {

        const controles = devolucaoDialog.querySelectorAll(
            'input, select, textarea, button'
        );

        controles.forEach(controle => {

            if (bloquear) {

                controle.dataset.disabledAnterior =
                    String(controle.disabled);

                controle.disabled = true;

            } else {

                controle.disabled =
                    controle.dataset.disabledAnterior === 'true';

                delete controle.dataset.disabledAnterior;
            }
        });

        el('btnConfirmarDevolucao').textContent =
            bloquear
                ? 'Registrando...'
                : 'Confirmar devolução';

        if (!bloquear) {

            atualizarConfirmacaoDevolucao();
        }
    }

    async function registrarDevolucao(evento) {

        evento.preventDefault();

        if (
            !podeMovimentar ||
            registrandoDevolucao ||
            !devolucaoDialog.open
        ) {
            return;
        }

        limparErroDevolucao();

        let dados;

        try {

            dados = validarDevolucao();

        } catch (erro) {

            exibirErroDevolucao(erro.message);

            return;
        }

        const osId = osSelecionadaDevolucao.id;

        registrandoDevolucao = true;

        fecharSugestoesOSDevolucao();

        bloquearFormularioDevolucao(true);

        try {

            await api('/api/almoxarifado/devolucoes', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(dados)
            });

        } catch (erro) {

            exibirErroDevolucao(erro.message);

            el('devolucaoErro').scrollIntoView({
                block: 'nearest'
            });

            return;

        } finally {

            registrandoDevolucao = false;

            bloquearFormularioDevolucao(false);
        }

        devolucaoDialog.close();

        showToast(
            `Devolução da OS ${osId} registrada com sucesso.`
        );

        await carregarMateriais();
    }

    async function abrirFormularioDevolucao() {

        if (
            !podeMovimentar ||
            registrandoDevolucao ||
            abrindoDevolucao ||
            devolucaoDialog.open
        ) {
            return;
        }

        abrindoDevolucao = true;
        el('btnDevolucao').disabled = true;

        try {

            ordensElegiveisDevolucao = await api(
                '/api/almoxarifado/os/elegiveis'
            );

            ordensElegiveisDevolucao.sort(
                (a, b) => Number(a.id) - Number(b.id)
            );

            if (!ordensElegiveisDevolucao.length) {

                showToast(
                    'Nenhuma OS elegível para devolução.'
                );

                return;
            }

            consultaDevolucaoId++;

            devolucaoForm.reset();

            retiradasDevolviveis = [];
            osSelecionadaDevolucao = null;

            fecharSugestoesOSDevolucao();
            limparMateriaisDevolucao();

            el('devolucaoStatusOS').textContent = '';

            el('devolucaoStatusOS').className =
                'material-secundario';

            el('devolucaoErro').textContent = '';
            el('devolucaoErro').hidden = true;

            devolucaoDialog.showModal();
            devolucaoDialog.scrollTop = 0;

            el('devolucaoOS').focus();

        } catch (erro) {

            showToast(erro.message);

        } finally {

            abrindoDevolucao = false;
            el('btnDevolucao').disabled = false;
        }
    }

    function fecharFormularioDevolucao() {

        if (!registrandoDevolucao) {
            devolucaoDialog.close();
        }
    }

    // ==================================================
    // EVENTOS
    // ==================================================

    el('pesquisa').addEventListener(
        'input', renderizarMateriais
    );

    el('filtroCategoria').addEventListener(
        'change', renderizarMateriais
    );

    el('filtroSituacao').addEventListener(
        'change', renderizarMateriais
    );

    el('filtroSaldo').addEventListener(
        'change', renderizarMateriais
    );

    el('btnAtualizar').addEventListener(
        'click', carregarMateriais
    );

    el('btnLimparFiltros').addEventListener('click', () => {
        el('pesquisa').value = '';
        el('filtroCategoria').value = '';
        el('filtroSituacao').value = '';
        el('filtroSaldo').value = '';

        renderizarMateriais();
    });


    el('btnNovoMaterial').addEventListener('click', () => {
        if (podeMovimentar && !dialog.open) {
            configurarFormulario('cadastro');
        }
    });

    tabela.addEventListener('click', evento => {
        const botao = evento.target.closest('button[data-acao]');

        if (!botao) return;

        abrirMaterial(botao.dataset.id, botao.dataset.acao);
    });

    el('btnFecharDialog').addEventListener(
        'click', fecharFormulario
    );

    el('btnCancelar').addEventListener(
        'click', fecharFormulario
    );

    dialog.addEventListener('cancel', evento => {
        if (salvando) evento.preventDefault();
    });

    for (const id of [
        'unidade_estoque',
        'unidade_aquisicao',
        'fator_conversao',
        'valorInformado'
    ]) {
        el(id).addEventListener('input', atualizarConversao);
    }

    el('modoValor').addEventListener('change', () => {
        // Evita interpretar o preço anterior em outra unidade.
        el('valorInformado').value = '';

        atualizarConversao();
    });

    el('btnDevolucao').addEventListener(
        'click', abrirFormularioDevolucao
    );

    el('btnFecharDevolucao').addEventListener(
        'click', fecharFormularioDevolucao
    );

    el('btnCancelarDevolucao').addEventListener(
        'click', fecharFormularioDevolucao
    );

    devolucaoDialog.addEventListener(
        'cancel', evento => {

            if (registrandoDevolucao) {
                evento.preventDefault();
            }
        }
    );

    devolucaoForm.addEventListener(
        'submit', registrarDevolucao
    );

    el('devolucaoQuantidade').addEventListener(
        'input', validarQuantidadeDevolucaoInterface
    );

    el('devolucaoJustificativa').addEventListener(
        'input', atualizarConfirmacaoDevolucao
    );

    devolucaoForm.addEventListener(
        'keydown', evento => {

            if (
                evento.key === 'Enter' &&
                evento.target.tagName === 'INPUT'
            ) {

                evento.preventDefault();
            }
        }
    );

    el('btnRetirada').addEventListener(
        'click', abrirFormularioRetirada
    );

    el('retiradaOS').addEventListener(
        'input', pesquisarOSRetirada
    );

    el('retiradaOS').addEventListener(
        'keydown', evento => {
            navegarSugestoesRetirada(evento, 'os');
        }
    );

    el('retiradaPesquisaMaterial').addEventListener(
        'input', pesquisarMaterialRetirada
    );

    el('retiradaPesquisaMaterial').addEventListener(
        'keydown', evento => {
            navegarSugestoesRetirada(evento, 'material');
        }
    );

    el('btnAdicionarRetirada').addEventListener(
        'click', adicionarItemRetirada
    );

    el('retiradaQuantidade').addEventListener(
        'keydown', evento => {

            if (evento.key === 'Enter') {

                evento.preventDefault();

                adicionarItemRetirada();
            }
        }
    );

    el('retiradaTecnico').addEventListener(
        'input', atualizarConfirmacaoRetirada
    );

    el('retiradaItensBody').addEventListener(
        'input', evento => {

            if (registrandoRetirada) return;

            const campo = evento.target.closest(
                'input[data-material-id]'
            );

            if (!campo) return;

            const item = itensRetirada.find(item =>
                String(item.material.id) ===
                campo.dataset.materialId
            );

            if (!item) return;

            item.quantidade = campo.value;

            limparErroRetirada();

            try {

                validarQuantidadeRetirada(
                    item.material,
                    item.quantidade
                );

                campo.removeAttribute('aria-invalid');

            } catch (erro) {

                campo.setAttribute('aria-invalid', 'true');

                exibirErroRetirada(erro.message);
            }

            atualizarConfirmacaoRetirada();
        }
    );

    el('retiradaItensBody').addEventListener(
        'keydown', evento => {

            if (
                evento.key === 'Enter' &&
                evento.target.matches('input[data-material-id]')
            ) {

                evento.preventDefault();

                evento.target.blur();
            }
        }
    );

    el('retiradaItensBody').addEventListener(
        'click', evento => {

            if (registrandoRetirada) return;

            const botao = evento.target.closest(
                'button[data-remover-material]'
            );

            if (!botao) return;

            itensRetirada = itensRetirada.filter(item =>
                String(item.material.id) !==
                botao.dataset.removerMaterial
            );

            limparErroRetirada();

            renderizarItensRetirada();
        }
    );

    el('retiradaTecnico').addEventListener(
        'keydown', evento => {

            if (evento.key === 'Enter') {

                evento.preventDefault();

                el('retiradaPesquisaMaterial').focus();
            }
        }
    );

    retiradaDialog.addEventListener('click', evento => {

        if (
            !el('retiradaSugestoesOS').contains(evento.target) &&
            evento.target !== el('retiradaOS')
        ) {
            fecharSugestoesRetirada('os');
        }

        if (
            !el('retiradaSugestoesMaterial').contains(evento.target) &&
            evento.target !== el('retiradaPesquisaMaterial')
        ) {
            fecharSugestoesRetirada('material');
        }
    });

    retiradaDialog.addEventListener('focusin', evento => {

        if (
            evento.target !== el('retiradaOS') &&
            !el('retiradaSugestoesOS').contains(evento.target)
        ) {
            fecharSugestoesRetirada('os');
        }

        if (
            evento.target !== el('retiradaPesquisaMaterial') &&
            !el('retiradaSugestoesMaterial').contains(evento.target)
        ) {
            fecharSugestoesRetirada('material');
        }
    });

    el('btnFecharRetirada').addEventListener(
        'click', fecharFormularioRetirada
    );

    el('btnCancelarRetirada').addEventListener(
        'click', fecharFormularioRetirada
    );

    retiradaDialog.addEventListener('cancel', evento => {

        if (registrandoRetirada) {
            evento.preventDefault();
        }

    });

    retiradaForm.addEventListener(
        'submit', registrarAtendimentoRetirada
    );

    el('btnEntrada').addEventListener(
        'click', abrirFormularioEntrada
    );

    el('btnFecharEntrada').addEventListener(
        'click', fecharFormularioEntrada
    );

    el('btnCancelarEntrada').addEventListener(
        'click', fecharFormularioEntrada
    );

    el('entradaMaterial').addEventListener('change', () => {
        el('entradaQuantidade').value = '';
        atualizarMaterialEntrada();
    });

    el('entradaQuantidade').addEventListener(
        'input', atualizarResumoEntrada
    );

    el('entradaUnidade').addEventListener(
        'change', atualizarResumoEntrada
    );

    entradaDialog.addEventListener('cancel', evento => {
        if (registrandoEntrada) {
            evento.preventDefault();
        }
    });



    el('btnLogout').addEventListener('click', async () => {
        try {
            await api('/api/logout', {
                method: 'POST'
            });

            localStorage.removeItem('sigmah_user');

            window.location.replace('/login.html');

        } catch (erro) {
            showToast(erro.message, 'error');
        }
    });

    retiradaForm.addEventListener('keydown', evento => {

        if (
            evento.key === 'Enter' &&
            evento.target.matches('input')
        ) {
            evento.preventDefault();
        }
    });

    el('devolucaoOS').addEventListener(
        'input', pesquisarOSDevolucao
    );

    el('devolucaoOS').addEventListener(
        'keydown', navegarSugestoesOSDevolucao
    );

    el('devolucaoPesquisaMaterial').addEventListener(
        'input', renderizarRetiradasDevolucao
    );

    el('devolucaoRetiradaOrigem').addEventListener(
        'change', selecionarRetiradaDevolucao
    );

    devolucaoDialog.addEventListener('click', evento => {

        if (
            !el('devolucaoSugestoesOS').contains(evento.target) &&
            evento.target !== el('devolucaoOS')
        ) {
            fecharSugestoesOSDevolucao();
        }
    });

    devolucaoDialog.addEventListener('focusin', evento => {

        if (
            !el('devolucaoSugestoesOS').contains(evento.target) &&
            evento.target !== el('devolucaoOS')
        ) {
            fecharSugestoesOSDevolucao();
        }
    });

    devolucaoDialog.addEventListener('close', () => {

        consultaDevolucaoId++;

        fecharSugestoesOSDevolucao();
    });

    // ==================================================
    // INICIALIZAÇÃO
    // ==================================================

    await carregarMateriais();
});
