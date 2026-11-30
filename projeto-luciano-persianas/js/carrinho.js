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
    const produtosSalvos = storage.obter("produtos");
    const listaProdutos = Array.isArray(produtosSalvos) ? produtosSalvos : produtos;
    return listaProdutos.find(produto => produto.id === id);
}

/** Procura um item dentro da lista do carrinho. Devolve undefined se não achar. */
function buscarItem(carrinho, id) {
    return carrinho.find(item => item.id === id);
}

/** Devolve todas as listas salvas sem trocar a chave existente do carrinho. */
function obterCarrinhosSalvos() {
    const salvo = storage.obter("carrinho");

    // Compatibilidade com a lista antiga, que ainda não separava clientes.
    if (Array.isArray(salvo)) {
        return { visitante: salvo, porCliente: {} };
    }

    if (salvo === null) {
        return { visitante: [], porCliente: {} };
    }

    if (!salvo.visitante) salvo.visitante = [];
    if (!salvo.porCliente) salvo.porCliente = {};
    return salvo;
}

/** Retorna a lista do visitante ou da conta conectada. */
export function obterCarrinho() {
    const carrinhos = obterCarrinhosSalvos();
    const sessao = storage.obter("sessao");

    if (sessao) {
        return carrinhos.porCliente[sessao.id] || [];
    }

    return carrinhos.visitante;
}

/** Salva a lista na área pertencente ao visitante ou ao cliente atual. */
function salvarCarrinho(carrinho) {
    const todosCarrinhos = obterCarrinhosSalvos();
    const sessao = storage.obter("sessao");

    if (sessao) {
        todosCarrinhos.porCliente[sessao.id] = carrinho;
    } else {
        todosCarrinhos.visitante = carrinho;
    }

    storage.salvar("carrinho", todosCarrinhos);
}

/** Junta os itens do visitante ao carrinho do cliente que acabou de entrar. */
export function mesclarCarrinhoVisitante(idCliente) {
    const todosCarrinhos = obterCarrinhosSalvos();
    const carrinhoDoCliente = todosCarrinhos.porCliente[idCliente] || [];

    for (const itemVisitante of todosCarrinhos.visitante) {
        const itemExistente = buscarItem(carrinhoDoCliente, itemVisitante.id);
        const produto = buscarProduto(itemVisitante.id);
        if (!produto) continue;

        if (itemExistente) {
            itemExistente.quantidade = Math.min(produto.estoque, itemExistente.quantidade + itemVisitante.quantidade);
        } else {
            carrinhoDoCliente.push({
                id: itemVisitante.id,
                quantidade: Math.min(produto.estoque, itemVisitante.quantidade)
            });
        }
    }

    todosCarrinhos.porCliente[idCliente] = carrinhoDoCliente;
    todosCarrinhos.visitante = [];
    storage.salvar("carrinho", todosCarrinhos);
}

/** Esvazia somente o carrinho da conta atual. */
export function limparCarrinho() {
    salvarCarrinho([]);
}

/** Apaga somente a lista da conta removida. */
export function removerCarrinhoCliente(idCliente) {
    const carrinhos = obterCarrinhosSalvos();
    delete carrinhos.porCliente[idCliente];
    storage.salvar("carrinho", carrinhos);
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

export function obterItensComDetalhes() {
    return obterCarrinho().map(item => ({
        item: item,
        produto: buscarProduto(item.id)
    })).filter(linha => linha.produto !== undefined);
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
    linha.querySelector(".preco-unitario").textContent = `${utils.formatarMoeda(produto.preco)} ${produto.unidade}`;
    linha.querySelector(".subtotal-item").textContent = utils.formatarMoeda(produto.preco * item.quantidade);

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

export function aplicarCupom(codigo, subtotal) {
    const cupons = {
        DESCONTO10: { tipo: "percentual", valor: 10, valorMinimo: 100, validoAte: "2027-06-30" },
        DESCONTO50: { tipo: "fixo", valor: 50, valorMinimo: 200, validoAte: "2027-06-30" },
        FRETEGRATIS: { tipo: "frete-gratis", valor: 0, valorMinimo: 150, validoAte: "2027-06-30" }
    };

    const cupom = cupons[codigo.trim().toUpperCase()];

    if (cupom === undefined) {
        return { valido: false, mensagem: "Cupom inválido." };
    }

    const fimDaValidade = new Date(cupom.validoAte + "T23:59:59");
    if (new Date() > fimDaValidade) {
        return { valido: false, mensagem: "Cupom expirado." };
    }

    // 3) a compra atinge o valor mínimo?
    if (subtotal < cupom.valorMinimo) {
        return {
            valido: false,
            mensagem: `Este cupom exige compra mínima de ${utils.formatarMoeda(cupom.valorMinimo)}.`
        };
    }

    let desconto = 0;
    if (cupom.tipo === "percentual") {
        desconto = subtotal * cupom.valor / 100;
    } else if (cupom.tipo === "fixo") {
        desconto = cupom.valor;
    }

    return { valido: true, mensagem: "Cupom aplicado!", tipo: cupom.tipo, desconto: desconto };
}
