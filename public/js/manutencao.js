document.addEventListener('DOMContentLoaded', async () => {
  const toastContainer = document.getElementById('toastContainer');
  const maintenanceTableBody = document.getElementById('maintenanceTableBody');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    if (toastContainer) toastContainer.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(100%)'; setTimeout(() => toast.remove(), 300); }, 4000);
  }

  let user;
  try {
    const response = await fetch('/api/me');
    if (!response.ok) throw new Error('Sessão não autenticada.');
    ({ user } = await response.json());
    if (!['manutencao', 'administrador'].includes(user.role)) {
      window.location.replace(user.role === 'requisitante' ? '/requisitante.html' : '/login.html');
      return;
    }
  } catch (_) {
    window.location.replace('/login.html');
    return;
  }

  document.getElementById('headerUserName').textContent =
    `${user.role === 'administrador' ? 'Administrador' : 'Técnico'}: ${user.nome}`;


  async function carregarTodasDemandas() {
    try {
      const response = await fetch('/api/demands');
      const demands = await response.json();

      if (!response.ok) throw new Error(demands.error || 'Erro ao carregar demandas.');

      if (!demands.length) {
        maintenanceTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Nenhuma demanda registrada no sistema.</td></tr>';
        return;
      }

      maintenanceTableBody.innerHTML = demands.map(d => `
          <tr>
              <td>
                  <a href="/detalhes-demanda.html?id=${escapeHTML(encodeURIComponent(d.id))}"
                     style="color: var(--primary); font-weight: bold; text-decoration: none;">
                      #${escapeHTML(d.id)}
                  </a>
              </td>
              <td>${escapeHTML(d.solicitante || 'Desconhecido')} (${escapeHTML(d.unidade || 'N/A')})</td>
              <td>${escapeHTML(d.location)}</td>
              <td>${escapeHTML(d.description)}</td>
              <td>${escapeHTML(formatarDataBrasilia(d.created_at))}</td>
              <td>
                  <span style="font-weight: 600;">${escapeHTML(d.status)}</span>
              </td>
          </tr>
      `).join('');

    } catch (error) {
      console.error(error);
      maintenanceTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-muted" style="color:#ef4444;">${escapeHTML(error.message)}</td></tr>`;
    }
  }


  window.atualizarStatus = async (demandId, novoStatus) => {
    try {
      const response = await fetch(`/api/demands/${demandId}/status`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Erro ao atualizar status.');
      showToast(`Demanda #${demandId} atualizada para "${novoStatus}"!`, 'success');
      carregarTodasDemandas();
    } catch (error) { showToast(error.message, 'error'); }
  };

  carregarTodasDemandas();
  document.getElementById('btnLogout').addEventListener('click', async () => {
    await fetch('/api/logout', { method: 'POST' });
    localStorage.removeItem('sigmah_user');
    window.location.replace('/login.html');
  });
});
