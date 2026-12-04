const CHAVE_TOKEN = "centermaq_token";
const CHAVE_USUARIO = "centermaq_usuario";
const EVENTO_NAO_AUTORIZADO = "centermaq:nao-autorizado";

export function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function obterUsuario() {
  const bruto = localStorage.getItem(CHAVE_USUARIO);
  if (!bruto) return null;
  try {
    return JSON.parse(bruto);
  } catch {
    return null;
  }
}

export function salvarSessao(token, usuario) {
  localStorage.setItem(CHAVE_TOKEN, token);
  if (usuario) {
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
  }
}

export function limparSessao() {
  localStorage.removeItem(CHAVE_TOKEN);
  localStorage.removeItem(CHAVE_USUARIO);
}

export function aoNaoAutorizado(callback) {
  window.addEventListener(EVENTO_NAO_AUTORIZADO, callback);
  return () => window.removeEventListener(EVENTO_NAO_AUTORIZADO, callback);
}

// Todas as chamadas à API passam por aqui. As telas nunca usam fetch diretamente.
async function requisicao(caminho, opcoes = {}) {
  const token = obterToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...opcoes.headers,
  };

  let resposta;
  try {
    resposta = await fetch(`/api${caminho}`, {
      ...opcoes,
      headers,
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Verifique se o frontend está rodando.");
  }

  if (resposta.status === 204) return null; // excluído: resposta sem corpo

  const dados = await resposta.json().catch(() => null);

  if (resposta.status === 401 && caminho !== "/auth/login") {
    limparSessao();
    window.dispatchEvent(new CustomEvent(EVENTO_NAO_AUTORIZADO));
  }

  if (!resposta.ok) {
    // A API sempre responde erros no formato { "erro": "mensagem" }
    throw new Error(
      dados?.erro ?? `A API não respondeu (erro ${resposta.status}). Ela está rodando?`,
    );
  }
  return dados;
}

// Autenticação
export async function login(credenciais) {
  const dados = await requisicao("/auth/login", {
    method: "POST",
    body: JSON.stringify(credenciais),
  });
  if (dados?.token) {
    salvarSessao(dados.token, dados.usuario);
  }
  return dados;
}

export function logout() {
  limparSessao();
}

// Doadores
export const listarDoadores = () => requisicao("/doadores");
export const criarDoador = (doador) =>
  requisicao("/doadores", { method: "POST", body: JSON.stringify(doador) });
export const atualizarDoador = (id, doador) =>
  requisicao(`/doadores/${id}`, { method: "PUT", body: JSON.stringify(doador) });
export const excluirDoador = (id) => requisicao(`/doadores/${id}`, { method: "DELETE" });

// Itens e doações
export const listarItens = () => requisicao("/itens");
export const listarDoacoes = () => requisicao("/doacoes");
export const registrarDoacao = (doacao) =>
  requisicao("/doacoes", { method: "POST", body: JSON.stringify(doacao) });

// Saúde da API e do banco
export const verificarSaude = () => requisicao("/health");