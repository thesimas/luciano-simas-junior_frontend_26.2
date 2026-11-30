import { formatarMoeda } from "./utils.js";

/**
 * Cria o card (HTML) de um produto.
 * @param {object} produto - produto do catálogo
 * @param {Function} aoClicarAdicionar - função chamada com o produto quando clicam em "Adicionar no carrinho"
 * @returns {HTMLElement} o card pronto para ser colocado na página
 */
function criarCartaoProduto(produto, aoClicarAdicionar, aoClicarDetalhes) {
    const cartaoProduto = document.createElement("article");
    cartaoProduto.classList.add("cartao-produto");

    if (aoClicarDetalhes) {
        cartaoProduto.tabIndex = 0;
        cartaoProduto.setAttribute("aria-label", `Abrir detalhes de ${produto.nome}`);
        cartaoProduto.addEventListener("click", evento => {
            if (!evento.target.closest("button, a, input, select")) {
                aoClicarDetalhes(produto);
            }
        });
        cartaoProduto.addEventListener("keydown", evento => {
            if (evento.target !== cartaoProduto) return;
            if (evento.key === "Enter" || evento.key === " ") {
                evento.preventDefault();
                aoClicarDetalhes(produto);
            }
        });
    }

    const tituloProduto = document.createElement("h3");
    tituloProduto.textContent = produto.nome;
    cartaoProduto.appendChild(tituloProduto);

    const figuraProduto = document.createElement("figure");
    const imagemProduto = document.createElement("img");
    imagemProduto.src = new URL(`../assets/images/${produto.imagem}`, import.meta.url).href;
    imagemProduto.alt = `Imagem de ${produto.nome}`;
    figuraProduto.appendChild(imagemProduto);
    cartaoProduto.appendChild(figuraProduto);

    const descricaoProduto = document.createElement("p");
    if (produto.descricao) {
        descricaoProduto.textContent = produto.descricao;
    }
    cartaoProduto.appendChild(descricaoProduto);

    const precoProduto = document.createElement("p");
    precoProduto.textContent = `${formatarMoeda(produto.preco)} ${produto.unidade}`;
    precoProduto.classList.add("preco-produto");
    cartaoProduto.appendChild(precoProduto);

    const botaoAdicionar = document.createElement("button");
    botaoAdicionar.type = "button";
    botaoAdicionar.textContent = "Adicionar no carrinho";
    botaoAdicionar.addEventListener("click", () => {
        aoClicarAdicionar(produto); // quem usa a galeria decide o que acontece no clique
    });
    cartaoProduto.appendChild(botaoAdicionar);


    return cartaoProduto;
}

/**
 * Desenha a lista de produtos dentro da galeria (apaga o que havia antes).
 * Se a lista estiver vazia, mostra uma mensagem.
 * @param {Array} listaProdutos
 * @param {HTMLElement} galeria - elemento onde os cards serão colocados
 * @param {Function} aoClicarAdicionar - veja criarCartaoProduto
 */
export function renderizarGaleria(listaProdutos, galeria, aoClicarAdicionar, aoClicarDetalhes) {
    galeria.innerHTML = ""; // esvazia a galeria

    if (listaProdutos.length === 0) {
        const semResultados = document.createElement("p");
        semResultados.classList.add("sem-resultados");
        semResultados.textContent = "Nenhum produto encontrado com esses filtros.";
        galeria.appendChild(semResultados);
        return;
    }

    for (const produto of listaProdutos) {
        galeria.appendChild(criarCartaoProduto(produto, aoClicarAdicionar, aoClicarDetalhes));
    }
}
