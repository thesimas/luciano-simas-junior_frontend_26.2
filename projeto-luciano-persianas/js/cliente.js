import * as utils from "./utils.js";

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

        utils.validarSenha(senha.value, confirmarSenha.value);
    });
}

if(inputSenha){
    inputSenha.addEventListener("input", event => {
        utils.medidorForcaSenha(event);
    });
}

if(inputTelefone){
    inputTelefone.addEventListener("input", event => {
        utils.mascaraTelefone(event);
    });
}

if(inputCPF){
    inputCPF.addEventListener("input", event => {
        utils.mascaraCPF(event);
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
        
        if(!utils.validarNome(nome.value)){
            nome.focus();
            return;
        }else{
            msgNome.innerHTML = "";
        }

        if(!utils.validarEmail(email.value)){
            email.focus();
            return;
        }else{
            msgEmail.innerHTML = "";
        }

        if(!utils.validarSenha(senha.value, confirmarSenha.value)){
            senha.focus();
            return;
        }else{
            msgSenha.innerHTML = "";
        }

        if(!utils.validarTelefone(telefone.value)){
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