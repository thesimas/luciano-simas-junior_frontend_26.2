import { produtos } from "./data/produtos.js";
import { formatarMoeda } from "./utils.js";

const galeriaProdutos = document.getElementById("galeria-produtos");

produtos.forEach(produto => {
    const cartaoProduto = document.createElement("article");
    cartaoProduto.classList.add("cartao-produto");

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
    descricaoProduto.textContent = produto.descricao ?? "";
    cartaoProduto.appendChild(descricaoProduto);

    const precoProduto = document.createElement("p");
    precoProduto.textContent = `${formatarMoeda(produto.preco)} ${produto.unidade}`;
    precoProduto.classList.add("preco-produto");
    cartaoProduto.appendChild(precoProduto);

    const botaoAdicionar = document.createElement("button");
    botaoAdicionar.textContent = "Adicionar no carrinho";
    cartaoProduto.appendChild(botaoAdicionar);

    galeriaProdutos.appendChild(cartaoProduto);
});
