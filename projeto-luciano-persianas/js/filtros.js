import { normalizarTexto } from "./utils.js";

/**
 * Recebe a lista de produtos e os filtros escolhidos e devolve uma NOVA lista
 * contendo apenas os produtos que passam em todos os filtros, já ordenada.
 * A lista original (o catálogo) nunca é alterada.
 *
 * @param {Array} produtos - catálogo completo
 * @param {{busca: string, categoria: string, precoMinimo: number, precoMaximo: number, ordenacao: string}} filtros
 * @returns {Array} produtos filtrados
 */
export function filtrarProdutos(produtos, filtros) {
    const termoBusca = normalizarTexto(filtros.busca.trim()); // sem acento e em minúsculas
    const resultado = [];

    for (const produto of produtos) {
        let descricao = produto.descricao;
        if (!descricao) {
            descricao = ""; // produto sem descrição
        }
        const textoDoProduto = normalizarTexto(produto.nome + " " + descricao);

        // Cada linha responde "este produto passa neste filtro?" com true ou false
        const passaNaBusca = textoDoProduto.includes(termoBusca);
        const passaNaCategoria = filtros.categoria === "todas" || produto.categoria === filtros.categoria;
        const passaNoPrecoMinimo = produto.preco >= filtros.precoMinimo;
        const passaNoPrecoMaximo = produto.preco <= filtros.precoMaximo;

        if (passaNaBusca && passaNaCategoria && passaNoPrecoMinimo && passaNoPrecoMaximo) {
            resultado.push(produto);
        }
    }

    ordenarProdutos(resultado, filtros.ordenacao);
    return resultado;
}

/**
 * Ordena a lista recebida (altera a própria lista, que aqui já é uma cópia).
 * O sort compara dois produtos (a e b): resultado negativo = "a" vem antes; positivo = "b" vem antes.
 */
function ordenarProdutos(lista, ordenacao) {
    if (ordenacao === "menor-preco") {
        lista.sort((a, b) => a.preco - b.preco);
    } else if (ordenacao === "maior-preco") {
        lista.sort((a, b) => b.preco - a.preco);
    } else if (ordenacao === "nome") {
        lista.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
    }
    // qualquer outro valor ("padrao"): mantém a ordem do catálogo
}
