import * as storage from "./storage.js";

/**
 * Monta o menu de navegação de acordo com o perfil da sessão (visitante, cliente ou admin).
 * Espera encontrar um <ul id="menu-navegacao"> na página.
 */
export function renderizarMenu() {
    const sessao = storage.obter("sessao");
    const listaMenu = document.getElementById("menu-navegacao");

    if (!sessao) {
        listaMenu.innerHTML = `
            <li><a href="projeto-luciano-persianas/pages/cadastro.html">Cadastrar</a></li>
            <li><a href="projeto-luciano-persianas/pages/login.html">Entrar</a></li>
            <li><a href="projeto-luciano-persianas/pages/loja.html">Loja</a></li>
        `;
        return;
    }

    if (sessao.perfil === "cliente") {
        if(window.location.pathname.includes("index.html")) {
            listaMenu.innerHTML = `
                <li><a href="projeto-luciano-persianas/pages/loja.html">Loja</a></li>
                <li><a href="projeto-luciano-persianas/pages/perfil.html">Perfil</a></li>
                <li><a href="projeto-luciano-persianas/pages/login.html" id="botao-sair">Sair</a></li>
            `;
        }else {
            listaMenu.innerHTML = `
                <li><a href="../../index.html">Detalhes da Loja</a></li>
                <li><a href="loja.html">Loja</a></li>
                <li><a href="perfil.html">Perfil</a></li>
                <li><a href="login.html" id="botao-sair">Sair</a></li>
            `;
        }
    } else if (sessao.perfil === "admin") {
        if(window.location.pathname.includes("index.html")) {
            listaMenu.innerHTML = `
                <li><a href="projeto-luciano-persianas/pages/relatorio.html">Relatórios</a></li>
                <li><a href="projeto-luciano-persianas/pages/loja.html">Loja</a></li>
                <li><a href="projeto-luciano-persianas/pages/login.html" id="botao-sair">Sair</a></li>
            `;
        }else {
            listaMenu.innerHTML = `
                <li><a href="../../index.html">Inicio</a></li>
                <li><a href="relatorio.html">Relatórios</a></li>
                <li><a href="loja.html">Loja</a></li>
                <li><a href="login.html" id="botao-sair">Sair</a></li>
            `;
        }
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
