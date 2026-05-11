const API_BASE = 'http://localhost:8080';
let dadosParticipantes = [];
let dadosProjetos      = [];

function atualizarRelogio() {
  const el = document.getElementById('data-hora');
  const tick = () => {
    const agora = new Date();
    el.textContent = agora.toLocaleString('pt-BR', {
      weekday:'long', day:'2-digit', month:'long', hour:'2-digit', minute:'2-digit'
    });
  };
  tick();
  setInterval(tick, 60000);
}

function getHeaders() {
  return { 'Content-Type': 'application/json' };
}

async function apiFetch(path) {
  const res = await fetch(`${API_BASE}${path}`, { headers: getHeaders() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}


async function carregarTudo() {
  await Promise.allSettled([
    carregarParticipantes(),
    carregarProjetos(),
  ]);
}


async function carregarParticipantes() {
  try {
    dadosParticipantes = await apiFetch('/participantes') ?? [];

    // Métricas
    const total  = dadosParticipantes.length;
    const coffe = dadosParticipantes.filter(p => p.coffe).length;

    document.getElementById('m-inscritos').textContent = total;
    document.getElementById('m-coffe').textContent    = coffe;

    document.getElementById('m-coffe-pct').innerHTML =
      `de <span>${total}</span> inscritos (${total ? Math.round(coffe/total*100) : 0}%)`;

    // Tabs coffe
    document.getElementById('coffe-confirmados').textContent = coffe;
    document.getElementById('coffe-pendentes').textContent   = total - coffe;

    document.getElementById('coffe-taxa').textContent =
      (total ? Math.round(coffe/total*100) : 0) + '%';

    renderParticipantes(dadosParticipantes);
    renderCoffee(dadosParticipantes);
    renderUltimosInscritos(dadosParticipantes.slice(-5).reverse());
    renderCursos(dadosParticipantes);

  } catch(e) {
    console.error('participantes:', e);
  }
}

function renderParticipantes(lista) {
  const tbody = document.getElementById('tbody-participantes');
  document.getElementById('count-participantes').textContent = `${lista.length} registros`;
  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><div class="empty-state-icon">◉</div>Nenhum participante encontrado</div></td></tr>`;
    return;
  }
  tbody.innerHTML = lista.map((p, i) => `
    <tr>
      <td style="color:var(--muted); font-size:.75rem;">${i+1}</td>
      <td style="font-weight:700;">${esc(p.nome)}</td>
      <td style="font-family:var(--font-mono); color:var(--muted);">${esc(p.ra)}</td>
      <td>${esc(p.curso)}</td>
      <td>${esc(p.serie)}</td>
      <td>${p.coffe
        ? '<span class="badge badge-green">☕ Confirmado</span>'
        : '<span class="badge badge-gray">— Sem coffe</span>'}</td>
    </tr>
  `).join('');
}

function filtrarParticipantes() {
  const busca  = document.getElementById('busca-participantes').value.toLowerCase();
  const serie  = document.getElementById('filtro-serie').value;
  const coffe = document.getElementById('filtro-coffe').value;
  const filtrado = dadosParticipantes.filter(p =>
    (!busca  || p.nome.toLowerCase().includes(busca) || p.ra.includes(busca)) &&
    (!serie  || p.serie === serie) &&
    (coffe === '' || String(p.coffe) === coffe)
  );
  renderParticipantes(filtrado);
}

function renderUltimosInscritos(lista) {
  const el = document.getElementById('lista-ultimos-inscritos');
  if (!lista.length) { el.innerHTML = '<div class="empty-state">Nenhum inscrito ainda</div>'; return; }
  el.innerHTML = lista.map(p => `
    <div class="mini-item">
      <div class="mini-item-left">
        <span class="mini-item-name">${esc(p.nome)}</span>
        <span class="mini-item-sub">${esc(p.curso)} · ${esc(p.serie)}</span>
      </div>
      ${p.coffe ? '<span class="badge badge-green">☕</span>' : ''}
    </div>
  `).join('');
}

function renderCursos(lista) {
  const el = document.getElementById('lista-cursos');
  const contagem = {};
  lista.forEach(p => { contagem[p.curso] = (contagem[p.curso] || 0) + 1; });
  const ordenado = Object.entries(contagem).sort((a,b) => b[1]-a[1]);
  const total = lista.length || 1;
  if (!ordenado.length) { el.innerHTML = '<div class="empty-state">Sem dados</div>'; return; }
  el.innerHTML = ordenado.map(([curso, n]) => `
    <div class="mini-item">
      <div class="mini-item-left">
        <span class="mini-item-name">${esc(curso)}</span>
        <div style="margin-top:.4rem; height:4px; background:var(--border); border-radius:2px; width:180px; overflow:hidden;">
          <div style="height:100%; width:${Math.round(n/total*100)}%; background:var(--accent); border-radius:2px;"></div>
        </div>
      </div>
      <span class="badge badge-blue">${n} inscrito${n>1?'s':''}</span>
    </div>
  `).join('');
}

function renderCoffee(lista) {
  const tbody = document.getElementById('tbody-coffe');
  const coffe = lista.filter(p => p.coffe);
  if (!coffe.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="empty-state-icon">☕</div>Nenhuma confirmação ainda</div></td></tr>`;
    return;
  }
  tbody.innerHTML = coffe.map((p, i) => `
    <tr>
      <td style="color:var(--muted); font-size:.75rem;">${i+1}</td>
      <td style="font-weight:700;">${esc(p.nome)}</td>
      <td style="font-family:var(--font-mono); color:var(--muted);">${esc(p.ra)}</td>
      <td style="color:var(--muted);">${esc(p.email ?? '—')}</td>
      <td><span class="badge badge-green">☕ Confirmado</span></td>
    </tr>
  `).join('');
}


async function carregarProjetos() {
  try {
    dadosProjetos = await apiFetch('/projetos') ?? [];
    document.getElementById('m-projetos').textContent = dadosProjetos.length;
    renderProjetos(dadosProjetos);
    renderUltimosProjetos(dadosProjetos.slice(-5).reverse());
  } catch(e) {
    console.error('projetos:', e);
  }
}

function renderProjetos(lista) {
  const tbody = document.getElementById('tbody-projetos');
  document.getElementById('count-projetos').textContent = `${lista.length} registros`;
  if (!lista.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><div class="empty-state-icon">◧</div>Nenhum projeto ainda</div></td></tr>`;
    return;
  }
  tbody.innerHTML = lista.map((p, i) => `
    <tr>
      <td style="color:var(--muted); font-size:.75rem;">${i+1}</td>
      <td style="font-weight:700;">${esc(p.nomeProjeto)}</td>
      <td>${esc(p.nomeResponsavel)}</td>
      <td style="font-family:var(--font-mono); color:var(--muted);">${esc(p.ra)}</td>
      <td style="color:var(--muted); font-size:.78rem; max-width:280px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${esc(p.descricao)}</td>
    </tr>
  `).join('');
}

function filtrarProjetos() {
  const busca = document.getElementById('busca-projetos').value.toLowerCase();
  const filtrado = dadosProjetos.filter(p =>
    !busca ||
    p.nomeProjeto.toLowerCase().includes(busca) ||
    p.nomeResponsavel.toLowerCase().includes(busca) ||
    p.ra.includes(busca)
  );
  renderProjetos(filtrado);
}

function renderUltimosProjetos(lista) {
  const el = document.getElementById('lista-ultimos-projetos');
  if (!lista.length) { el.innerHTML = '<div class="empty-state">Nenhum projeto ainda</div>'; return; }
  el.innerHTML = lista.map(p => `
    <div class="mini-item">
      <div class="mini-item-left">
        <span class="mini-item-name">${esc(p.nomeProjeto)}</span>
        <span class="mini-item-sub">por ${esc(p.nomeResponsavel)} · RA ${esc(p.ra)}</span>
      </div>
      <span class="badge badge-blue">Projeto</span>
    </div>
  `).join('');
}


function mostrarAba(nome) {
  document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
  document.querySelectorAll('.sidebar-link').forEach(el => el.classList.remove('active'));

  document.getElementById(`aba-${nome}`)?.classList.add('active');
  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(l => {
    if (l.getAttribute('onclick')?.includes(`'${nome}'`)) l.classList.add('active');
  });
}


function exportarCSV(tipo) {
  let rows = [], nome = '';

  if (tipo === 'participantes') {
    nome = 'participantes_techweek.csv';
    rows = [
      ['Nome','RA','Curso','Período','coffe'],
      ...dadosParticipantes.map(p => [p.nome, p.ra, p.curso, p.serie, p.coffe ? 'Sim' : 'Não'])
    ];
  } else if (tipo === 'projetos') {
    nome = 'projetos_techweek.csv';
    rows = [
      ['Projeto','Responsável','RA','Descrição'],
      ...dadosProjetos.map(p => [p.nomeProjeto, p.nomeResponsavel, p.ra, p.descricao])
    ];
  } else if (tipo === 'coffe') {
    nome = 'coffe_techweek.csv';
    rows = [
      ['Nome','RA','E-mail'],
      ...dadosParticipantes.filter(p=>p.coffe).map(p => [p.nome, p.ra, p.email ?? ''])
    ];
  }

  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = nome; a.click();
  URL.revokeObjectURL(url);
}

 function mostrarAba(aba) {

   document.querySelectorAll('.tab-content')
     .forEach(el => el.classList.remove('active'));

   document.querySelectorAll('.sidebar-link')
     .forEach(el => el.classList.remove('active'));

   document
      .getElementById(`aba-${aba}`)
      .classList.add('active');

    event.target.classList.add('active');
  }

  if (
    document.referrer &&
    !document.referrer.includes('adm.html')
  ) {
    fetch('/logout', { method: 'POST' })
      .then(() => {
        window.location.href = '/adm.html';
      });
  }


function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function logout() {
    window.location.href = "/logout";
}

window.addEventListener('DOMContentLoaded', carregarTudo);