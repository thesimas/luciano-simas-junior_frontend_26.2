import * as storage from "./storage.js";
import { renderizarMenu } from "./ui.js";

const sessao = storage.obter("sessao");

renderizarMenu();

if (sessao) {
    saudacaoUsuario();

    if (window.location.pathname.includes("loja.html")) {
        const botaoSair = document.getElementById("botao-sair");
    
        botaoSair.addEventListener("click", () => {
            storage.remover("sessao");
            window.location.href = "../../index.html";
        });
    }
}

function saudacaoUsuario() {
    const saudacaoUsuario = document.getElementById("saudacao-usuario");

    if(window.location.pathname.includes("perfil.html")) {
        saudacaoUsuario.textContent = `Perfil de ${sessao.nome}`;
    }else if(window.location.pathname.includes("loja.html")) {
        saudacaoUsuario.textContent = `Olá, ${sessao.nome}`;
    }else if(window.location.pathname.includes("relatorio.html")) {
        saudacaoUsuario.textContent = `Administrador ${sessao.nome}`;
    }else if (window.location.pathname.includes("index.html")) {
        saudacaoUsuario.textContent = `Bem-vindo à Loja, ${sessao.nome}`;
    }
}