import * as storage from "./storage.js";

/**
 * Monta o menu de navegação de acordo com o perfil da sessão (visitante, cliente ou admin).
 * Espera encontrar um <ul id="menu-navegacao"> na página.
 */
export function renderizarMenu() {
    const sessao = storage.obter("sessao");
    const listaMenu = document.getElementById("menu-navegacao");

    if (listaMenu === null) {
        return; // página sem menu
    }

    // Os links mudam conforme a página atual: dentro da pasta /pages/ ou na página inicial
    const estaDentroDePages = window.location.pathname.includes("/pages/");
    let caminhoPaginas = "projeto-luciano-persianas/pages/";
    let caminhoInicio = "index.html";
    if (estaDentroDePages) {
        caminhoPaginas = "";
        caminhoInicio = "../../index.html";
    }

    // O link para a página inicial só aparece quando NÃO estamos nela
    let linkInicioCliente = "";
    let linkInicioAdmin = "";
    if (estaDentroDePages) {
        linkInicioCliente = `<li><a href="${caminhoInicio}">Detalhes da Loja</a></li>`;
        linkInicioAdmin = `<li><a href="${caminhoInicio}">Inicio</a></li>`;
    }

    if (!sessao) {
        listaMenu.innerHTML = `
            ${linkInicioCliente}
            <li><a href="${caminhoPaginas}cadastro.html">Cadastrar</a></li>
            <li><a href="${caminhoPaginas}login.html">Entrar</a></li>
            <li><a href="${caminhoPaginas}loja.html">Loja</a></li>
        `;
    } else if (sessao.perfil === "cliente") {
        listaMenu.innerHTML = `
            ${linkInicioCliente}
            <li><a href="${caminhoPaginas}loja.html">Loja</a></li>
            <li><a href="${caminhoPaginas}perfil.html">Perfil</a></li>
            <li><a href="${caminhoPaginas}login.html" id="botao-sair">Sair</a></li>
        `;
    } else if (sessao.perfil === "admin") {
        listaMenu.innerHTML = `
            ${linkInicioAdmin}
            <li><a href="${caminhoPaginas}relatorio.html">Relatórios</a></li>
            <li><a href="${caminhoPaginas}loja.html">Loja</a></li>
            <li><a href="${caminhoPaginas}login.html" id="botao-sair">Sair</a></li>
        `;
    }
}

let temporizadorAviso; // guarda o "relógio" que apaga o aviso depois de alguns segundos

/**
 * Mostra uma mensagem curta no <p id="aviso-loja"> e a apaga depois de 3 segundos.
 * Se a página não tiver esse elemento, não faz nada.
 */
export function mostrarAviso(texto) {
    const aviso = document.getElementById("aviso-loja");

    if (aviso === null) {
        return;
    }

    aviso.textContent = texto;

    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => {
        aviso.textContent = "";
    }, 3000);
}

/**
 * Aplica o tema salvo e liga o botão #tema (se a página tiver esse botão).
 * Chame esta função uma vez quando a página abrir.
 */
export function configurarTema() {
    const temaSalvo = storage.obter("tema");

    if (temaSalvo === "dark") {
        document.documentElement.dataset.theme = "dark";
    }

    const botaoTema = document.getElementById("tema");

    if (botaoTema === null) {
        return; // esta página não tem o botão de tema
    }

    botaoTema.addEventListener("click", () => {
        if (document.documentElement.dataset.theme === "dark") { // "===" compara; "=" atribuiria
            document.documentElement.dataset.theme = "";
            storage.salvar("tema", "claro");
        } else {
            document.documentElement.dataset.theme = "dark";
            storage.salvar("tema", "dark");
        }
    });
}
