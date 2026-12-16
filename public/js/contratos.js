
document.addEventListener('DOMContentLoaded', async () => {

    const el = id => document.getElementById(id);

    const tabela = el('contratosTableBody');
    const dialog = el('contratoDialog');
    const form = el('contratoForm');
    const btnSalvar = el('btnSalvar');

    let usuario;
    let contratos = [];
    let contratoId = null;
    let modo = 'consulta';
    let salvando = false;

    const campos = [
        'numero_contrato',
        'objeto',
        'numero_sei',
        'empresa_nome',
        'nome_fantasia',
        'cnpj',
        'representante',
        'telefone',
        'email',
        'data_inicio',
        'data_fim',
        'valor_global',
        'gestor',
        'fiscal_titular',
        'fiscal_substituto',
        'supervisor',
        'observacoes',
        'situacao'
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
            throw new Error(dados.error || 'Erro ao processar solicitação.');
        }

        return dados;
    }

    // ==================================================
    // AUTENTICAÇÃO
    // ==================================================

    try {
        const dados = await api('/api/me');

        usuario = dados.user;

        if (!['administrador', 'manutencao'].includes(usuario.role)) {
            window.location.replace('/requisitante.html');
            return;
        }

    } catch (erro) {
        window.location.replace('/login.html');
        return;
    }

    const administrador = usuario.role === 'administrador';

    el('headerUserName').textContent =
        `${administrador ? 'Administrador' : 'Técnico'}: ${usuario.nome}`;

    el('btnNovoContrato').hidden = !administrador;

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

    function formatarData(valor) {
        if (!valor) return '—';

        const partes = String(valor).split('-');

        if (partes.length !== 3) return '—';

        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    function formatarValor(valor) {
        if (valor === null || valor === undefined || valor === '') {
            return '—';
        }

        const numero = Number(valor);

        if (!Number.isFinite(numero)) return '—';

        return numero.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        });
    }

    function normalizarPesquisa(valor) {
        return String(valor ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    function classeVigencia(vigencia) {
        const classes = {
            'Vigente': 'status-verde',
            'A iniciar': 'status-azul',
            'Atenção': 'status-amarelo',
            'Vencimento próximo': 'status-laranja',
            'Vencimento iminente': 'status-vermelho',
            'Vencido': 'status-vermelho'
        };

        return classes[vigencia] || 'status-neutro';
    }

    function classeSituacao(situacao) {
        const classes = {
            'Ativo': 'status-verde',
            'Suspenso': 'status-amarelo',
            'Rescindido': 'status-vermelho'
        };

        return classes[situacao] || 'status-neutro';
    }

    function textoPrazo(dias) {
        if (dias === null || dias === undefined) return '';

        if (dias < 0) {
            return `Vencido há ${Math.abs(dias)} dia(s)`;
        }

        if (dias === 0) return 'Vence hoje';

        return `${dias} dia(s) restantes`;
    }

    // ==================================================
    // INDICADORES
    // ==================================================

    function atualizarIndicadores() {
        const alertas = [
            'Atenção',
            'Vencimento próximo',
            'Vencimento iminente'
        ];

        el('totalContratos').textContent = contratos.length;

        el('totalVigentes').textContent = contratos.filter(
            c => c.vigencia === 'Vigente'
        ).length;

        el('totalAVencer').textContent = contratos.filter(
            c => alertas.includes(c.vigencia)
        ).length;

        el('totalVencidos').textContent = contratos.filter(
            c => c.vigencia === 'Vencido'
        ).length;
    }

    // ==================================================
    // LISTAGEM E FILTROS
    // ==================================================

    function renderizarContratos() {
        const pesquisa = normalizarPesquisa(el('pesquisa').value);
        const situacao = el('filtroSituacao').value;
        const vigencia = el('filtroVigencia').value;

        const filtrados = contratos.filter(c => {

            const texto = normalizarPesquisa([
                c.numero_contrato,
                c.empresa_nome,
                c.objeto,
                c.numero_sei,
                c.cnpj
            ].join(' '));

            const correspondePesquisa = texto.includes(pesquisa);

            const correspondeSituacao =
                !situacao ||
                (situacao === 'sem-situacao'
                    ? !c.situacao
                    : c.situacao === situacao);

            const correspondeVigencia =
                !vigencia || c.vigencia === vigencia;

            return correspondePesquisa &&
                correspondeSituacao &&
                correspondeVigencia;
        });

        el('quantidadeResultados').textContent =
            `${filtrados.length} de ${contratos.length} contrato(s)`;

        if (!filtrados.length) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        Nenhum contrato encontrado.
                    </td>
                </tr>
            `;

            return;
        }

        tabela.innerHTML = filtrados.map(c => `
            <tr>
                <td>
                    <span class="contrato-numero">
                        ${escapeHTML(c.numero_contrato)}
                    </span>
                    <span class="contrato-secundario">
                        ${escapeHTML(c.numero_sei || 'SEI não informado')}
                    </span>
                </td>

                <td>
                    <strong>${escapeHTML(c.empresa_nome)}</strong>
                    <span class="contrato-secundario">
                        ${escapeHTML(c.objeto || '—')}
                    </span>
                </td>

                <td>${escapeHTML(formatarData(c.data_fim))}</td>

                <td>${escapeHTML(formatarValor(c.valor_global))}</td>

                <td>
                    <span class="status-contrato ${classeSituacao(c.situacao)}">
                        ${escapeHTML(c.situacao || 'Não informada')}
                    </span>
                </td>

                <td>
                    <span class="status-contrato ${classeVigencia(c.vigencia)}">
                        ${escapeHTML(c.vigencia)}
                    </span>

                    <span class="contrato-secundario">
                        ${escapeHTML(textoPrazo(c.dias_restantes))}
                    </span>
                </td>

                <td>
                    <div class="contrato-acoes">
                        <button type="button"
                            class="btn-ghost-sm"
                            data-acao="consulta"
                            data-id="${escapeHTML(c.id)}">
                            Consultar
                        </button>

                        ${administrador ? `
                            <button type="button"
                                class="btn-ghost-sm"
                                data-acao="edicao"
                                data-id="${escapeHTML(c.id)}">
                                Editar
                            </button>
                        ` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
    }

    async function carregarContratos() {
        try {
            contratos = await api('/api/contratos');

            atualizarIndicadores();
            renderizarContratos();

        } catch (erro) {
            tabela.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center">
                        ${escapeHTML(erro.message)}
                    </td>
                </tr>
            `;

            showToast(erro.message, 'error');
        }
    }

    // ==================================================
    // FORMULÁRIO
    // ==================================================

    function configurarFormulario(novoModo, contrato = null) {

        modo = novoModo;
        contratoId = contrato?.id ?? null;

        form.reset();

        el('formErro').hidden = true;
        el('formErro').textContent = '';

        const somenteLeitura = modo === 'consulta';

        for (const campo of campos) {
            const elemento = el(campo);

            elemento.value = contrato?.[campo] ?? '';
            elemento.disabled = somenteLeitura;
        }

        const titulos = {
            cadastro: 'Novo contrato',
            edicao: 'Editar contrato',
            consulta: 'Consultar contrato'
        };

        el('dialogTitulo').textContent = titulos[modo];

        btnSalvar.hidden = somenteLeitura || !administrador;

        el('btnCancelar').textContent =
            somenteLeitura ? 'Fechar' : 'Cancelar';

        dialog.showModal();
        dialog.scrollTop = 0;
    }

    function fecharFormulario() {
        if (!salvando) dialog.close();
    }

    async function abrirContrato(id, acao) {
        if (dialog.open || salvando) return;

        if (acao === 'edicao' && !administrador) return;

        try {
            const contrato = await api(
                `/api/contratos/${encodeURIComponent(id)}`
            );

            if (!dialog.open) {
                configurarFormulario(acao, contrato);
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

        if (!administrador || modo === 'consulta' || salvando) {
            return;
        }

        el('formErro').hidden = true;

        const dados = {};

        for (const campo of campos) {
            dados[campo] = el(campo).value.trim() || null;
        }

        const editando = modo === 'edicao';

        const rota = editando
            ? `/api/contratos/${encodeURIComponent(contratoId)}`
            : '/api/contratos';

        salvando = true;
        btnSalvar.disabled = true;
        btnSalvar.textContent = 'Salvando...';

        try {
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
                    ? 'Contrato atualizado com sucesso.'
                    : 'Contrato cadastrado com sucesso.'
            );

            await carregarContratos();

        } catch (erro) {
            el('formErro').textContent = erro.message;
            el('formErro').hidden = false;
            el('formErro').scrollIntoView({ block: 'nearest' });

        } finally {
            salvando = false;
            btnSalvar.disabled = false;
            btnSalvar.textContent = 'Salvar contrato';
        }
    });

    // ==================================================
    // EVENTOS
    // ==================================================

    el('pesquisa').addEventListener('input', renderizarContratos);

    el('filtroSituacao').addEventListener('change', renderizarContratos);

    el('filtroVigencia').addEventListener('change', renderizarContratos);

    el('btnLimparFiltros').addEventListener('click', () => {
        el('pesquisa').value = '';
        el('filtroSituacao').value = '';
        el('filtroVigencia').value = '';

        renderizarContratos();
    });

    el('btnNovoContrato').addEventListener('click', () => {
        if (administrador && !dialog.open) {
            configurarFormulario('cadastro');
        }
    });

    tabela.addEventListener('click', evento => {
        const botao = evento.target.closest('button[data-acao]');

        if (!botao) return;

        abrirContrato(botao.dataset.id, botao.dataset.acao);
    });

    el('btnFecharDialog').addEventListener('click', fecharFormulario);

    el('btnCancelar').addEventListener('click', fecharFormulario);

    dialog.addEventListener('cancel', evento => {
        if (salvando) evento.preventDefault();
    });

    el('btnLogout').addEventListener('click', async () => {
        try {
            await api('/api/logout', { method: 'POST' });

            localStorage.removeItem('sigmah_user');

            window.location.replace('/login.html');

        } catch (erro) {
            showToast(erro.message, 'error');
        }
    });

    // ==================================================
    // INICIALIZAÇÃO
    // ==================================================

    await carregarContratos();
});
