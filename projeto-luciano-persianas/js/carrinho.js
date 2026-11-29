import { produtos } from "./data/produtos.js";
import * as storage from "./storage.js";
import * as utils from "./utils.js";

/*
 * Como o carrinho funciona
 * ------------------------
 * O carrinho é uma lista salva no localStorage. Cada item guarda só duas informações:
 *      { id: 3, quantidade: 2 }
 * Nome, preço e imagem NÃO ficam no carrinho: buscamos no catálogo (data/produtos.js)
 * quando precisamos mostrar. Assim, se o preço mudar, o carrinho nunca fica desatualizado.
 */


/* =====================  DADOS (sem mexer na tela)  ===================== */

/** Procura um produto do catálogo pelo id. Devolve undefined se não achar. */
function buscarProduto(id) {
    return produtos.find(produto => produto.id === id);
}

/** Procura um item dentro da lista do carrinho. Devolve undefined se não achar. */
function buscarItem(carrinho, id) {
    return carrinho.find(item => item.id === id);
}

/** Lê o carrinho salvo. Se ainda não existe, devolve uma lista vazia. */
export function obterCarrinho() {
    const carrinho = storage.obter("carrinho");

    if (carrinho === null) {
        return [];
    }
    return carrinho;
}

/** Salva o carrinho no localStorage. */
function salvarCarrinho(carrinho) {
    storage.salvar("carrinho", carrinho);
}

/**
 * Adiciona 1 unidade do produto ao carrinho (também serve para o botão "+").
 * @param {number} id - id do produto
 * @returns {boolean} true se adicionou, false se o estoque não permite mais
 */
export function adicionarItem(id) {
    const produto = buscarProduto(id);
    if (produto === undefined) {
        return false;
    }

    const carrinho = obterCarrinho();
    const item = buscarItem(carrinho, id);

    let quantidadeAtual = 0;
    if (item !== undefined) {
        quantidadeAtual = item.quantidade;
    }

    // Não deixa passar do estoque
    if (quantidadeAtual >= produto.estoque) {
        return false;
    }

    if (item === undefined) {
        carrinho.push({ id: id, quantidade: 1 }); // primeira vez deste produto
    } else {
        item.quantidade = item.quantidade + 1;    // já estava no carrinho
    }

    salvarCarrinho(carrinho);
    return true;
}

/** Tira 1 unidade do produto (botão "−"). A quantidade nunca fica menor que 1. */
export function diminuirQuantidade(id) {
    const carrinho = obterCarrinho();
    const item = buscarItem(carrinho, id);

    if (item !== undefined && item.quantidade > 1) {
        item.quantidade = item.quantidade - 1;
        salvarCarrinho(carrinho);
    }
}

/** Remove o produto do carrinho por completo. */
export function removerItem(id) {
    const carrinho = obterCarrinho();
    const carrinhoSemOItem = carrinho.filter(item => item.id !== id); // mantém todos, menos este
    salvarCarrinho(carrinhoSemOItem);
}

/** Soma (preço × quantidade) de todos os itens do carrinho. */
export function calcularTotal() {
    const carrinho = obterCarrinho();
    let total = 0;

    for (const item of carrinho) {
        const produto = buscarProduto(item.id);
        if (produto !== undefined) {
            total = total + produto.preco * item.quantidade;
        }
    }
    return total;
}


/* =====================  TELA (desenha o carrinho)  ===================== */

/** Cria a linha "Seu carrinho está vazio". */
function criarLinhaVazia() {
    const linha = document.createElement("tr");
    const celula = document.createElement("td");

    celula.colSpan = 5; // ocupa as 5 colunas da tabela
    celula.textContent = "Seu carrinho está vazio.";

    linha.appendChild(celula);
    return linha;
}

/**
 * Cria uma linha da tabela copiando o <template> do HTML e preenchendo com os dados.
 * Os botões de cada linha já nascem com seus eventos de clique.
 */
function criarLinhaCarrinho(item, produto) {
    const molde = document.getElementById("template-linha-carrinho");
    const linha = molde.content.firstElementChild.cloneNode(true); // copia o <tr> do template

    // Preenche os dados
    const imagem = linha.querySelector("img");
    imagem.src = new URL(`../assets/images/${produto.imagem}`, import.meta.url).href;
    imagem.alt = produto.nome;

    linha.querySelector(".quantidade-item").textContent = item.quantidade;
    linha.querySelector(".preco-unitario").textContent = `${formatarMoeda(produto.preco)} ${produto.unidade}`;
    linha.querySelector(".subtotal-item").textContent = formatarMoeda(produto.preco * item.quantidade);

    // Botões desabilitados quando não dá mais para diminuir/aumentar
    const botaoDiminuir = linha.querySelector(".btn-diminuir");
    const botaoAumentar = linha.querySelector(".btn-aumentar");
    const botaoRemover = linha.querySelector(".btn-remover");

    botaoDiminuir.disabled = item.quantidade <= 1;
    botaoAumentar.disabled = item.quantidade >= produto.estoque;

    // Eventos: mudam os dados e depois desenham o carrinho de novo
    botaoDiminuir.addEventListener("click", () => {
        diminuirQuantidade(item.id);
        renderizarCarrinho();
    });

    botaoAumentar.addEventListener("click", () => {
        adicionarItem(item.id);
        renderizarCarrinho();
    });

    botaoRemover.addEventListener("click", () => {
        removerItem(item.id);
        renderizarCarrinho();
    });

    return linha;
}

/**
 * Desenha o carrinho inteiro na tabela, com base no que está salvo.
 * Chame esta função sempre que o carrinho mudar.
 */
export function renderizarCarrinho() {
    const corpoCarrinho = document.getElementById("corpo-carrinho");
    const carrinho = obterCarrinho();

    corpoCarrinho.innerHTML = ""; // esvazia a tabela antes de desenhar de novo

    if (carrinho.length === 0) {
        corpoCarrinho.appendChild(criarLinhaVazia());
    }

    for (const item of carrinho) {
        const produto = buscarProduto(item.id);

        if (produto !== undefined) {
            corpoCarrinho.appendChild(criarLinhaCarrinho(item, produto));
        }
    }

    document.getElementById("total-carrinho").textContent = utils.formatarMoeda(calcularTotal());
    document.querySelector(".btn-compra").disabled = carrinho.length === 0;
}

export function aplicarCumpon(codigo, subtotal){
    const data = new Date();
    data.setMonth(data.getMonth() + 6);
    data = utils.formatarData(data);
    const cupons = {
        DESCONTO10: {
            tipo: "percentual",
            valor: 10,
            valorMinimo: 100,
            validoAte: data
        },

        DESCONTO50: {
            tipo: "fixo",
            valor: 50,
            valorMinimo: 200,
            validoAte: data
        },

        FRETEGRATIS: {
            tipo: "frete-gratis",
            valor: 0,
            valorMinimo: 150,
            validoAte: data
        }
    }

    cupons.array.forEach(element => {
        if(element == codigo){
            if(element.validoAte >= new Date.now()){
                if(element.valorMinimo <= subtotal){
                    const sucesso = {
                        valido : true,
                        mensagem : "Cupom válido"
                    }

                    return sucesso;
                }
                const recusado = {
                        valido : false,
                        mensagem : "Cupom Expirado"
                }
                return recusado;
            }
            const recusado = {
                valido : false,
                mensagem : "Cupom inválido"
            }
            return recusado;
        }
    });
};

