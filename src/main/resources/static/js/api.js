const API = (() => {
  const BASE_URL = 'http://localhost:8080';

  const headers = () => ({
    'Content-Type': 'application/json',
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  });

  function getToken() {
    return sessionStorage.getItem('tw_token');
  }
  function setToken(token) {
    sessionStorage.setItem('tw_token', token);
  }
  function clearToken() {
    sessionStorage.removeItem('tw_token');
  }

  async function request(method, path, body = null) {

    const opts = {
      method,
      headers: headers()
    };

    if (body) {
      opts.body = JSON.stringify(body);
    }

    const res = await fetch(`${BASE_URL}${path}`, opts);

    if (!res.ok) {

      const texto = await res.text();

      console.error('Resposta do backend:', texto);

      throw new Error(`Erro ${res.status}`);
    }

    if (res.status === 204) {
      return null;
    }

    const texto = await res.text();

    return texto ? JSON.parse(texto) : null;
  }

  return {
    async login(usuario, senha) {
      const data = await request('POST', '/auth/login', { usuario, senha });
      if (data.token) setToken(data.token);
      return data;
    },
    logout: clearToken,
    isAdmin: () => !!getToken(),

    getStats() {
      return request('GET', '/stats');
    },

    getProjetos() {
      return request('GET', '/projeto');
    },
    cadastrarProjeto(dados) {
      return request('POST', '/projeto', dados);
    },

    cadastrarParticipante(dados) {
      return request('POST', '/participantes', dados);
    },

    getParticipantes() {
        return request('GET', '/participantes');
    },

    confirmarCoffee(dados) {
      return request('POST', '/participantes/coffe-break', dados);
    },

    getPatrocinadores() {
      return request('GET', '/patrocinadores');
    },
  };
})();