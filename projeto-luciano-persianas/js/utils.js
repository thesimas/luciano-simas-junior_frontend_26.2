import * as storage from "./storage.js";

const formatadorMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const formatadorData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

/**
 * Escreve um texto de erro no elemento de mensagem de um campo.
 * Usa textContent, então o texto nunca é interpretado como HTML.
 */
function exibirErroCampo(idElemento, texto) {
    const elemento = document.getElementById(idElemento);

    if (elemento !== null) {
        elemento.textContent = texto;
    }
}

/* ---------- Máscaras ---------- */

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

/*
 * Atualiza a barra e o texto que indicam a força da senha digitada.
 */
export function atualizarMedidorForcaSenha(evento) {
    const senha = evento.target.value;
    const barraForca = document.getElementById("barra-senha");
    const textoForca = document.getElementById("texto-senha");
    const temNumero = /[0-9]/.test(senha);
    const temMaiuscula = /[A-Z]/.test(senha);
    const temSimbolo = /[!@#$%^&*(),.?":{}|<>]/.test(senha);

    textoForca.className = "";

    if (senha.length === 0) {
        barraForca.className = "";
        textoForca.textContent = "";
        return;
    }

    if (senha.length < 8 || !temNumero) {
        barraForca.className = "senha-fraca";
        textoForca.className = "erro-senha";
        textoForca.textContent = "Mínimo de 8 caracteres e 1 número.";
        return;
    }

    if (temMaiuscula && temSimbolo) {
        barraForca.className = "senha-forte";
        textoForca.textContent = "Senha forte";
    } else {
        barraForca.className = "senha-media";
        textoForca.textContent = "Senha válida";
    }
}

export function senhaMinima(senha) {
    const textoForca = document.getElementById("texto-senha");
    const senhaValida = senha.length >= 8 && /[0-9]/.test(senha);

    if (senhaValida) {
        textoForca.classList.remove("erro-senha");
        return true;
    }

    textoForca.className = "erro-senha";
    textoForca.textContent = "A senha deve ter 8 caracteres e pelo menos 1 número.";
    return false;
}

/* ---------- Validações do cadastro ---------- */

/**
 * Verifica se o CPF ainda não está cadastrado.
 */
export function validarCpfUnico(cpf) {
    const clientes = storage.obter("clientes") || [];
    const cpfLimpo = String(cpf).replace(/\D/g, "");
    const cpfJaCadastrado = clientes.some(cliente => String(cliente.cpf || "").replace(/\D/g, "") === cpfLimpo);

    if (cpfJaCadastrado) {
        exibirErroCampo("erro-cpf", "CPF já cadastrado");
        return false;
    }
    return true;
}

export function validarCPF(cpf) {
  if (typeof cpf !== "string" && typeof cpf !== "number") return false;

  const limpo = String(cpf).replace(/\D/g, "");

  if (limpo.length !== 11 || /^(\d)\1{10}$/.test(limpo)) {
    exibirErroCampo("erro-cpf", "CPF inválido!");
    return false;
  }

  const calcularDigito = (base, pesoInicial) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) {
      soma += Number(base[i]) * (pesoInicial - i);
    }
    const resto = soma % 11;
    return resto < 2 ? 0 : 11 - resto;
  };

  const digito1 = calcularDigito(limpo.slice(0, 9), 10);
  const digito2 = calcularDigito(limpo.slice(0, 10), 11);

  if(digito1 === Number(limpo[9]) && digito2 === Number(limpo[10])){
    return true;
  }else{
    exibirErroCampo("erro-cpf", "CPF inválido!");
    return false;
  }
}

export function validarTelefone(telefone) {
    const telefoneFiltrado = telefone.replace(/\D/g, "");
    if(telefoneFiltrado.length >= 10){
        return true;
    }else{
        exibirErroCampo("erro-telefone", "Informado o DDD e o 9 além do seu telefone");
        return false;
    }
}

/**
 * Valida o formato do e-mail e se ele ainda não está cadastrado.
 */
export function validarEmail(email) {
    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formatoEmail.test(email)) {
        exibirErroCampo("erro-email", "Email inválido");
        return false;
    }

    const clientes = storage.obter("clientes") || [];
    const emailNormalizado = email.trim().toLowerCase();
    const emailJaCadastrado = clientes.some(cliente => String(cliente.email || "").trim().toLowerCase() === emailNormalizado);

    if (emailJaCadastrado) {
        exibirErroCampo("erro-email", "Email já cadastrado");
        return false;
    }
    return true;
}

/*
 * Compara senha e confirmação e mostra o resultado abaixo do campo de confirmação.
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

export function formatarMoeda(valor) {
    return formatadorMoeda.format(valor > 0 ? valor : 0);
}

export function formatarData(data) {
    return formatadorData.format(new Date(data));
}

/*
 * Remove acentos e converte para minúsculas, para buscas sem diferenciar acentuação.
 */
export function normalizarTexto(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function escaparHTML(texto){
    const mapa = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }
    return String(texto).replace(/[&<>"']/g, (char) => mapa[char]);
}

/**
 * Evita executar uma função muitas vezes seguidas (ex.: a cada tecla digitada).
 * Devolve uma nova função que só executa `funcao` depois que passaram `espera`
 * milissegundos sem ser chamada de novo.
 */
export function debounce(funcao, espera) {
    let temporizador;

    return () => {
        clearTimeout(temporizador);                        // cancela a espera anterior
        temporizador = setTimeout(funcao, espera);         // começa uma nova espera
    };
}

export function validarLuhn(numero) {
  const digitos = String(numero).replace(/\D/g, "");
  if (digitos.length < 2) return false;

  let soma = 0;
  let dobrar = false;

  for (let i = digitos.length - 1; i >= 0; i--) {
    let d = Number(digitos[i]);

    if (dobrar) {
      d *= 2;
      if (d > 9) d -= 9;
    }

    soma += d;
    dobrar = !dobrar;
  }

  return soma % 10 === 0;
}


/** Cria um salt aleatório para uma senha de cliente. */
export function criarSalt() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

/** Gera o hash SHA-256 usado no cadastro, login e troca de senha. */
export async function gerarHashSenha(senha, salt) {
    if (!crypto.subtle) {
        throw new Error("A proteção de senha precisa de um servidor local seguro.");
    }
    const dados = new TextEncoder().encode(`${salt}:${senha}`);
    const hash = await crypto.subtle.digest("SHA-256", dados);
    return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}
