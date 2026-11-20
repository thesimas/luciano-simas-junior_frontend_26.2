import { mascaraCPF, mascaraTelefone, medidorForcaSenha } from "./ultils.js";

const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");
const inputCPF = document.getElementById("cpf");
const inputTelefone = document.getElementById("telefone");
const inputSenha = document.getElementById("senha");
const inputConfirmarSenha = document.getElementById("confirmar-senha");

inputConfirmarSenha.addEventListener("input", event => {
    event.preventDefault();
    const senha = document.getElementById("senha").value;
    const confirmarSenha = document.getElementById("confirmar-senha").value;

    validarSenha(senha, confirmarSenha);
});

inputSenha.addEventListener("input", event => {
    medidorForcaSenha(event);
});

inputCPF.addEventListener("input", event => {
    mascaraCPF(event);
});

inputTelefone.addEventListener("input", event => {
    mascaraTelefone(event);
});

if(formularioCadastro){
    formularioCadastro.addEventListener('submit', evento => {
        evento.preventDefault();

        const nome = document.getElementById("nome").value;
        const email = document.getElementById("email").value;
        const cpf = document.getElementById("cpf").value;
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmar-senha").value;
        const telefone = document.getElementById("telefone").value;
        let msgTelefone = document.getElementById('erro-telefone');
        let msgNome = document.getElementById('erro-nome');
        let msgEmail = document.getElementById('erro-email');
        let msgSenha = document.getElementById('erro-email');

        if(!validarNome(nome)){
            nome.focus();
            return;
        }else{
            msgNome.innerHTML = "";
        }

        if(!validarEmail(email)){
            email.focus();
            return;
        }else{
            msgEmail.innerHTML = "";
        }

        if(!validarSenha(senha, confirmarSenha)){
            senha.focus();
            return;
        }else{
            msgSenha.innerHTML = "";
        }

        if(!validarTelefone(telefone)){
            telefone.focus();
            return;
        }else{
            msgTelefone.innerHTML = "";
        }

        const objetoUsuario = {
            nome : nome,
            email : email,
            cpf : cpf,
            senha : senha
        }

        localStorage.setItem('dadosUsuario' , JSON.stringify(objetoUsuario));
        alert('Usuário Cadastrado');

        formularioCadastro.reset()
    });
}

if(formularioLogin){
    formularioLogin.addEventListener('submit', evento => {
        evento.preventDefault();

        const email = document.getElementById("email").value;
        const senha = document.getElementById("senha").value;

        const stringBanco = localStorage.getItem("dadosUsuario");

        if(stringBanco != null){
            const usuarioBanco = JSON.parse(stringBanco);

            if(email === usuarioBanco.email && senha === usuarioBanco.senha){
                alert('Usuário Validado');
            } else {
                alert('Usuário Inválido');
            }

        } else {
            alert('Usuário não cadastrado');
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