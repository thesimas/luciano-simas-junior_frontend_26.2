import { produtos } from "./data/produtos.js";
import { renderizarGaleria } from "./produtos.js";
import { filtrarProdutos } from "./filtros.js";
import { adicionarItem, renderizarCarrinho } from "./carrinho.js";
import { mostrarAviso } from "./ui.js";
import { debounce } from "./utils.js";

/* ---------- Elementos da página ---------- */
const galeriaProdutos = document.getElementById("galeria-produtos");
const formularioFiltros = document.getElementById("form-filtros");
const campoBusca = document.getElementById("filtro-busca");
const campoCategoria = document.getElementById("filtro-categoria");
const campoPrecoMinimo = document.getElementById("filtro-preco-min");
const campoPrecoMaximo = document.getElementById("filtro-preco-max");
const campoOrdenacao = document.getElementById("filtro-ordenacao");
const botaoLimpar = document.getElementById("btn-limpar-filtros");

// Nome que aparece no select para cada categoria do catálogo
const NOMES_CATEGORIAS = {
    "vertical": "Vertical",
    "horizontal": "Horizontal",
    "rolo": "Rolô",
    "double-vision": "Double Vision",
    "motorizada": "Motorizada",
    "painel": "Painel",
    "romana": "Romana"
};


/* ---------- Filtros ---------- */

/** Preenche o select de categorias com as categorias que existem no catálogo. */
function preencherCategorias() {
    const categorias = [];

    for (const produto of produtos) {
        if (!categorias.includes(produto.categoria)) {
            categorias.push(produto.categoria); // só guarda cada categoria uma vez
        }
    }

    for (const categoria of categorias) {
        const opcao = document.createElement("option");
        opcao.value = categoria;
        opcao.textContent = NOMES_CATEGORIAS[categoria];
        campoCategoria.appendChild(opcao);
    }
}

/**
 * Lê o que o usuário escolheu nos campos e devolve tudo em um objeto.
 * Campo de preço vazio significa "sem limite": mínimo 0 e máximo Infinity.
 */
function lerFiltros() {
    let precoMinimo = 0;
    if (campoPrecoMinimo.value !== "") {
        precoMinimo = Number(campoPrecoMinimo.value);
    }

    let precoMaximo = Infinity;
    if (campoPrecoMaximo.value !== "") {
        precoMaximo = Number(campoPrecoMaximo.value);
    }

    return {
        busca: campoBusca.value,
        categoria: campoCategoria.value,
        precoMinimo: precoMinimo,
        precoMaximo: precoMaximo,
        ordenacao: campoOrdenacao.value
    };
}

/** Lê os filtros, filtra o catálogo e desenha o resultado na galeria. */
function atualizarGaleria() {
    const filtros = lerFiltros();
    const produtosFiltrados = filtrarProdutos(produtos, filtros);

    renderizarGaleria(produtosFiltrados, galeriaProdutos, quandoClicarEmAdicionar);
}

/** Volta todos os campos para o valor inicial e mostra o catálogo completo. */
function limparFiltros() {
    campoBusca.value = "";
    campoCategoria.value = "todas";
    campoPrecoMinimo.value = "";
    campoPrecoMaximo.value = "";
    campoOrdenacao.value = "padrao";

    atualizarGaleria();
}


/* ---------- Carrinho ---------- */

/** Chamada quando o usuário clica em "Adicionar no carrinho" em um card. */
function quandoClicarEmAdicionar(produto) {
    const conseguiu = adicionarItem(produto.id);

    if (conseguiu) {
        mostrarAviso(`${produto.nome} adicionado ao carrinho.`);
    } else {
        mostrarAviso(`Estoque máximo de ${produto.nome} já está no carrinho.`);
    }

    renderizarCarrinho();
}


/* ---------- Eventos ---------- */

// "input" dispara quando qualquer campo do formulário muda.
// O debounce espera o usuário parar de digitar por 300 ms antes de filtrar.
formularioFiltros.addEventListener("input", debounce(atualizarGaleria, 300));

formularioFiltros.addEventListener("submit", evento => {
    evento.preventDefault();
});

botaoLimpar.addEventListener("click", limparFiltros);

preencherCategorias();
atualizarGaleria();
renderizarCarrinho();
