document.addEventListener('DOMContentLoaded', async () => {
  const toastContainer = document.getElementById('toastContainer');
  const osForm = document.getElementById('osForm');
  const osTableBody = document.getElementById('osTableBody');

  const urlParams = new URLSearchParams(window.location.search);
  const demandId = urlParams.get('id');

  if (!demandId) {
    alert('Nenhuma demanda selecionada.');
    window.location.href = '/manutencao.html';
    return;
  }

  let dadosDemandaAtual = {};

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

  // --- CARREGAR CONTRATOS NO SELECT DA NOVA OS ---
  async function carregarContratosSelect() {
    const select = document.getElementById('osContrato');
    const botao = osForm.querySelector('button[type="submit"]');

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

      select.replaceChildren(
        new Option('Selecione o contrato (Opcional / Equipe Interna)', '')
      );

      contratos.forEach(c => {
        select.add(new Option(
          `${c.empresa_nome} - Contrato: ${c.numero_contrato}`,
          c.id
        ));
      });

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

  // --- 1. BUSCAR DADOS DA DEMANDA ---
  async function carregarDetalhesDemanda() {
    try {
      const response = await fetch(`/api/demands/${demandId}`);
      if (!response.ok) throw new Error('Demanda não encontrada.');

      const d = await response.json();
      dadosDemandaAtual = d;

      document.getElementById('demandTitle').textContent = `Demanda Protocolo #${d.id}`;
      document.getElementById('infoNome').textContent = d.nome || 'Não informado';
      document.getElementById('infoMatricula').textContent = d.matricula || 'Não informada';
      document.getElementById('infoCargo').textContent = d.cargo || 'N/A';
      document.getElementById('infoRamal').textContent = d.ramal || 'N/A';
      document.getElementById('infoLocalSetor').textContent = `${d.unidade || 'N/A'} / ${d.setor || 'N/A'}`;
      document.getElementById('infoLocation').textContent = d.location || 'Não informado';
      document.getElementById('infoDescription').textContent = d.description || 'Sem descrição';

    } catch (error) {
      console.error(error);
      showToast('Erro ao carregar detalhes da demanda.', 'error');
    }
  }

  // --- 2. BUSCAR ORDENS DE SERVIÇO (OS) DESTA DEMANDA ---

  async function carregarOSs() {
    try {
      const response = await fetch(`/api/demands/${demandId}/os`);
      const oss = await response.json();

      if (oss.length === 0) {
        osTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Nenhuma Ordem de Serviço gerada para esta demanda ainda.</td></tr>`;
        return;
      }

      osTableBody.innerHTML = oss.map((os, index) => `
      <tr>
        <td>
          <a href="/detalhes-os.html?id=${escapeHTML(encodeURIComponent(os.id))}"
             style="color: var(--primary); font-weight: bold; text-decoration: none;">
            #OS-${escapeHTML(os.id)}
          </a>
        </td>
        <td>
          <span style="font-weight: 600; color: var(--primary);">
            ${escapeHTML(os.specialty)}
          </span>
        </td>
        <td>${escapeHTML(os.instructions || 'Nenhuma instrução adicional.')}</td>
        <td>${escapeHTML(formatarDataBrasilia(os.created_at, { comHora: true }))}</td>
        <td>${escapeHTML(os.status)}</td>
        <td style="display: flex; gap: 8px;">
          <a href="detalhes-os.html?id=${escapeHTML(encodeURIComponent(os.id))}"
             class="btn-ghost-sm"
             style="padding: 6px 12px; text-decoration: none; background: rgba(255,255,255,0.05);">
            Editar OS
          </a>
          <button type="button"
                  data-os-index="${index}"
                  class="btn-ghost-sm"
                  style="background: var(--primary); color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
            Imprimir
          </button>
        </td>
      </tr>
    `).join('');

      osTableBody.querySelectorAll('button[data-os-index]').forEach(button => {
        button.addEventListener('click', () => {
          const index = Number(button.dataset.osIndex);
          window.imprimirOS(oss[index]);
        });
      });

    } catch (error) {
      console.error(error);
      osTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted">Erro ao carregar Ordens de Serviço.</td></tr>`;
    }
  }


  // --- 3. CRIAR NOVA OS ---
  osForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (document.getElementById('osContrato').disabled) {
      showToast('Aguarde o carregamento dos contratos ou recarregue a página.', 'error');
      return;
    }
    const specialty = document.getElementById('osSpecialty').value;
    const instructions = document.getElementById('osInstructions').value.trim();
    const contrato_id = document.getElementById('osContrato').value;

    try {
      const response = await fetch(`/api/demands/${demandId}/os`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specialty, instructions, contrato_id })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      showToast('Ordem de Serviço gerada com sucesso!', 'success');
      osForm.reset();
      carregarOSs();

    } catch (error) {
      showToast(error.message, 'error');
    }
  });

  // --- 4. FUNÇÃO DE IMPRESSÃO ---
  window.imprimirOS = function (os) {
    document.getElementById('pDemandId').textContent = dadosDemandaAtual.id;
    document.getElementById('pDemandDate').textContent = formatarDataBrasilia(dadosDemandaAtual.created_at);
    document.getElementById('pLocation').textContent = dadosDemandaAtual.location;
    document.getElementById('pDescription').textContent = dadosDemandaAtual.description;

    document.getElementById('pNome').textContent = dadosDemandaAtual.nome;
    document.getElementById('pMatricula').textContent = dadosDemandaAtual.matricula;
    document.getElementById('pCargo').textContent = dadosDemandaAtual.cargo || 'N/A';
    document.getElementById('pUnidadeSetor').textContent = `${dadosDemandaAtual.unidade} / ${dadosDemandaAtual.setor || 'N/A'}`;
    document.getElementById('pRamal').textContent = dadosDemandaAtual.ramal || 'N/A';

    document.getElementById('pOsId').textContent = `OS-${os.id}`;
    document.getElementById('pSpecialty').textContent = os.specialty;
    document.getElementById('pInstructions').textContent = os.instructions || 'Nenhuma instrução específica informada.';

    window.print();
  };

  carregarDetalhesDemanda();
  carregarContratosSelect();
  carregarOSs();
});