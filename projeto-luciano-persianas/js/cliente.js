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

        if(!validarNome(nome)){
            nome.focus();
            return;
        }

        if(!validarEmail(email)){
            return;
        }

        if(!validarSenha(senha, confirmarSenha)){
            return;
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

function validarEmail(email) {
    let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!regex.test(email)){
        alert('Email inválido');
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

    let sobreNome = nome.split(' ', 2)[1];

    if(nome.length < 3){
        alert('Nome deve ter no mínimo 3 caracteres');
        return false;
    }

    if(sobreNome === undefined){
        alert('Sobrenome deve ser informado!');
        return false;
    }
    
    if(sobreNome.length < 2){
        alert('Sobrenome deve ter no mínimo 2 caracteres');
        return false;
    }

    return true;
}