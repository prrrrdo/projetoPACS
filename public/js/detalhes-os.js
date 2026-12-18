document.addEventListener('DOMContentLoaded', async () => {
    const toastContainer = document.getElementById('toastContainer');
    const osUpdateForm = document.getElementById('osUpdateForm');
    const btnVoltar = document.getElementById('btnVoltar');

    const urlParams = new URLSearchParams(window.location.search);
    const osId = urlParams.get('id');

    if (!osId) {
        alert('Nenhuma Ordem de Serviço selecionada.');
        window.location.href = '/manutencao.html';
        return;
    }

    let demandIdGlobal = null;

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    const campoConclusao = document.getElementById('osCompletedAt');
    const formatoConclusao = new Intl.DateTimeFormat('pt-BR', {
        timeZone: FUSO_BRASILIA,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
    });

    function preencherDataConclusao(dataIso) {
        campoConclusao.readOnly = Boolean(dataIso);

        if (!dataIso) {
            campoConclusao.value = '';
            return;
        }

        const partes = Object.fromEntries(
            formatoConclusao.formatToParts(new Date(dataIso)).map(({ type, value }) => [type, value])
        );
        campoConclusao.value = `${partes.year}-${partes.month}-${partes.day}T${partes.hour}:${partes.minute}`;
    }

    // --- CONTROLE DE CAMPOS CONDICIONAIS NA TELA ---
    window.verificarCamposDinamicos = function () {
        const status = document.getElementById('osStatus').value;
        const pendenciaContainer = document.getElementById('pendenciaContainer');
        const anexoContainer = document.getElementById('anexoContainer');

        if (pendenciaContainer) {
            pendenciaContainer.style.display = (status === 'Pendente') ? 'block' : 'none';
        }
        if (anexoContainer) {
            anexoContainer.style.display = (status === 'Concluída' || status === 'Finalizada') ? 'block' : 'none';
        }
    };

    // --- CARREGAR CONTRATOS NO SELECT ---
    async function carregarContratosNoSelect(contratoAtualId) {
        const select = document.getElementById('osContratoSelect');
        const botao = osUpdateForm.querySelector('button[type="submit"]');

        select.disabled = true;
        botao.disabled = true;
        select.replaceChildren(new Option('Carregando contratos...', ''));

        try {
            const response = await fetch('/api/contratos');

            if (!response.ok) {
                throw new Error(`Falha HTTP ${response.status}`);
            }

            const contratos = await response.json();

            if (!Array.isArray(contratos) || !contratos.every(c =>
                c &&
                Number.isInteger(c.id) &&
                c.id > 0 &&
                typeof c.empresa_nome === 'string' &&
                typeof c.numero_contrato === 'string'
            )) {
                throw new Error('Resposta de contratos inválida.');
            }

            if (contratoAtualId != null &&
                !contratos.some(c => c.id === contratoAtualId)) {
                throw new Error('O contrato vinculado à OS não está disponível.');
            }

            select.replaceChildren(
                new Option('Nenhum / Equipe Interna', '')
            );

            contratos.forEach(c => {
                select.add(new Option(
                    `${c.empresa_nome} - Contrato: ${c.numero_contrato}`,
                    c.id
                ));
            });

            select.value = contratoAtualId == null
                ? ''
                : String(contratoAtualId);

            select.disabled = false;
            botao.disabled = false;

        } catch (error) {
            select.replaceChildren(
                new Option('Erro ao carregar contratos. Recarregue a página.', '')
            );

            console.error('Erro ao carregar contratos:', error);
            showToast('Não foi possível carregar os contratos. Recarregue a página.', 'error');
        }
    }

    // --- CARREGAR HISTÓRICO DE AUDITORIA (TIMELINE) ---

    async function carregarHistoricoOS() {
        const timelineContainer = document.getElementById('timelineContainer');
        if (!timelineContainer) return;

        try {
            const response = await fetch(`/api/os/${osId}/historico`);
            const historicos = await response.json();

            if (historicos.length === 0) {
                timelineContainer.innerHTML = `<p class="text-muted">Nenhum registro de auditoria encontrado.</p>`;
                return;
            }

            timelineContainer.innerHTML = historicos.map(h => `
            <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--border); padding: 12px 16px; border-radius: 8px; display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 4px;">
                        <span style="background: var(--primary); color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">${escapeHTML(h.new_status)}</span>
                        <span style="color: var(--text-muted); font-size: 13px;">(Anterior: ${escapeHTML(h.previous_status || 'Início')})</span>
                    </div>
                    <p style="font-size: 14px; margin-top: 4px;">${escapeHTML(h.observations || 'Sem observações adicionais.')}</p>
                    <small style="color: var(--text-muted); display: block; margin-top: 6px;">Responsável: <strong>${escapeHTML(h.changed_by)}</strong></small>
                </div>
                <div style="text-align: right; font-size: 12px; color: var(--text-muted);">
                    ${escapeHTML(formatarDataBrasilia(h.created_at, { comHora: true }))}
                </div>
            </div>
        `).join('');

        } catch (error) {
            console.error('Erro ao carregar histórico:', error);
            timelineContainer.innerHTML = `<p class="text-muted" style="color: #ef4444;">Erro ao carregar a linha do tempo de auditoria.</p>`;
        }
    }

    // ==================================================
    // MATERIAIS VINCULADOS PELO ALMOXARIFADO
    // ==================================================

    const formatoQuantidadeMaterial = new Intl.NumberFormat(
        'pt-BR',
        {
            maximumFractionDigits: 3
        }
    );

    const formatoCustoMaterial = new Intl.NumberFormat(
        'pt-BR',
        {
            style: 'currency',
            currency: 'BRL'
        }
    );

    function formatarQuantidadeMaterial(valor, unidade) {

        return `${formatoQuantidadeMaterial.format(Number(valor))} ${unidade}`;
    }

    function formatarCustoMaterial(valor) {

        if (valor === null || valor === undefined) {
            return 'Não informado';
        }

        return formatoCustoMaterial.format(Number(valor));
    }

    async function carregarMateriaisOS() {

        const mensagem = document.getElementById(
            'materiaisOSMensagem'
        );

        const conteudo = document.getElementById(
            'materiaisOSConteudo'
        );

        const tabela = document.getElementById(
            'materiaisOSTableBody'
        );

        const aviso = document.getElementById(
            'materiaisOSAviso'
        );

        const rotuloCusto = document.getElementById(
            'materiaisOSRotuloCusto'
        );

        const custoTotal = document.getElementById(
            'materiaisOSCustoTotal'
        );

        mensagem.hidden = false;
        mensagem.textContent = 'Carregando materiais...';

        conteudo.hidden = true;

        aviso.hidden = true;
        aviso.textContent = '';

        tabela.replaceChildren();

        try {

            const response = await fetch(
                `/api/almoxarifado/os/${encodeURIComponent(osId)}/materiais`,
                {
                    cache: 'no-store'
                }
            );

            if (!response.ok) {

                throw new Error(
                    `Falha HTTP ${response.status}`
                );
            }

            const dados = await response.json();

            if (
                !dados.ordem_servico ||
                String(dados.ordem_servico.id) !== String(osId) ||
                !Array.isArray(dados.materiais)
            ) {

                throw new Error(
                    'Resposta de materiais inválida.'
                );
            }

            const materiais = dados.materiais;

            if (materiais.length === 0) {

                mensagem.textContent =
                    'Nenhum material vinculado a esta OS pelo almoxarifado.';

                return;
            }

            let totalCentavos = 0n;
            let possuiCustoConhecido = false;

            const materiaisSemValor = [];

            materiais.forEach(material => {

                const unidade = material.unidade_estoque;

                const quantidadeSemValor =
                    Number(material.quantidade_sem_valor);

                const custoParcial = quantidadeSemValor > 0;

                const possuiValor =
                    material.custo_estimado_conhecido !== null &&
                    material.custo_estimado_conhecido !== undefined;

                if (possuiValor) {

                    const valor =
                        String(material.custo_estimado_conhecido);

                    if (!/^-?\d+(?:\.\d{1,2})?$/.test(valor)) {

                        throw new Error(
                            'Valor de material inválido.'
                        );
                    }

                    const negativo = valor.startsWith('-');

                    const [inteiro, decimal = ''] =
                        valor.replace('-', '').split('.');

                    const centavos =
                        BigInt(inteiro) * 100n +
                        BigInt(decimal.padEnd(2, '0'));

                    totalCentavos += negativo
                        ? -centavos
                        : centavos;

                    possuiCustoConhecido = true;
                }

                if (custoParcial) {

                    materiaisSemValor.push(
                        `${material.codigo_interno}: ` +
                        formatarQuantidadeMaterial(
                            quantidadeSemValor,
                            unidade
                        )
                    );
                }

                const identificacao = material.gmat
                    ? `${material.codigo_interno} | GMAT: ${material.gmat}`
                    : material.codigo_interno;

                const linha = document.createElement('tr');

                linha.innerHTML = `

                <td>

                    <span class="os-material-identificacao">
                        ${escapeHTML(material.descricao)}
                    </span>

                    <span class="os-material-codigo">
                        ${escapeHTML(identificacao)}
                    </span>

                </td>

                <td>
                    ${escapeHTML(
                    formatarQuantidadeMaterial(
                        material.quantidade_retirada,
                        unidade
                    )
                )}
                </td>

                <td>
                    ${escapeHTML(
                    formatarQuantidadeMaterial(
                        material.quantidade_devolvida,
                        unidade
                    )
                )}
                </td>

                <td class="os-material-consumo">
                    ${escapeHTML(
                    formatarQuantidadeMaterial(
                        material.quantidade_consumida,
                        unidade
                    )
                )}
                </td>

                <td>

                    ${escapeHTML(
                    formatarCustoMaterial(
                        material.custo_estimado_conhecido
                    )
                )}

                    ${custoParcial && possuiValor
                        ? '<span class="os-material-custo-parcial">Valor parcial</span>'
                        : ''
                    }

                </td>
            `;

                tabela.appendChild(linha);
            });

            rotuloCusto.textContent =
                materiaisSemValor.length > 0
                    ? 'Custo estimado conhecido'
                    : 'Custo estimado dos materiais';

            custoTotal.textContent = possuiCustoConhecido

                ? formatoCustoMaterial.format(
                    Number(totalCentavos) / 100
                )

                : 'Não informado';

            if (materiaisSemValor.length > 0) {

                aviso.textContent =
                    'Estimativa de custo incompleta. ' +
                    'Quantidades sem valor de referência histórico: ' +
                    materiaisSemValor.join('; ') +
                    '.';

                aviso.hidden = false;
            }

            mensagem.hidden = true;
            conteudo.hidden = false;

        } catch (error) {

            console.error(
                'Erro ao carregar materiais da OS:',
                error
            );

            conteudo.hidden = true;

            mensagem.hidden = false;

            mensagem.textContent =
                'Não foi possível carregar os materiais do almoxarifado. Recarregue a página.';
        }
    }


    // --- CARREGAR DADOS DA OS ---
    async function carregarDetalhesOS() {
        try {
            const response = await fetch(`/api/os/${osId}`);
            if (!response.ok) throw new Error('OS não encontrada.');

            const os = await response.json();
            demandIdGlobal = os.demand_id;

            btnVoltar.onclick = () => {
                window.location.href = `/detalhes-demanda.html?id=${os.demand_id}`;
            };

            document.getElementById('osTitle').textContent = `Ordem de Serviço #OS-${os.id} (Demanda #${os.demand_id})`;
            document.getElementById('infoSpecialty').textContent = os.specialty;
            document.getElementById('infoCreatedAt').textContent = formatarDataBrasilia(os.created_at, { comHora: true });
            document.getElementById('infoLocation').textContent = os.location;
            document.getElementById('infoSolicitante').textContent = `${os.solicitante} (${os.unidade} / ${os.setor || 'N/A'})`;
            document.getElementById('infoInstructions').textContent = os.instructions || 'Nenhuma instrução específica.';

            // Preenche os campos de formulário com os dados salvos
            document.getElementById('osStatus').value = os.status || 'Aberta';

            if (document.getElementById('osPriority')) {
                document.getElementById('osPriority').value = os.priority || 'MEDIA';
            }
            if (document.getElementById('osPendingReason')) {
                document.getElementById('osPendingReason').value = os.pending_reason || '';
            }
            if (document.getElementById('osAttachmentUrl')) {
                document.getElementById('osAttachmentUrl').value = os.attachment_url || '';
            }

            preencherDataConclusao(os.completed_at);
            document.getElementById('osExecutionNotes').value = os.execution_notes || '';
            document.getElementById('osMaterials').value = os.materials_used || '';

            // Dispara a verificação para exibir os campos condicionais caso necessário ao abrir a página
            verificarCamposDinamicos();

            // Carrega os contratos e seleciona o da OS atual
            await carregarContratosNoSelect(os.contrato_id);

            // Carrega o histórico e os materiais vinculados à OS
            await Promise.all([
                carregarHistoricoOS(),
                carregarMateriaisOS()
            ]);

        } catch (error) {
            console.error(error);
            showToast('Erro ao carregar detalhes da OS.', 'error');
        }
    }

    // --- SALVAR ATUALIZAÇÕES DA OS (COM SUPORTE A AUDITORIA E REGRAS) ---
    osUpdateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (document.getElementById('osContratoSelect').disabled) {
            showToast('Aguarde o carregamento dos contratos ou recarregue a página.', 'error');
            return;
        }

        const status = document.getElementById('osStatus').value;
        const priority = document.getElementById('osPriority') ? document.getElementById('osPriority').value : 'MEDIA';
        const pending_reason = document.getElementById('osPendingReason') ? document.getElementById('osPendingReason').value : null;
        const attachment_url = document.getElementById('osAttachmentUrl') ? document.getElementById('osAttachmentUrl').value.trim() : null;

        const completed_at = campoConclusao.readOnly ? undefined : campoConclusao.value;
        const execution_notes = document.getElementById('osExecutionNotes').value.trim();
        const materials_used = document.getElementById('osMaterials').value.trim();
        const contrato_id = document.getElementById('osContratoSelect') ? document.getElementById('osContratoSelect').value : null;
        try {
            const response = await fetch(`/api/os/${osId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status,
                    priority,
                    pending_reason,
                    attachment_url,
                    completed_at,
                    execution_notes,
                    materials_used,
                    contrato_id
                })
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            if (data.os.completed_at) preencherDataConclusao(data.os.completed_at);
            showToast('Ordem de Serviço atualizada com sucesso!', 'success');

            // Atualiza o histórico e os materiais sem recarregar a página
            await Promise.all([
                carregarHistoricoOS(),
                carregarMateriaisOS()
            ]);

        } catch (error) {
            showToast(error.message, 'error');
        }
    });

    carregarDetalhesOS();
});