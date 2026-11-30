import * as storage from "./storage.js";
import { renderizarMenu, configurarTema } from "./ui.js";
import { mesclarCarrinhoVisitante } from "./carrinho.js";
import * as utils from "./utils.js";

const TEMPO_SESSAO = 30 * 60 * 1000;
const sessao = storage.obter("sessao");
const caminho = window.location.pathname;
let temporizadorSessao;

configurarTema();

function encaminharParaLogin(aviso) {
    const pagina = caminho.split("/").pop() || "index.html";
    const queryAtual = window.location.search;
    const retorno = encodeURIComponent(`${pagina}${queryAtual}`);
    window.location.replace(`login.html?aviso=${aviso}&retorno=${retorno}`);
}

if (caminho.endsWith("/perfil.html") && (!sessao || sessao.perfil !== "cliente")) {
    encaminharParaLogin("acesso");
} else if (caminho.endsWith("/relatorio.html") && (!sessao || sessao.perfil !== "admin")) {
    encaminharParaLogin("acesso");
} else if (sessao && (!sessao.expiraEm || sessao.expiraEm <= Date.now())) {
    storage.remover("sessao");
    const estaDentroDePages = caminho.includes("/pages/");
    if (estaDentroDePages) encaminharParaLogin("sessao");
    else window.location.replace("projeto-luciano-persianas/pages/login.html?aviso=sessao");
} else {
    renderizarMenu();
    if (sessao) {
        renovarSessao();
        mostrarSaudacao();
        if (sessao.perfil === "cliente") mesclarCarrinhoVisitante(sessao.id);
        mostrarPedidosDoCliente();
    }
}

function agendarExpiracao(expiraEm) {
    clearTimeout(temporizadorSessao);
    temporizadorSessao = setTimeout(() => {
        storage.remover("sessao");
        const estaDentroDePages = caminho.includes("/pages/");
        if (estaDentroDePages) encaminharParaLogin("sessao");
        else window.location.replace("projeto-luciano-persianas/pages/login.html?aviso=sessao");
    }, Math.max(0, expiraEm - Date.now()));
}

function renovarSessao() {
    const sessaoAtual = storage.obter("sessao");
    if (!sessaoAtual) return;
    sessaoAtual.expiraEm = Date.now() + TEMPO_SESSAO;
    storage.salvar("sessao", sessaoAtual);
    agendarExpiracao(sessaoAtual.expiraEm);
}

document.addEventListener("click", registrarInteracao);
document.addEventListener("keydown", registrarInteracao);
document.addEventListener("input", registrarInteracao);
function registrarInteracao(evento) {
    if (evento?.target?.closest?.("#botao-sair")) return;
    renovarSessao();
}

const botaoSair = document.getElementById("botao-sair");
if (botaoSair) botaoSair.addEventListener("click", () => storage.remover("sessao"));

function mostrarSaudacao() {
    const saudacao = document.getElementById("saudacao-usuario");
    if (!saudacao || !sessao) return;
    if (caminho.includes("perfil.html")) saudacao.textContent = `Perfil de ${sessao.nome}`;
    else if (caminho.includes("loja.html")) saudacao.textContent = `Olá, ${sessao.nome}`;
    else if (caminho.includes("relatorio.html")) saudacao.textContent = `Administrador ${sessao.nome}`;
    else saudacao.textContent = `Bem-vindo à Loja, ${sessao.nome}`;
}


function mostrarPedidosDoCliente() {
    const corpoTabela = document.getElementById("pedidos-cliente");
    if (!corpoTabela || !sessao) return;

    const compras = storage.obter("compras") || [];
    const comprasDoCliente = compras.filter(compra => compra.cliente.id === sessao.id);
    corpoTabela.replaceChildren();

    if (comprasDoCliente.length === 0) {
        const linhaVazia = document.createElement("tr");
        const celulaVazia = document.createElement("td");
        celulaVazia.colSpan = 6;
        celulaVazia.textContent = "Você ainda não fez pedidos.";
        linhaVazia.append(celulaVazia);
        corpoTabela.append(linhaVazia);
        return;
    }

    for (const compra of comprasDoCliente) {
        const linha = document.createElement("tr");
        const itens = compra.itens.map(item => item.nome).join(", ");
        const detalhes = document.createElement("details");
        const resumo = document.createElement("summary");
        const listaItens = document.createElement("ul");
        resumo.textContent = "Ver itens";

        for (const item of compra.itens) {
            const linhaItem = document.createElement("li");
            linhaItem.textContent = `${item.nome} — quantidade: ${item.quantidade}`;
            listaItens.append(linhaItem);
        }
        detalhes.append(resumo, listaItens);

        const valores = [
            { valor: compra.id, rotulo: "Pedido" },
            { valor: itens, rotulo: "Produto" },
            { valor: detalhes, rotulo: "Detalhes" },
            { valor: String(compra.itens.reduce((total, item) => total + item.quantidade, 0)), rotulo: "Unidades" },
            { valor: utils.formatarMoeda(compra.total), rotulo: "Valor total" },
            { valor: compra.status, rotulo: "Status" }
        ];
        for (const item of valores) {
            const celula = document.createElement("td");
            celula.dataset.label = item.rotulo;
            if (typeof item.valor === "string") celula.textContent = item.valor;
            else celula.append(item.valor);
            linha.append(celula);
        }
        corpoTabela.append(linha);
    }
}

