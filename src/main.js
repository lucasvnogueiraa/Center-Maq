import "./style.css";

const app = document.querySelector("#app");

let abaAtiva = "doadores";
let doadorEmEdicao = null;
let itensCache = [];
let filtroItem = "";
let categoriaFiltro = "todas";

function escaparHtml(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatarData(dataIso) {
  if (!dataIso) return "—";
  const texto = String(dataIso);
  const data = new Date(texto.length === 10 ? `${texto}T12:00:00` : texto);
  return Number.isNaN(data.getTime()) ? texto : data.toLocaleDateString("pt-BR");
}

function dataHojeIso() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function renderizarLayoutBase(conteudoHtml) {
  app.innerHTML = `
    <main style="max-width: 960px; margin: 0 auto; padding: 2rem 1rem; text-align: left;">
      <header style="margin-bottom: 1.5rem; border-bottom: 1px solid #333; padding-bottom: 1rem;">
        <h1 style="margin: 0 0 0.75rem 0; font-size: 1.8rem;">CenterMaq — Gestão de Doações</h1>
        <nav style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
          <button type="button" data-aba="resumo" ${abaAtiva === "resumo" ? 'style="border-color: #646cff;"' : ""}>Resumo</button>
          <button type="button" data-aba="doadores" ${abaAtiva === "doadores" ? 'style="border-color: #646cff;"' : ""}>Doadores</button>
          <button type="button" data-aba="itens" ${abaAtiva === "itens" ? 'style="border-color: #646cff;"' : ""}>Itens</button>
          <button type="button" data-aba="doacoes" ${abaAtiva === "doacoes" ? 'style="border-color: #646cff;"' : ""}>Doações</button>
        </nav>
      </header>
      <section id="conteudo">${conteudoHtml}</section>
    </main>
  `;

  document.querySelectorAll("nav button[data-aba]").forEach((btn) => {
    btn.addEventListener("click", () => {
      abaAtiva = btn.dataset.aba;
      doadorEmEdicao = null;
      renderizar();
    });
  });
}

async function buscarJson(url, opcoes) {
  const res = await fetch(url, opcoes);
  const texto = await res.text();
  let dados = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = { erro: texto };
    }
  }
  return { ok: res.ok, status: res.status, dados };
}

async function carregarResumo() {
  const [saudeRes, doadoresRes, itensRes, doacoesRes] = await Promise.all([
    buscarJson("/api/health"),
    buscarJson("/api/doadores"),
    buscarJson("/api/itens"),
    buscarJson("/api/doacoes"),
  ]);

  const saude = saudeRes.dados || {};
  const doadores = Array.isArray(doadoresRes.dados) ? doadoresRes.dados : [];
  const itens = Array.isArray(itensRes.dados) ? itensRes.dados : [];
  const doacoes = Array.isArray(doacoesRes.dados) ? doacoesRes.dados : [];

  renderizarLayoutBase(`
    <h2>Resumo do Sistema</h2>
    <p>API: <strong>${escaparHtml(saude.status || "ok")}</strong> | Base de dados: <strong>${escaparHtml(saude.banco || "ok")}</strong></p>
    <ul>
      <li>Doadores registados: <strong>${doadores.length}</strong></li>
      <li>Itens no catálogo: <strong>${itens.length}</strong></li>
      <li>Doações registadas: <strong>${doacoes.length}</strong></li>
    </ul>
  `);
}

async function carregarDoadores() {
  const { ok, dados } = await buscarJson("/api/doadores");
  const doadores = ok && Array.isArray(dados) ? dados : [];

  const linhasTabela =
    doadores.length === 0
      ? `<tr><td colspan="6" style="padding: 0.5rem;">Nenhum doador cadastrado.</td></tr>`
      : doadores
          .map(
            (d) => `
        <tr style="border-bottom: 1px solid #2b2b2b;">
          <td style="padding: 0.5rem;">${escaparHtml(d.id_doador)}</td>
          <td style="padding: 0.5rem;">${escaparHtml(d.nome)}</td>
          <td style="padding: 0.5rem;">${escaparHtml(d.email || "—")}</td>
          <td style="padding: 0.5rem;">${escaparHtml(d.telefone || "—")}</td>
          <td style="padding: 0.5rem;">${escaparHtml(formatarData(d.data_cadastro))}</td>
          <td style="padding: 0.5rem; display: flex; gap: 0.4rem;">
            <button type="button" class="btn-editar" data-id="${escaparHtml(d.id_doador)}">Editar</button>
            <button type="button" class="btn-excluir" data-id="${escaparHtml(d.id_doador)}">Excluir</button>
          </td>
        </tr>
      `,
          )
          .join("");

  renderizarLayoutBase(`
    <h2>${doadorEmEdicao ? `Editar Doador #${escaparHtml(doadorEmEdicao.id_doador)}` : "Novo Doador"}</h2>
    <form id="form-doador" style="display: grid; gap: 0.75rem; max-width: 480px; margin-bottom: 2rem;">
      <input
        type="text"
        name="nome"
        placeholder="Nome completo *"
        required
        value="${escaparHtml(doadorEmEdicao?.nome || "")}"
        style="padding: 0.5rem;"
      />
      <input
        type="email"
        name="email"
        placeholder="E-mail (opcional)"
        value="${escaparHtml(doadorEmEdicao?.email || "")}"
        style="padding: 0.5rem;"
      />
      <input
        type="text"
        name="telefone"
        placeholder="Telefone (opcional)"
        value="${escaparHtml(doadorEmEdicao?.telefone || "")}"
        style="padding: 0.5rem;"
      />
      <div style="display: flex; gap: 0.5rem;">
        <button type="submit">${doadorEmEdicao ? "Salvar Alterações" : "Cadastrar Doador"}</button>
        ${doadorEmEdicao ? '<button type="button" id="cancelar-edicao">Cancelar</button>' : ""}
      </div>
      <p id="feedback-doador" style="margin: 0; font-size: 0.9rem;"></p>
    </form>

    <h2>Doadores Cadastrados (${doadores.length})</h2>
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid #444;">
            <th style="padding: 0.5rem;">ID</th>
            <th style="padding: 0.5rem;">Nome</th>
            <th style="padding: 0.5rem;">E-mail</th>
            <th style="padding: 0.5rem;">Telefone</th>
            <th style="padding: 0.5rem;">Cadastro</th>
            <th style="padding: 0.5rem;">Ações</th>
          </tr>
        </thead>
        <tbody>
          ${linhasTabela}
        </tbody>
      </table>
    </div>
  `);

  const form = document.querySelector("#form-doador");
  const feedback = document.querySelector("#feedback-doador");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const dadosForm = Object.fromEntries(new FormData(form));
    const url = doadorEmEdicao ? `/api/doadores/${doadorEmEdicao.id_doador}` : "/api/doadores";
    const method = doadorEmEdicao ? "PUT" : "POST";

    const { ok: salvou, dados: corpo } = await buscarJson(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(dadosForm),
    });

    if (!salvou) {
      if (feedback) {
        feedback.style.color = "#ff6b6b";
        feedback.textContent = corpo?.erro || "Erro ao salvar doador.";
      }
      return;
    }

    doadorEmEdicao = null;
    await carregarDoadores();
  });

  document.querySelector("#cancelar-edicao")?.addEventListener("click", () => {
    doadorEmEdicao = null;
    carregarDoadores();
  });

  document.querySelectorAll("button.btn-editar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      doadorEmEdicao = doadores.find((item) => Number(item.id_doador) === id) || null;
      carregarDoadores();
    });
  });

  document.querySelectorAll("button.btn-excluir").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (!confirm(`Deseja realmente excluir o doador #${id}?`)) return;

      const { ok: excluiu, dados: corpo } = await buscarJson(`/api/doadores/${id}`, {
        method: "DELETE",
      });

      if (!excluiu) {
        alert(corpo?.erro || "Não foi possível excluir o doador.");
        return;
      }
      await carregarDoadores();
    });
  });
}

function atualizarListaItens() {
  const corpoTabela = document.querySelector("#tabela-itens-corpo");
  const contador = document.querySelector("#contador-itens");
  if (!corpoTabela) return;

  const termo = filtroItem.trim().toLowerCase();
  const filtrados = itensCache.filter((item) => {
    const bateCategoria = categoriaFiltro === "todas" || item.categoria === categoriaFiltro;
    const bateTexto =
      !termo ||
      String(item.id_item ?? "")
        .toLowerCase()
        .includes(termo) ||
      String(item.nome ?? "")
        .toLowerCase()
        .includes(termo) ||
      String(item.categoria ?? "")
        .toLowerCase()
        .includes(termo) ||
      String(item.unidade ?? "")
        .toLowerCase()
        .includes(termo);
    return bateCategoria && bateTexto;
  });

  if (contador) {
    contador.textContent = `Catálogo de Itens (${filtrados.length} de ${itensCache.length})`;
  }

  corpoTabela.innerHTML =
    filtrados.length === 0
      ? `<tr><td colspan="4" style="padding: 0.5rem;">Nenhum item encontrado.</td></tr>`
      : filtrados
          .map(
            (item) => `
        <tr style="border-bottom: 1px solid #2b2b2b;">
          <td style="padding: 0.5rem;">${escaparHtml(item.id_item)}</td>
          <td style="padding: 0.5rem;">${escaparHtml(item.nome)}</td>
          <td style="padding: 0.5rem;">${escaparHtml(item.categoria || "—")}</td>
          <td style="padding: 0.5rem;">${escaparHtml(item.unidade || "—")}</td>
        </tr>
      `,
          )
          .join("");
}

async function carregarItens() {
  const { ok, dados } = await buscarJson("/api/itens");
  itensCache = ok && Array.isArray(dados) ? dados : [];

  const categorias = [...new Set(itensCache.map((i) => i.categoria).filter(Boolean))];
  if (categoriaFiltro !== "todas" && !categorias.includes(categoriaFiltro)) {
    categoriaFiltro = "todas";
  }

  const opcoesCategoria = [
    `<option value="todas" ${categoriaFiltro === "todas" ? "selected" : ""}>Todas as categorias</option>`,
    ...categorias.map(
      (cat) =>
        `<option value="${escaparHtml(cat)}" ${categoriaFiltro === cat ? "selected" : ""}>${escaparHtml(cat)}</option>`,
    ),
  ].join("");

  renderizarLayoutBase(`
    <h2 id="contador-itens">Catálogo de Itens (${itensCache.length} de ${itensCache.length})</h2>

    <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 1.25rem;">
      <input
        id="filtro-item-texto"
        type="search"
        placeholder="Buscar por nome, categoria ou unidade..."
        value="${escaparHtml(filtroItem)}"
        style="padding: 0.5rem; min-width: 240px;"
      />
      <select id="filtro-item-categoria" style="padding: 0.5rem;">
        ${opcoesCategoria}
      </select>
      <button type="button" id="limpar-filtros-item">Limpar filtros</button>
    </div>

    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid #444;">
            <th style="padding: 0.5rem;">ID</th>
            <th style="padding: 0.5rem;">Nome</th>
            <th style="padding: 0.5rem;">Categoria</th>
            <th style="padding: 0.5rem;">Unidade</th>
          </tr>
        </thead>
        <tbody id="tabela-itens-corpo"></tbody>
      </table>
    </div>
  `);

  atualizarListaItens();

  document.querySelector("#filtro-item-texto")?.addEventListener("input", (e) => {
    filtroItem = e.target.value;
    atualizarListaItens();
  });

  document.querySelector("#filtro-item-categoria")?.addEventListener("change", (e) => {
    categoriaFiltro = e.target.value;
    atualizarListaItens();
  });

  document.querySelector("#limpar-filtros-item")?.addEventListener("click", () => {
    filtroItem = "";
    categoriaFiltro = "todas";
    const inputBusca = document.querySelector("#filtro-item-texto");
    const selectCat = document.querySelector("#filtro-item-categoria");
    if (inputBusca) inputBusca.value = "";
    if (selectCat) selectCat.value = "todas";
    atualizarListaItens();
  });
}

function linhaSeletorItem(listaItens, index) {
  const opcoes = listaItens
    .map(
      (item) =>
        `<option value="${escaparHtml(item.id_item)}">${escaparHtml(item.nome)} (${escaparHtml(item.unidade || "un")})</option>`,
    )
    .join("");

  return `
    <div class="linha-item-doacao" data-index="${index}" style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
      <select name="id_item" required style="padding: 0.5rem; min-width: 220px;">
        <option value="">Selecione um item...</option>
        ${opcoes}
      </select>
      <input
        type="number"
        name="quantidade"
        min="0.01"
        step="any"
        placeholder="Quantidade *"
        required
        style="padding: 0.5rem; width: 130px;"
      />
      ${index > 0 ? '<button type="button" class="btn-remover-linha">Remover</button>' : ""}
    </div>
  `;
}

async function carregarDoacoes() {
  const [doacoesRes, doadoresRes, itensRes] = await Promise.all([
    buscarJson("/api/doacoes"),
    buscarJson("/api/doadores"),
    buscarJson("/api/itens"),
  ]);

  const doacoes = doacoesRes.ok && Array.isArray(doacoesRes.dados) ? doacoesRes.dados : [];
  const doadores = doadoresRes.ok && Array.isArray(doadoresRes.dados) ? doadoresRes.dados : [];
  const itens = itensRes.ok && Array.isArray(itensRes.dados) ? itensRes.dados : [];

  const opcoesDoador = doadores
    .map(
      (d) =>
        `<option value="${escaparHtml(d.id_doador)}">${escaparHtml(d.nome)} (#${escaparHtml(d.id_doador)})</option>`,
    )
    .join("");

  const linhasDoacoes =
    doacoes.length === 0
      ? `<tr><td colspan="5" style="padding: 0.5rem;">Nenhuma doação registrada.</td></tr>`
      : doacoes
          .map((d) => {
            const listaItensHtml = Array.isArray(d.itens)
              ? d.itens
                  .map(
                    (it) =>
                      `<li>${escaparHtml(it.nome)} — <strong>${escaparHtml(it.quantidade)}</strong> ${escaparHtml(it.unidade || "")}</li>`,
                  )
                  .join("")
              : "";

            return `
          <tr style="border-bottom: 1px solid #2b2b2b; vertical-align: top;">
            <td style="padding: 0.5rem;">${escaparHtml(d.id_doacao)}</td>
            <td style="padding: 0.5rem;">${escaparHtml(formatarData(d.data_doacao))}</td>
            <td style="padding: 0.5rem;">${escaparHtml(d.doador?.nome || "—")}</td>
            <td style="padding: 0.5rem;"><ul style="margin: 0; padding-left: 1.1rem;">${listaItensHtml}</ul></td>
            <td style="padding: 0.5rem;">${escaparHtml(d.observacao || "—")}</td>
          </tr>
        `;
          })
          .join("");

  renderizarLayoutBase(`
    <h2>Nova Doação</h2>
    <form id="form-doacao" style="display: grid; gap: 0.75rem; max-width: 640px; margin-bottom: 2rem;">
      <label style="display: grid; gap: 0.25rem;">
        <span>Doador *</span>
        <select name="id_doador" required style="padding: 0.5rem;">
          <option value="">Selecione um doador...</option>
          ${opcoesDoador}
        </select>
      </label>

      <label style="display: grid; gap: 0.25rem;">
        <span>Data da doação *</span>
        <input type="date" name="data_doacao" value="${dataHojeIso()}" required style="padding: 0.5rem;" />
      </label>

      <div style="display: grid; gap: 0.5rem;">
        <span>Itens da doação *</span>
        <div id="container-itens-doacao" style="display: grid; gap: 0.5rem;">
          ${linhaSeletorItem(itens, 0)}
        </div>
        <div>
          <button type="button" id="adicionar-item-doacao">+ Adicionar outro item</button>
        </div>
      </div>

      <label style="display: grid; gap: 0.25rem;">
        <span>Observação (opcional)</span>
        <input type="text" name="observacao" placeholder="Ex.: entrega no período da manhã" style="padding: 0.5rem;" />
      </label>

      <div>
        <button type="submit">Registrar Doação</button>
      </div>
      <p id="feedback-doacao" style="margin: 0; font-size: 0.9rem;"></p>
    </form>

    <h2>Doações Registradas (${doacoes.length})</h2>
    <div style="overflow-x: auto;">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="border-bottom: 1px solid #444;">
            <th style="padding: 0.5rem;">ID</th>
            <th style="padding: 0.5rem;">Data</th>
            <th style="padding: 0.5rem;">Doador</th>
            <th style="padding: 0.5rem;">Itens</th>
            <th style="padding: 0.5rem;">Observação</th>
          </tr>
        </thead>
        <tbody>
          ${linhasDoacoes}
        </tbody>
      </table>
    </div>
  `);

  const containerItens = document.querySelector("#container-itens-doacao");
  let proximoIndice = 1;

  function vincularBotoesRemover() {
    containerItens?.querySelectorAll(".btn-remover-linha").forEach((btn) => {
      btn.onclick = () => btn.parentElement?.remove();
    });
  }

  document.querySelector("#adicionar-item-doacao")?.addEventListener("click", () => {
    if (!containerItens) return;
    containerItens.insertAdjacentHTML("beforeend", linhaSeletorItem(itens, proximoIndice++));
    vincularBotoesRemover();
  });

  vincularBotoesRemover();

  const form = document.querySelector("#form-doacao");
  const feedback = document.querySelector("#feedback-doacao");

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const idDoador = Number(form.querySelector('select[name="id_doador"]')?.value);
    const dataDoacao = form.querySelector('input[name="data_doacao"]')?.value;
    const observacao = form.querySelector('input[name="observacao"]')?.value?.trim() || "";

    const linhas = [...(containerItens?.querySelectorAll(".linha-item-doacao") || [])];
    const itensPayload = linhas
      .map((linha) => ({
        id_item: Number(linha.querySelector('select[name="id_item"]')?.value),
        quantidade: Number(linha.querySelector('input[name="quantidade"]')?.value),
      }))
      .filter((item) => item.id_item > 0 && item.quantidade > 0);

    if (!idDoador || !dataDoacao || itensPayload.length === 0) {
      if (feedback) {
        feedback.style.color = "#ff6b6b";
        feedback.textContent = "Preencha doador, data e pelo menos um item com quantidade válida.";
      }
      return;
    }

    const { ok: salvou, dados: corpo } = await buscarJson("/api/doacoes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_doador: idDoador,
        data_doacao: dataDoacao,
        observacao,
        itens: itensPayload,
      }),
    });

    if (!salvou) {
      if (feedback) {
        feedback.style.color = "#ff6b6b";
        feedback.textContent = corpo?.erro || "Erro ao registrar doação.";
      }
      return;
    }

    await carregarDoacoes();
  });
}

async function renderizar() {
  try {
    if (abaAtiva === "resumo") {
      await carregarResumo();
    } else if (abaAtiva === "doadores") {
      await carregarDoadores();
    } else if (abaAtiva === "itens") {
      await carregarItens();
    } else if (abaAtiva === "doacoes") {
      await carregarDoacoes();
    }
  } catch (erro) {
    console.error(erro);
    app.innerHTML = `
      <main>
        <h1>CenterMaq</h1>
        <p>Não foi possível comunicar com a API. Confirma se o servidor está ativo na porta 3000.</p>
      </main>
    `;
  }
}

renderizar();
