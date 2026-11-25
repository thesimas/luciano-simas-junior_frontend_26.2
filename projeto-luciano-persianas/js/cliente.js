import { mascaraCPF, mascaraTelefone, medidorForcaSenha } from "./utils.js";

const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");
const inputCPF = document.getElementById("cpf");
const inputTelefone = document.getElementById("telefone");
const inputSenha = document.getElementById("senha");
const inputConfirmarSenha = document.getElementById("confirmar-senha");

if(inputConfirmarSenha){
    inputConfirmarSenha.addEventListener("input", event => {
        event.preventDefault();
        const senha = document.getElementById("senha");
        const confirmarSenha = document.getElementById("confirmar-senha");

        validarSenha(senha, confirmarSenha);
    });
}

if(inputSenha){
    inputSenha.addEventListener("input", event => {
        medidorForcaSenha(event);
    });
}

if(inputTelefone){
    inputTelefone.addEventListener("input", event => {
        mascaraTelefone(event);
    });
}

if(inputCPF){
    inputCPF.addEventListener("input", event => {
        mascaraCPF(event);
    });
}

if(formularioCadastro){
    formularioCadastro.addEventListener('submit', evento => {
        evento.preventDefault();

        const nome = document.getElementById("nome");
        const email = document.getElementById("email");
        const cpf = document.getElementById("cpf");
        const senha = document.getElementById("senha");
        const confirmarSenha = document.getElementById("confirmar-senha");
        const telefone = document.getElementById("telefone");
        let msgTelefone = document.getElementById('erro-telefone');
        let msgNome = document.getElementById('erro-nome');
        let msgEmail = document.getElementById('erro-email');
        let msgSenha = document.getElementById('erro-senha');
        
        if(!validarNome(nome.value)){
            nome.focus();
            return;
        }else{
            msgNome.innerHTML = "";
        }

        if(!validarEmail(email.value)){
            email.focus();
            return;
        }else{
            msgEmail.innerHTML = "";
        }

        if(!validarSenha(senha.value, confirmarSenha.value)){
            senha.focus();
            return;
        }else{
            msgSenha.innerHTML = "";
        }

        if(!validarTelefone(telefone.value)){
            telefone.focus();
            return;
        }else{
            msgTelefone.innerHTML = "";
        }

        const objetoUsuario = {
            perfil : "cliente",
            nome : nome,
            email : email,
            cpf : cpf,
            senha : senha
        }

        localStorage.setItem('dadosUsuario' , JSON.stringify(objetoUsuario));
        formularioCadastro.reset()
    });
}

if(formularioLogin){
    formularioLogin.addEventListener('submit', evento => {
        evento.preventDefault();

        const email = document.getElementById("email");
        const senha = document.getElementById("senha");
        const stringBanco = localStorage.getItem("dadosUsuario");
        const mensagem = document.getElementById('erro-login');

        if(stringBanco != null){
            const usuarioBanco = JSON.parse(stringBanco);

            if(email === usuarioBanco.email && senha === usuarioBanco.senha){
                mensagem.innerHTML = "";
                
                const usuarioLogado = {
                    nome : usuarioBanco.nome,
                    email : usuarioBanco.email,
                    cpf : usuarioBanco.cpf,
                    senha : usuarioBanco.senha
                }

                localStorage.setItem('usuarioLogado' , JSON.stringify(usuarioLogado));
                window.location.href = "loja.html";
            } else {
                mensagem.innerHTML = 'Email ou senha inválidos';
            }

        } else {
            mensagem.innerHTML = 'Email não cadastrado';
        }
    });
}

function validarCPF(cpf) {
}

function validarTelefone(telefone){
    let mensagem = document.getElementById('erro-telefone');
    if(telefone.length < 14){
        mensagem.innerHTML = "Informado o DDD e o 9 além do seu telefone"
        return false
    }
    return true;
}

function validarEmail(email) {
    let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let mensagem = document.getElementById('erro-email');
    if(!regex.test(email)){
        mensagem.innerHTML = "Email inválido"
        return false;
    }
    return true;
}

function validarSenha(senha, confirmarSenha) {
    let mensagem = document.getElementById('mensagem-texto');
    let fundo = document.getElementById('mensagem-erro');

    if(senha.length == 0 || confirmarSenha.length == 0){
        mensagem.innerText = "";
        fundo.className = "";
        return false;
    }

    if(senha == confirmarSenha){
        fundo.className = 'acerto';
        mensagem.innerText = "As senhas coincidem";
        
       return true;
    }else{
        fundo.className = 'erro';
        mensagem.innerText = "As senhas não coincidem";
        return false;
    }
}

function validarNome(nome) {
    let campoNome = document.getElementById('erro-nome');
    let sobreNome = nome.split(' ', 2)[1];

    if(nome.length < 3){
        campoNome.innerHTML = 'Nome deve ter no mínimo 3 caracteres';
        return false;
    }

    if(sobreNome === undefined){
        campoNome.innerHTML = 'Sobrenome deve ser informado!';
        return false;
    }
    
    if(sobreNome.length < 2){
        campoNome.innerHTML = 'Sobrenome deve ter no mínimo 2 caracteres';
        return false;
    }

    return true;
}