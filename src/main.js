import "./style.css";
import {
  aoNaoAutorizado,
  login,
  logout,
  obterToken,
  obterUsuario,
  verificarSaude,
} from "./api.js";
import { telaDoacoes, telaNovaDoacao } from "./pages/doacoes.js";
import { telaDoadores } from "./pages/doadores.js";

const app = document.querySelector("#app");

// Cada endereço depois do # mostra uma tela
const rotas = {
  "#/doadores": telaDoadores,
  "#/doacoes/nova": telaNovaDoacao,
  "#/doacoes": telaDoacoes,
};

function atualizarCabecalho() {
  const nav = document.querySelector("nav");
  if (!nav) return;

  const autenticado = Boolean(obterToken());
  const usuario = obterUsuario();

  nav.style.display = autenticado ? "" : "none";

  let barraUsuario = document.querySelector("#barra-usuario");
  if (!barraUsuario) {
    barraUsuario = document.createElement("div");
    barraUsuario.id = "barra-usuario";
    barraUsuario.style.display = "flex";
    barraUsuario.style.alignItems = "center";
    barraUsuario.style.gap = "10px";
    nav.parentElement?.appendChild(barraUsuario);
  }

  if (!autenticado) {
    barraUsuario.innerHTML = "";
    return;
  }

  barraUsuario.innerHTML = `
    <span>${usuario?.nome || usuario?.email || "Usuário"}</span>
    <button type="button" id="btn-sair">Sair</button>
  `;

  barraUsuario.querySelector("#btn-sair")?.addEventListener("click", () => {
    logout();
    navegar();
  });
}

function telaLogin(destino) {
  app.innerHTML = `
    <section class="card" style="max-width: 400px; margin: 32px auto;">
      <h2>Entrar</h2>
      <form id="form-login">
        <div style="margin-bottom: 12px;">
          <label for="login-email">E-mail</label><br />
          <input id="login-email" name="email" type="email" required autocomplete="username" style="width: 100%;" />
        </div>
        <div style="margin-bottom: 12px;">
          <label for="login-senha">Senha</label><br />
          <input id="login-senha" name="senha" type="password" required autocomplete="current-password" style="width: 100%;" />
        </div>
        <p id="login-erro" style="color: #b91c1c; min-height: 20px;"></p>
        <button type="submit" id="btn-entrar">Entrar</button>
      </form>
    </section>
  `;

  const form = app.querySelector("#form-login");
  const erroEl = app.querySelector("#login-erro");
  const btnEntrar = app.querySelector("#btn-entrar");

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    erroEl.textContent = "";
    btnEntrar.disabled = true;

    const email = form.email.value.trim();
    const senha = form.senha.value;

    try {
      await login({ email, senha });
      if (destino && rotas[destino]) {
        location.hash = destino;
      }
      navegar();
    } catch (erro) {
      erroEl.textContent = erro.message || "Falha ao entrar";
      btnEntrar.disabled = false;
    }
  });
}

function navegar() {
  const rota = rotas[location.hash] ? location.hash : "#/doadores";
  atualizarCabecalho();

  if (!obterToken()) {
    telaLogin(rota);
    return;
  }

  for (const link of document.querySelectorAll("nav a")) {
    if (link.getAttribute("href") === rota) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  rotas[rota](app);
}

aoNaoAutorizado(() => {
  navegar();
});

window.addEventListener("hashchange", navegar);
navegar();

// Indicador no rodapé, herdado da Aula 1
const statusApi = document.querySelector("#status-api");
verificarSaude()
  .then((saude) => (statusApi.textContent = `${saude.status}, banco: ${saude.banco}`))
  .catch(() => (statusApi.textContent = "fora do ar"));