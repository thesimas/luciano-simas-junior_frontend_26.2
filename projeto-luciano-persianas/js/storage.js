
/* Função para salvar dados no localStorage
* @param {string} chave - A chave para identificar o dado
* @param {string} valor - O objeto a ser salvo
 */
function salvarNoStorage(chave, valor) {
    try{
        localStorage.setItem(chave, JSON.stringify(valor));
    } catch (error) {
        console.error("Erro ao salvar no storage:", error);
    }
}

function obterDoStorage(chave) {
    try {
        const item = localStorage.getItem(chave);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error("Erro ao obter do storage:", error);
        return null;
    }
}