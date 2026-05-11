const API_BASE = 'http://localhost:8080';


function mostrarMensagem(texto, tipo) {
  const el = document.getElementById('form-msg');
  el.textContent = texto;
  el.className = `form-msg ${tipo}`;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function limparMensagem() {
  const el = document.getElementById('form-msg');
  el.textContent = '';
  el.className = 'form-msg';
}

function setBtnCarregando(carregando) {
  const btn = document.querySelector('.btn-primary');
  btn.disabled = carregando;
  btn.textContent = carregando ? 'Enviando...' : 'Cadastrar Projeto';
}



function validar(nome, ra, projeto, descricao) {
  if (!nome.trim()) {
    mostrarMensagem('Informe o nome do responsável.', 'error');
    document.getElementById('nome').focus();
    return false;
  }
  if (!ra.trim() || !/^\d{5,12}$/.test(ra.trim())) {
    mostrarMensagem('Informe um RA válido (somente números).', 'error');
    document.getElementById('ra').focus();
    return false;
  }
  if (!projeto.trim()) {
    mostrarMensagem('Informe o nome do projeto.', 'error');
    document.getElementById('projeto').focus();
    return false;
  }
  if (!descricao.trim() || descricao.trim().length < 20) {
    mostrarMensagem('A descrição precisa ter pelo menos 20 caracteres.', 'error');
    document.getElementById('descricao').focus();
    return false;
  }
  return true;
}



async function enviarProjeto() {
  limparMensagem();

  const nome      = document.getElementById('nome').value.trim();
  const ra        = document.getElementById('ra').value.trim();
  const projeto   = document.getElementById('projeto').value.trim();
  const descricao = document.getElementById('descricao').value.trim();

  if (!validar(nome, ra, projeto, descricao)) return;

  setBtnCarregando(true);

  try {
    const response = await fetch(`${API_BASE}/projetos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nomeResponsavel: nome,
        ra,
        nomeProjeto: projeto,
        descricao,
      }),
    });

    if (response.status === 201 || response.ok) {
      mostrarMensagem(
        `Projeto "${projeto}" cadastrado com sucesso! Em breve ele aparecerá na lista.`,
        'success'
      );
      // Limpa os campos após sucesso
      document.getElementById('nome').value = '';
      document.getElementById('ra').value = '';
      document.getElementById('projeto').value = '';
      document.getElementById('descricao').value = '';

    } else if (response.status === 409) {
      mostrarMensagem(
        'Este RA já possui um projeto cadastrado. Cada participante pode cadastrar apenas um projeto.',
        'error'
      );

    } else {
      let msg = 'Erro ao cadastrar o projeto. Tente novamente.';
      try {
        const data = await response.json();
        if (data?.mensagem || data?.message) msg = data.mensagem ?? data.message;
      } catch (_) {}
      mostrarMensagem(msg, 'error');
    }

  } catch (err) {
    console.error('[projeto.js] Erro de rede:', err);
    mostrarMensagem(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      'error'
    );
  } finally {
    setBtnCarregando(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  ['nome', 'ra', 'projeto'].forEach(id => {
    document.getElementById(id)?.addEventListener('keydown', e => {
      if (e.key === 'Enter') enviarProjeto();
    });
  });
});