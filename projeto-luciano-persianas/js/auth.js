import * as utils from "./utils.js";
import * as storage from "./storage.js";

// Formulários 
const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");

// Campos do cadastro
const inputNome = document.getElementById("nome");
const inputEmail = document.getElementById("email");
const inputTelefone = document.getElementById("telefone");
const inputCpf = document.getElementById("cpf");
const inputSenhaCadastro = document.getElementById("senha-cadastro");
const inputConfirmarSenha = document.getElementById("confirmar-senha");

// Mensagens do cadastro
const erroNome = document.getElementById("erro-nome");
const erroEmail = document.getElementById("erro-email");
const erroTelefone = document.getElementById("erro-telefone");
const erroCpf = document.getElementById("erro-cpf");
const mensagemConfirmarSenha = document.getElementById("mensagem-confirmar-senha");
const barraForcaSenha = document.getElementById("barra-senha");
const textoForcaSenha = document.getElementById("texto-senha");

// Campos do login
const inputSenhaLogin = document.getElementById("senha");
const erroLogin = document.getElementById("erro-login");

/* ---------- Eventos de digitação (cadastro) ---------- */

if (inputConfirmarSenha) {
    inputConfirmarSenha.addEventListener("input", () => {
        utils.validarSenha(inputSenhaCadastro.value, inputConfirmarSenha.value);
    });
}

if (inputSenhaCadastro) {
    inputSenhaCadastro.addEventListener("input", utils.atualizarMedidorForcaSenha);
}

if (inputTelefone) {
    inputTelefone.addEventListener("input", utils.mascaraTelefone);
}

if (inputCpf) {
    inputCpf.addEventListener("input", utils.mascaraCPF);
}

if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", evento => {
        evento.preventDefault();

        if (!utils.validarNome(inputNome.value)) {
            inputNome.focus();
            return;
        }
        erroNome.textContent = "";

        if (!utils.validarEmail(inputEmail.value)) {
            inputEmail.focus();
            return;
        }
        erroEmail.textContent = "";

        if (!utils.validarSenha(inputSenhaCadastro.value, inputConfirmarSenha.value)) {
            inputSenhaCadastro.focus();
            return;
        }
        barraForcaSenha.className = "";
        textoForcaSenha.textContent = "";
        mensagemConfirmarSenha.textContent = "";

        if (!utils.validarCpfUnico(inputCpf.value)) {
            inputCpf.focus();
            return;
        }
        erroCpf.textContent = "";

        if (!utils.validarTelefone(inputTelefone.value)) {
            inputTelefone.focus();
            return;
        }
        erroTelefone.textContent = "";

        const contadores = storage.obterContadores();

        // TODO: o contador nunca é salvo de volta (storage.salvar("contadores", ...)),
        // então todo cliente fica com id 1. Gerar o ID no formato C001, C002...
        // TODO: não guardar a senha em texto puro (hash SHA-256 + salt).
        const novoCliente = {
            id: contadores.clientes <= 1 ? contadores.clientes : (contadores.clientes += 1),
            perfil: "cliente",
            nome: inputNome.value,
            email: inputEmail.value,
            cpf: inputCpf.value,
            senha: inputSenhaCadastro.value
        };

        const clientesCadastrados = storage.obter("clientes") || [];
        clientesCadastrados.push(novoCliente);
        storage.salvar("clientes", clientesCadastrados);
        formularioCadastro.reset();
    });
}

if (formularioLogin) {
    formularioLogin.addEventListener("submit", evento => {
        evento.preventDefault();

        const clientesCadastrados = storage.obter("clientes") || [];

        for (const cliente of clientesCadastrados) {
            const credenciaisCorretas = inputEmail.value === cliente.email && inputSenhaLogin.value === cliente.senha;

            if (credenciaisCorretas) {
                erroLogin.textContent = "";

                const dadosSessao = {
                    id: cliente.id,
                    perfil: cliente.perfil,
                    nome: cliente.nome,
                    email: cliente.email,
                    cpf: cliente.cpf
                };

                storage.salvar("sessao", dadosSessao);
                window.location.href = "loja.html";
                return;
            }
        }
        erroLogin.textContent = "Email ou senha inválidos";
    });
}
