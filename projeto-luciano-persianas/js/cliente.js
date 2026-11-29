import * as storage from "./storage.js";
import { renderizarMenu, configurarTema } from "./ui.js";

const sessao = storage.obter("sessao");

configurarTema();
renderizarMenu();

if (sessao) {
    mostrarSaudacao();
}

// O link "Sair" existe em todas as páginas quando há alguém logado.
// Ao clicar, apagamos a sessão; o próprio link leva o usuário para o login.
const botaoSair = document.getElementById("botao-sair");

if (botaoSair !== null) {
    botaoSair.addEventListener("click", () => {
        storage.remover("sessao");
    });
}

function mostrarSaudacao() {
    const saudacao = document.getElementById("saudacao-usuario");

    if (saudacao === null) {
        return; 
    }

    const caminho = window.location.pathname;

    if (caminho.includes("perfil.html")) {
        saudacao.textContent = `Perfil de ${sessao.nome}`;
    } else if (caminho.includes("loja.html")) {
        saudacao.textContent = `Olá, ${sessao.nome}`;
    } else if (caminho.includes("relatorio.html")) {
        saudacao.textContent = `Administrador ${sessao.nome}`;
    } else {
        // página inicial (tanto /index.html quanto apenas /)
        saudacao.textContent = `Bem-vindo à Loja, ${sessao.nome}`;
    }
}
