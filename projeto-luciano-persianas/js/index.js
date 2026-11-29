import { produtos } from "./data/produtos.js";
import { renderizarGaleria } from "./produtos.js";
import { adicionarItem } from "./carrinho.js";

const galeriaProdutos = document.getElementById("galeria-produtos");

/** Na página inicial, o botão apenas coloca o produto no carrinho. */
function adicionarAoCarrinho(produto) {
    adicionarItem(produto.id);
}

renderizarGaleria(produtos, galeriaProdutos, adicionarAoCarrinho);
