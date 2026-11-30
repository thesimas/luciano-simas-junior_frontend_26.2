/** Camada única de acesso às chaves da aplicação no localStorage. */
const CHAVES_STORAGE = {
    clientes: "loja:clientes",
    produtos: "loja:produtos",
    carrinho: "loja:carrinho",
    sessao: "loja:sessao",
    contadores: "loja:contadores",
    tema: "loja:tema",
    bloqueioLogin: "loja:bloqueioLogin",
    compras: "loja:compras",
    mensagens: "loja:mensagens",
};

function obterChaveReal(chave) {
    return CHAVES_STORAGE[chave] ?? null;
}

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

export function obter(chave) {
    const chaveReal = obterChaveReal(chave);
    if (!chaveReal) return null;
    try {
        const itemSalvo = localStorage.getItem(chaveReal);
        return itemSalvo === null ? null : JSON.parse(itemSalvo);
    } catch (erro) {
        console.error("Erro ao obter do storage:", erro);
        return null;
    }
}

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

export function obterContadores() {
    const contadores = obter("contadores") ?? { clientes: 1, compras: 1 };
    const clientes = obter("clientes") || [];
    const maiorIdCliente = clientes.reduce((maior, cliente) => {
        const numero = Number(String(cliente.id || "").replace(/^C/, ""));
        return Number.isFinite(numero) ? Math.max(maior, numero) : maior;
    }, 0);
    contadores.clientes = Math.max(Number(contadores.clientes) || 1, maiorIdCliente + 1);
    if (!Number.isInteger(contadores.compras) || contadores.compras < 1) {
        contadores.compras = 1;
    }
    return contadores;
}

/** Prepara as listas básicas sem apagar os dados que já existem. */
export function inicializarStorage() {
    if (!Array.isArray(obter("clientes"))) salvar("clientes", []);
    if (!obter("contadores")) salvar("contadores", obterContadores());
}
