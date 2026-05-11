async function carregarParticipantes() {
  const container = document.getElementById('participantsList');

  try {
    const participantes = await API.getParticipantes();

    // ✅ Atualiza o stat de inscritos no hero
    document.getElementById('statInscritos').textContent = participantes.length;

    if (!participantes.length) {
      container.innerHTML = `<div class="loading-state">Nenhum participante encontrado.</div>`;
      return;
    }

    container.innerHTML = participantes.map(p => `
      <div class="participant-card">
        <div class="participant-badge">PARTICIPANTE</div>
        <div class="participant-name">${p.nome}</div>
        <div class="participant-info">E-mail: ${p.email}</div>
        <div class="participant-info">RA: ${p.ra}</div>
        <div class="participant-coffee ${p.coffe ? 'true' : 'false'}">
          ${p.coffe ? '☕ Vai no coffe' : '— Sem coffe'}
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="loading-state">Erro ao carregar participantes.</div>`;
  }
}

async function carregarProjetos() {
  const container = document.getElementById('projectsGrid');

  try {
    const projetos = await API.getProjetos();

    document.getElementById('statProjetos').textContent = projetos.length;

    if (!projetos.length) {
      container.innerHTML = `<div class="loading-state">Nenhum projeto encontrado.</div>`;
      return;
    }

    container.innerHTML = projetos.map(p => `
      <div class="project-card">
        <div class="project-name">${p.nome}</div>
        <div class="project-info">${p.descricao ?? ''}</div>
      </div>
    `).join('');

  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="loading-state">Erro ao carregar projetos.</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  carregarParticipantes();
  carregarProjetos();
});