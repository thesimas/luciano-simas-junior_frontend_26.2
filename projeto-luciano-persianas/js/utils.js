import * as storage from "./storage.js";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatadorData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

/**
 * Escreve um texto de erro no elemento de mensagem de um campo.
 * Usa textContent, então o texto nunca é interpretado como HTML.
 * @param {string} idElemento - id do elemento (<p>) que exibe a mensagem.
 * @param {string} texto - Mensagem a exibir.
 */
function exibirErroCampo(idElemento, texto) {
    document.getElementById(idElemento).textContent = texto;
}

/* ---------- Máscaras (rodam a cada evento "input") ---------- */

/**
 * Aplica a máscara 000.000.000-00 enquanto o usuário digita.
 * @param {InputEvent} evento
 */
export function mascaraCPF(evento) {
    let cpf = evento.target.value.replace(/\D/g, "");

    if (cpf.length === 4) {
        cpf = cpf.replace(/(\d{3})/, "$1.");
    } else if (cpf.length === 7) {
        cpf = cpf.replace(/(\d{3})(\d{3})/, "$1.$2.");
    } else if (cpf.length === 10) {
        cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})/, "$1.$2.$3-");
    } else {
        return;
    }
    evento.target.value = cpf;
}

/**
 * Aplica a máscara (00) 00000-0000 enquanto o usuário digita.
 * @param {InputEvent} evento
 */
export function mascaraTelefone(evento) {
    let telefone = evento.target.value.replace(/\D/g, "");

    if (telefone.length === 4) {
        telefone = telefone.replace(/(\d{2})/, "($1) ");
    } else if (telefone.length === 8) {
        telefone = telefone.replace(/(\d{2})(\d{5})/, "($1) $2-");
    } else {
        return;
    }
    evento.target.value = telefone;
}

/**
 * Atualiza a barra e o texto que indicam a força da senha digitada.
 * @param {InputEvent} evento
 */
export function atualizarMedidorForcaSenha(evento) {
    const senha = evento.target.value;
    const barraForca = document.getElementById("barra-senha");
    const textoForca = document.getElementById("texto-senha");

    if (senha.length < 4) {
        barraForca.className = "";
        textoForca.textContent = "";
        return;
    }

    if (senha.length < 8) {
        barraForca.className = "senha-fraca";
        textoForca.textContent = "Senha Fraca";
    }

    if (senha.length >= 8 && /[0-9]/.test(senha)) {
        barraForca.className = "senha-media";
        textoForca.textContent = "Senha Média";
    }

    if (senha.length >= 8 && /[0-9]/.test(senha) && /[A-Z]/.test(senha)) {
        barraForca.className = "senha-forte";
        textoForca.textContent = "Senha Forte";
    }
}

/* ---------- Validações do cadastro ---------- */

/**
 * Verifica se o CPF ainda não está cadastrado.
 * TODO: validar também os dígitos verificadores (validarCPF de verdade).
 * @param {string} cpf
 * @returns {boolean} true se o CPF está disponível.
 */
export function validarCpfUnico(cpf) {
    const clientes = storage.obter("clientes") || [];
    const cpfJaCadastrado = clientes.some(cliente => cliente.cpf === cpf);

    if (cpfJaCadastrado) {
        exibirErroCampo("erro-cpf", "CPF já cadastrado");
        return false;
    }
    return true;
}

/**
 * @param {string} telefone - Telefone já com máscara.
 * @returns {boolean}
 */
export function validarTelefone(telefone) {
    if (telefone.length < 14) {
        exibirErroCampo("erro-telefone", "Informado o DDD e o 9 além do seu telefone");
        return false;
    }
    return true;
}

/**
 * Valida o formato do e-mail e se ele ainda não está cadastrado.
 * @param {string} email
 * @returns {boolean}
 */
export function validarEmail(email) {
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(email)) {
        exibirErroCampo("erro-email", "Email inválido");
        return false;
    }

    const clientes = storage.obter("clientes") || [];
    const emailJaCadastrado = clientes.some(cliente => cliente.email === email);

    if (emailJaCadastrado) {
        exibirErroCampo("erro-email", "Email já cadastrado");
        return false;
    }
    return true;
}

/**
 * Compara senha e confirmação e mostra o resultado abaixo do campo de confirmação.
 * @param {string} senha
 * @param {string} confirmarSenha
 * @returns {boolean} true se as duas são iguais e não estão vazias.
 */
export function validarSenha(senha, confirmarSenha) {
    const mensagemConfirmacao = document.getElementById("mensagem-confirmar-senha");

    if (senha.length === 0 || confirmarSenha.length === 0) {
        mensagemConfirmacao.textContent = "";
        mensagemConfirmacao.classList.remove("campo-erro", "campo-sucesso");
        return false;
    }

    const senhasIguais = senha === confirmarSenha;

    mensagemConfirmacao.classList.toggle("campo-sucesso", senhasIguais);
    mensagemConfirmacao.classList.toggle("campo-erro", !senhasIguais);
    mensagemConfirmacao.textContent = senhasIguais ? "As senhas coincidem" : "As senhas não coincidem";
    return senhasIguais;
}

/**
 * Exige nome (mínimo 3 caracteres) e sobrenome (mínimo 2 caracteres).
 * @param {string} nome - Nome completo.
 * @returns {boolean}
 */
export function validarNome(nome) {
    const sobrenome = nome.split(" ", 2)[1];

    if (nome.length < 3) {
        exibirErroCampo("erro-nome", "Nome deve ter no mínimo 3 caracteres");
        return false;
    }

    if (sobrenome === undefined) {
        exibirErroCampo("erro-nome", "Sobrenome deve ser informado!");
        return false;
    }

    if (sobrenome.length < 2) {
        exibirErroCampo("erro-nome", "Sobrenome deve ter no mínimo 2 caracteres");
        return false;
    }

    return true;
}

/* ---------- Formatação e texto ---------- */

/**
 * @param {number} valor
 * @returns {string} Valor em reais (ex.: "R$ 1.080,00"). Valores menores ou iguais a zero viram "R$ 0,00".
 */
export function formatarMoeda(valor) {
    return formatadorMoeda.format(valor > 0 ? valor : 0);
}

/**
 * @param {string|number|Date} data
 * @returns {string} Data no formato dd/mm/aaaa.
 */
export function formatarData(data) {
    return formatadorData.format(new Date(data));
}

/**
 * Remove acentos e converte para minúsculas, para buscas sem diferenciar acentuação.
 * @param {string} texto
 * @returns {string}
 */
export function normalizarTexto(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
