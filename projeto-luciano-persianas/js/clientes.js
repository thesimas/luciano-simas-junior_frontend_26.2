import * as storage from "./storage.js";
import * as utils from "./utils.js";
import { removerCarrinhoCliente } from "./carrinho.js";

const formulario = document.getElementById("form-perfil");

if (formulario) {
    iniciarPerfil();
}

function iniciarPerfil() {
    const sessao = storage.obter("sessao");
    if (!sessao || sessao.perfil !== "cliente") return;

    const cliente = (storage.obter("clientes") || []).find(item => item.id === sessao.id);
    if (!cliente) return;

    preencherFormulario(cliente);
    configurarValidacoesAoDigitar();
    formulario.addEventListener("submit", evento => {
        atualizarDados(evento).catch(() => {
            mostrarResultado("Não foi possível atualizar os dados. Tente novamente.");
        });
    });
    configurarExclusaoDeConta(sessao.id);
}

function preencherFormulario(cliente) {
    document.getElementById("perfil-id").value = cliente.id;
    document.getElementById("perfil-nome").value = cliente.nome;
    document.getElementById("perfil-email").value = cliente.email;
    document.getElementById("perfil-telefone").value = String(cliente.telefone || "").replace(/\D/g, "");
    document.getElementById("perfil-cpf").value = formatarCPF(cliente.cpf || "");
}

function configurarValidacoesAoDigitar() {
    const campos = [
        ["perfil-nome", "erro-perfil-nome"],
        ["perfil-email", "erro-perfil-email"],
        ["perfil-telefone", "erro-perfil-telefone"],
        ["perfil-cpf", "erro-perfil-cpf"],
        ["senha-atual", "erro-senha-atual"],
        ["senha-nova", "erro-senha-nova"],
        ["confirmar-senha-perfil", "erro-confirmar-senha-perfil"]
    ];

    for (const [idCampo, idErro] of campos) {
        const campo = document.getElementById(idCampo);
        campo.addEventListener("input", () => mostrarErro(idErro, ""));
    }

    document.getElementById("perfil-cpf").addEventListener("input", utils.mascaraCPF);
    document.getElementById("perfil-telefone").addEventListener("input", evento => {
        evento.target.value = evento.target.value.replace(/\D/g, "").slice(0, 11);
    });
}

async function atualizarDados(evento) {
    evento.preventDefault();
    limparMensagens();

    const sessao = storage.obter("sessao");
    const clientes = storage.obter("clientes") || [];
    const cliente = clientes.find(item => item.id === sessao.id);
    if (!cliente) return;

    const nome = document.getElementById("perfil-nome").value.trim();
    const email = document.getElementById("perfil-email").value.trim().toLowerCase();
    const telefone = document.getElementById("perfil-telefone").value.replace(/\D/g, "");
    const cpf = document.getElementById("perfil-cpf").value.replace(/\D/g, "");
    const senhaAtual = document.getElementById("senha-atual").value;
    const senhaNova = document.getElementById("senha-nova").value;
    const confirmarSenha = document.getElementById("confirmar-senha-perfil").value;

    if (!validarNome(nome)) return;
    if (!validarEmail(email, clientes, cliente.id)) return;
    if (!validarTelefone(telefone)) return;
    if (!validarCpf(cpf, clientes, cliente.id)) return;
    if (!await validarSenha(senhaAtual, senhaNova, confirmarSenha)) return;

    const dadosAlterados =
        nome !== cliente.nome ||
        email !== cliente.email ||
        telefone !== (cliente.telefone || "") ||
        cpf !== String(cliente.cpf || "").replace(/\D/g, "") ||
        senhaNova !== "";

    if (!dadosAlterados) {
        mostrarResultado("Nenhuma alteração foi feita.");
        return;
    }

    cliente.nome = nome;
    cliente.email = email;
    cliente.telefone = telefone;
    cliente.cpf = cpf;

    if (senhaNova) {
        cliente.salt = utils.criarSalt();
        cliente.senhaHash = await utils.gerarHashSenha(senhaNova, cliente.salt);
        delete cliente.senha;
    }

    if (!storage.salvar("clientes", clientes)) {
        mostrarResultado("Não foi possível salvar os dados. Tente novamente.");
        return;
    }

    sessao.nome = nome;
    sessao.email = email;
    storage.salvar("sessao", sessao);
    document.getElementById("saudacao-usuario").textContent = `Perfil de ${nome}`;
    document.getElementById("senha-atual").value = "";
    document.getElementById("senha-nova").value = "";
    document.getElementById("confirmar-senha-perfil").value = "";
    mostrarResultado("Dados atualizados com sucesso.");
}

function validarNome(nome) {
    const partes = nome.split(/\s+/).filter(Boolean);
    if (nome.length < 3 || partes.length < 2 || partes[1].length < 2) {
        mostrarErro("erro-perfil-nome", "Informe nome e sobrenome.");
        document.getElementById("perfil-nome").focus();
        return false;
    }
    return true;
}

function validarEmail(email, clientes, idAtual) {
    const formatoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!formatoValido) {
        mostrarErro("erro-perfil-email", "Informe um e-mail válido.");
        document.getElementById("perfil-email").focus();
        return false;
    }

    const repetido = clientes.some(cliente =>
        cliente.id !== idAtual && String(cliente.email).toLowerCase() === email
    );
    if (repetido) {
        mostrarErro("erro-perfil-email", "Este e-mail já está cadastrado.");
        document.getElementById("perfil-email").focus();
        return false;
    }
    return true;
}

function validarTelefone(telefone) {
    if (telefone.length !== 10 && telefone.length !== 11) {
        mostrarErro("erro-perfil-telefone", "Informe um telefone com DDD.");
        document.getElementById("perfil-telefone").focus();
        return false;
    }
    return true;
}

function validarCpf(cpf, clientes, idAtual) {
    if (!utils.validarCPF(cpf)) {
        mostrarErro("erro-perfil-cpf", "Informe um CPF válido.");
        document.getElementById("perfil-cpf").focus();
        return false;
    }

    const repetido = clientes.some(cliente =>
        cliente.id !== idAtual && String(cliente.cpf).replace(/\D/g, "") === cpf
    );
    if (repetido) {
        mostrarErro("erro-perfil-cpf", "Este CPF já está cadastrado.");
        document.getElementById("perfil-cpf").focus();
        return false;
    }
    return true;
}

async function validarSenha(senhaAtual, senhaNova, confirmarSenha) {
    const tentouAlterarSenha = senhaAtual || senhaNova || confirmarSenha;
    if (!tentouAlterarSenha) return true;

    if (!senhaAtual) {
        mostrarErro("erro-senha-atual", "Informe sua senha atual para alterar a senha.");
        document.getElementById("senha-atual").focus();
        return false;
    }
    if (!senhaNova || senhaNova.length < 8 || !/[a-z]/i.test(senhaNova) || !/[0-9]/.test(senhaNova)) {
        mostrarErro("erro-senha-nova", "Use pelo menos 8 caracteres, com letras e números.");
        document.getElementById("senha-nova").focus();
        return false;
    }
    if (senhaNova !== confirmarSenha) {
        mostrarErro("erro-confirmar-senha-perfil", "As senhas não coincidem.");
        document.getElementById("confirmar-senha-perfil").focus();
        return false;
    }

    return verificarSenhaAtual(senhaAtual);
}

async function verificarSenhaAtual(senhaAtual) {
    const sessao = storage.obter("sessao");
    const cliente = (storage.obter("clientes") || []).find(item => item.id === sessao.id);
    const hashInformado = await utils.gerarHashSenha(senhaAtual, cliente.salt);

    if (hashInformado === cliente.senhaHash) return true;
    mostrarErro("erro-senha-atual", "A senha atual está incorreta.");
    document.getElementById("senha-atual").focus();
    return false;
}

function limparMensagens() {
    const mensagens = document.querySelectorAll("#form-perfil .mensagem-campo");
    mensagens.forEach(mensagem => { mensagem.textContent = ""; });
    document.getElementById("resultado-perfil").textContent = "";
}

function mostrarErro(id, mensagem) {
    document.getElementById(id).textContent = mensagem;
}

function mostrarResultado(mensagem) {
    document.getElementById("resultado-perfil").textContent = mensagem;
}

function formatarCPF(cpf) {
    const digitos = cpf.replace(/\D/g, "");
    if (digitos.length !== 11) return digitos;
    return digitos.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
}

function configurarExclusaoDeConta(idCliente) {
    const botaoAbrir = document.getElementById("excluir-conta");
    const dialogo = document.getElementById("dialog-excluir-conta");
    const botaoCancelar = document.getElementById("cancelar-exclusao");
    const botaoConfirmar = document.getElementById("confirmar-exclusao");
    if (!botaoAbrir || !dialogo) return;

    botaoAbrir.addEventListener("click", () => dialogo.showModal());
    botaoCancelar.addEventListener("click", () => dialogo.close());
    botaoConfirmar.addEventListener("click", () => {
        const clientes = storage.obter("clientes") || [];
        const clientesRestantes = clientes.filter(cliente => cliente.id !== idCliente);
        if (!storage.salvar("clientes", clientesRestantes)) {
            document.getElementById("erro-excluir-conta").textContent = "Não foi possível excluir a conta. Tente novamente.";
            return;
        }

        removerCarrinhoCliente(idCliente);
        storage.remover("sessao");
        window.location.href = "../../index.html";
    });
}
