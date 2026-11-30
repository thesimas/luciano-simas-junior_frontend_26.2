import * as utils from "./utils.js";
import * as storage from "./storage.js";
import { configurarTema } from "./ui.js";
import { mesclarCarrinhoVisitante } from "./carrinho.js";

const TEMPO_BLOQUEIO = 60 * 1000;
const TENTATIVAS_MAXIMAS = 3;
const TEMPO_SESSAO = 30 * 60 * 1000;
const CREDENCIAIS_ADMIN = { email: "admin@lucianopersianas.com", senha: "PersianasAdmin2026!", nome: "Administrador" };

const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");
const inputNome = document.getElementById("nome");
const inputEmail = document.getElementById("email");
const inputTelefone = document.getElementById("telefone");
const inputCpf = document.getElementById("cpf");
const inputSenhaCadastro = document.getElementById("senha-cadastro");
const inputConfirmarSenha = document.getElementById("confirmar-senha");
const inputSenhaLogin = document.getElementById("senha");
const erroLogin = document.getElementById("erro-login");

storage.inicializarStorage();
configurarTema();

function mostrarErro(id, texto) {
    const elemento = document.getElementById(id);
    if (elemento) elemento.textContent = texto;
}

function limparErrosCadastro() {
    ["erro-nome", "erro-email", "erro-telefone", "erro-cpf", "mensagem-confirmar-senha"].forEach(id => mostrarErro(id, ""));
}


async function criarAdministradorInicial() {
    const clientes = storage.obter("clientes") || [];
    if (clientes.some(cliente => cliente.perfil === "admin")) return;
    const salt = utils.criarSalt();
    clientes.push({
        id: "A001", perfil: "admin", nome: CREDENCIAIS_ADMIN.nome,
        email: CREDENCIAIS_ADMIN.email, salt, senhaHash: await utils.gerarHashSenha(CREDENCIAIS_ADMIN.senha, salt)
    });
    storage.salvar("clientes", clientes);
}

const inicializacaoAdmin = criarAdministradorInicial().catch(erro => {
    console.error("Não foi possível preparar a conta administradora:", erro);
});

function obterBloqueio() {
    const agora = Date.now();
    let bloqueio = storage.obter("bloqueioLogin");
    if (!bloqueio || (bloqueio.expiraEm > 0 && bloqueio.expiraEm <= agora)) {
        storage.remover("bloqueioLogin");
        bloqueio = { tentativas: 0, expiraEm: 0 };
    }
    return bloqueio;
}

let temporizadorBloqueio;

function atualizarAvisoBloqueio() {
    if (!formularioLogin || !erroLogin) return;
    clearTimeout(temporizadorBloqueio);

    const bloqueio = obterBloqueio();
    const segundosRestantes = Math.ceil((bloqueio.expiraEm - Date.now()) / 1000);

    if (segundosRestantes <= 0) {
        erroLogin.textContent = "";
        return;
    }

    erroLogin.textContent = `Muitas tentativas. Tente novamente em ${segundosRestantes} segundos.`;
    temporizadorBloqueio = setTimeout(atualizarAvisoBloqueio, 1000);
}

function validarFormularioCadastro() {
    limparErrosCadastro();
    const validacoes = [
        [inputNome, () => utils.validarNome(inputNome.value), "erro-nome", "Informe nome e sobrenome (mínimo de 3 caracteres)."],
        [inputEmail, () => utils.validarEmail(inputEmail.value), "erro-email", "Informe um e-mail válido e ainda não cadastrado."],
        [inputTelefone, () => utils.validarTelefone(inputTelefone.value), "erro-telefone", "Informe um telefone válido com DDD."],
        [inputCpf, () => utils.validarCPF(inputCpf.value) && utils.validarCpfUnico(inputCpf.value), "erro-cpf", "Informe um CPF válido e ainda não cadastrado."],
        [inputSenhaCadastro, () => utils.senhaMinima(inputSenhaCadastro.value), "texto-senha", "A senha deve ter pelo menos 8 caracteres e um número."],
        [inputConfirmarSenha, () => inputSenhaCadastro.value === inputConfirmarSenha.value, "mensagem-confirmar-senha", "As senhas não coincidem."]
    ];
    for (const [campo, validar, idErro, mensagem] of validacoes) {
        if (!validar()) {
            const erroVisivel = document.getElementById(idErro);
            if (erroVisivel && !erroVisivel.textContent) erroVisivel.textContent = mensagem;
            campo.focus();
            return false;
        }
    }
    return true;
}

if (inputConfirmarSenha) inputConfirmarSenha.addEventListener("input", () => utils.validarSenha(inputSenhaCadastro.value, inputConfirmarSenha.value));
if (inputSenhaCadastro) inputSenhaCadastro.addEventListener("input", utils.atualizarMedidorForcaSenha);
if (inputTelefone) inputTelefone.addEventListener("input", utils.mascaraTelefone);
if (inputCpf) inputCpf.addEventListener("input", utils.mascaraCPF);
if (inputEmail && formularioCadastro) inputEmail.addEventListener("input", () => mostrarErro("erro-email", ""));
if (inputNome) inputNome.addEventListener("input", () => mostrarErro("erro-nome", ""));
if (inputTelefone) inputTelefone.addEventListener("input", () => mostrarErro("erro-telefone", ""));
if (inputCpf) inputCpf.addEventListener("input", () => mostrarErro("erro-cpf", ""));

if (formularioCadastro) {
    formularioCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();
        if (!validarFormularioCadastro()) return;
        const clientes = storage.obter("clientes") || [];
        const contadores = storage.obterContadores();
        const salt = utils.criarSalt();
        const novoCliente = {
            id: `C${String(contadores.clientes).padStart(3, "0")}`,
            perfil: "cliente", nome: inputNome.value.trim(), email: inputEmail.value.trim().toLowerCase(),
            telefone: inputTelefone.value.replace(/\D/g, ""), cpf: inputCpf.value.replace(/\D/g, ""),
            salt, senhaHash: await utils.gerarHashSenha(inputSenhaCadastro.value, salt)
        };
        clientes.push(novoCliente);
        contadores.clientes += 1;
        storage.salvar("clientes", clientes);
        storage.salvar("contadores", contadores);
        formularioCadastro.reset();
        const textoSucesso = document.getElementById("texto-cadastro");
        if (textoSucesso) {
            textoSucesso.textContent = "Cadastro realizado com sucesso!";
            textoSucesso.hidden = false;
        }
        setTimeout(() => { window.location.href = "login.html"; }, 1200);
    });
}

function obterDestinoLogin() {
    const destino = new URLSearchParams(window.location.search).get("retorno");
    const destinosPermitidos = /^(perfil|relatorio|loja)\.html(?:\?.*)?$/;

    if (destino && destinosPermitidos.test(destino)) return destino;
    return "loja.html";
}

async function processarLogin() {
    await inicializacaoAdmin;

    const bloqueio = obterBloqueio();
    if (bloqueio.expiraEm > Date.now()) {
        atualizarAvisoBloqueio();
        return null;
    }

    const email = inputEmail.value.trim().toLowerCase();
    const clientes = storage.obter("clientes") || [];
    let clienteValido = null;

    for (const cliente of clientes) {
        const emailCorreto = String(cliente.email || "").toLowerCase() === email;
        if (!emailCorreto) continue;

        // Converte contas antigas para hash depois do primeiro login válido.
        if (!cliente.salt || !cliente.senhaHash) {
            const senhaAntigaCorreta = cliente.senha === inputSenhaLogin.value;
            if (senhaAntigaCorreta) {
                cliente.salt = utils.criarSalt();
                cliente.senhaHash = await utils.gerarHashSenha(inputSenhaLogin.value, cliente.salt);
                delete cliente.senha;
                storage.salvar("clientes", clientes);
                clienteValido = cliente;
            }
            break;
        }

        const senhaCorreta = await utils.gerarHashSenha(inputSenhaLogin.value, cliente.salt) === cliente.senhaHash;
        if (senhaCorreta) clienteValido = cliente;
        break;
    }

    if (!clienteValido || clienteValido.bloqueado) {
        registrarTentativaIncorreta(bloqueio);
        return null;
    }

    const destino = obterDestinoLogin();
    const perfilCorreto =
        (!destino.startsWith("relatorio.html") || clienteValido.perfil === "admin") &&
        (!destino.startsWith("perfil.html") || clienteValido.perfil === "cliente");

    if (!perfilCorreto) {
        erroLogin.textContent = "Esta conta não tem permissão para acessar a página solicitada.";
        return null;
    }

    storage.remover("bloqueioLogin");
    if (clienteValido.perfil === "cliente") {
        mesclarCarrinhoVisitante(clienteValido.id);
    }

    const dadosSessao = {
        id: clienteValido.id,
        perfil: clienteValido.perfil,
        nome: clienteValido.nome,
        email: clienteValido.email,
        inicio: Date.now(),
        expiraEm: Date.now() + TEMPO_SESSAO
    };
    storage.salvar("sessao", dadosSessao);

    return destino;
}

function registrarTentativaIncorreta(bloqueio) {
    const tentativas = bloqueio.tentativas + 1;

    if (tentativas >= TENTATIVAS_MAXIMAS) {
        const bloqueioNovo = {
            tentativas: 0,
            expiraEm: Date.now() + TEMPO_BLOQUEIO
        };
        storage.salvar("bloqueioLogin", bloqueioNovo);
        atualizarAvisoBloqueio();
        return;
    }

    storage.salvar("bloqueioLogin", { tentativas: tentativas, expiraEm: 0 });
    erroLogin.textContent = "E-mail ou senha inválidos.";
}

if (formularioLogin) {
    const aviso = new URLSearchParams(window.location.search).get("aviso");
    if (aviso === "sessao") erroLogin.textContent = "Sua sessão expirou. Entre novamente.";
    if (aviso === "acesso") erroLogin.textContent = "Entre com uma conta autorizada para acessar essa página.";
    atualizarAvisoBloqueio();

    formularioLogin.addEventListener("submit", async evento => {
        evento.preventDefault();
        const botaoLogin = formularioLogin.querySelector("button[type=submit]");
        if (botaoLogin) botaoLogin.disabled = true;
        erroLogin.textContent = "Verificando seus dados...";

        try {
            const destino = await processarLogin();
            if (destino) window.location.href = destino;
        } catch (erro) {
            erroLogin.textContent = "Não foi possível verificar a senha. Abra a loja usando um servidor local.";
            console.error("Erro ao verificar login:", erro);
        } finally {
            if (botaoLogin) botaoLogin.disabled = false;
        }
    });
}
