import * as storage from "./storage.js";

/** Monta o menu conforme o perfil da sessão. */
export function renderizarMenu() {
    const listaMenu = document.getElementById("menu-navegacao");
    if (!listaMenu) return;
    const sessao = storage.obter("sessao");
    const estaDentroDePages = window.location.pathname.includes("/pages/");
    const caminhoPaginas = estaDentroDePages ? "" : "projeto-luciano-persianas/pages/";
    const caminhoInicio = estaDentroDePages ? "../../index.html" : "index.html";
    listaMenu.replaceChildren();

    function adicionarLink(texto, href, id) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.textContent = texto;
        link.href = href;
        if (id) link.id = id;
        item.append(link);
        listaMenu.append(item);
    }

    if (!sessao) {
        if (estaDentroDePages) adicionarLink("Início", caminhoInicio);
        adicionarLink("Cadastrar", `${caminhoPaginas}cadastro.html`);
        adicionarLink("Entrar", `${caminhoPaginas}login.html`);
        adicionarLink("Loja", `${caminhoPaginas}loja.html`);
    } else if (sessao.perfil === "admin") {
        adicionarLink("Relatórios", `${caminhoPaginas}relatorio.html`);
        adicionarLink("Sair", `${caminhoPaginas}login.html`, "botao-sair");
    } else {
        if (estaDentroDePages) adicionarLink("Início", caminhoInicio);
        adicionarLink("Loja", `${caminhoPaginas}loja.html`);
        adicionarLink("Meu perfil", `${caminhoPaginas}perfil.html`);
        adicionarLink("Sair", `${caminhoPaginas}login.html`, "botao-sair");
    }
}

let temporizadorAviso;
export function mostrarAviso(texto) {
    const aviso = document.getElementById("aviso-loja");
    if (!aviso) return;
    aviso.textContent = texto;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => { aviso.textContent = ""; }, 3000);
}

/** Aplica o tema claro padrão ou o tema salvo pelo usuário. */
export function configurarTema() {
    const temaSalvo = storage.obter("tema");
    const temaEscuro = temaSalvo === "dark";
    const botaoTema = document.getElementById("tema");

    atualizarTemaNaTela(temaEscuro, botaoTema);
    if (!botaoTema) return;

    botaoTema.addEventListener("click", () => {
        const ativarTemaEscuro = document.documentElement.dataset.theme !== "dark";
        storage.salvar("tema", ativarTemaEscuro ? "dark" : "claro");
        atualizarTemaNaTela(ativarTemaEscuro, botaoTema);
    });
}

function atualizarTemaNaTela(temaEscuro, botaoTema) {
    document.documentElement.dataset.theme = temaEscuro ? "dark" : "";
    if (!botaoTema) return;

    botaoTema.textContent = temaEscuro ? "✹" : "☾";
    botaoTema.setAttribute("aria-label", temaEscuro ? "Ativar tema claro" : "Ativar tema escuro");
    botaoTema.title = temaEscuro ? "Ativar tema claro" : "Ativar tema escuro";
}
