/**
 * Mapa entre o nome curto usado no código e a chave real gravada no localStorage.
 * Para criar uma nova chave, basta adicioná-la aqui.
 */
const CHAVES_STORAGE = {
    clientes: "loja:clientes",
    produtos: "loja:produtos",
    carrinho: "loja:carrinho",
    sessao: "loja:sessao",
    contadores: "loja:contadores",
    tema: "loja:tema"
};

/**
 * Converte o nome curto da chave na chave real do localStorage.
 * @param {string} chave - Nome curto (ex.: "clientes").
 * @returns {string|null} Chave real ou null se o nome não existir no mapa.
 */
function obterChaveReal(chave) {
    const chaveReal = CHAVES_STORAGE[chave];

    if (!chaveReal) {
        console.error("Chave inválida para o storage:", chave);
        return null;
    }
    return chaveReal;
}

/**
 * Salva um valor no localStorage, convertido para JSON.
 * @param {string} chave - Nome curto da chave: clientes, produtos, sessao etc.
 * @param {any} valor - Valor a ser salvo.
 * @returns {boolean} true se salvou com sucesso.
 */
export function salvar(chave, valor) {
    const chaveReal = obterChaveReal(chave);
    if (!chaveReal) return false;

    try {
        localStorage.setItem(chaveReal, JSON.stringify(valor));
        return true;
    } catch (erro) {
        console.error("Erro ao salvar no storage:", erro);
        return false;
    }
}

/**
 * Lê um valor do localStorage.
 * @param {string} chave - Nome curto da chave.
 * @returns {any|null} Valor salvo, ou null se não existir, estiver corrompido ou a chave for inválida.
 */
export function obter(chave) {
    const chaveReal = obterChaveReal(chave);
    if (!chaveReal) return null;

    try {
        const itemSalvo = localStorage.getItem(chaveReal);
        return itemSalvo ? JSON.parse(itemSalvo) : null;
    } catch (erro) {
        console.error("Erro ao obter do storage:", erro);
        return null;
    }
}

/**
 * Remove um item do localStorage.
 * @param {string} chave - Nome curto da chave.
 * @returns {boolean} true se removeu com sucesso.
 */
export function remover(chave) {
    const chaveReal = obterChaveReal(chave);
    if (!chaveReal) return false;

    try {
        localStorage.removeItem(chaveReal);
        return true;
    } catch (erro) {
        console.error("Erro ao remover do storage:", erro);
        return false;
    }
}

/**
 * Retorna os contadores usados para gerar IDs sequenciais.
 * @returns {{clientes: number, produtos: number, carrinho: number}}
 */
export function obterContadores() {
    return obter("contadores") ?? {
        clientes: 1,
        produtos: 1,
        carrinho: 1
    };
}
