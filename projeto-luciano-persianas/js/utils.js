export function mascaraCPF(event) {
    event.preventDefault();
    let cpf = event.target.value;
    cpf = cpf.replace(/\D/g, "");

    if(cpf.length == 4){
        cpf = cpf.replace(/(\d{3})/, "$1.");
        return event.target.value = cpf;
    }

    if(cpf.length == 7){
        cpf = cpf.replace(/(\d{3})(\d{3})/, "$1.$2.");
        return event.target.value = cpf;
    }

    if(cpf.length == 10){
        cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})/, "$1.$2.$3-");
        return event.target.value = cpf;
    }
}

export function mascaraTelefone(event) {
    event.preventDefault();
    let telefone = event.target.value;
    telefone = telefone.replace(/\D/g, "");

    if(telefone.length == 4){
        telefone = telefone.replace(/(\d{2})/, "($1) ");
        return event.target.value = telefone;
    }

    if(telefone.length == 8){
        telefone = telefone.replace(/(\d{2})(\d{5})/, "($1) $2-");
        return event.target.value = telefone;
    }
}

export function medidorForcaSenha(event) {
    const senha = event.target.value;
    const barra = document.getElementById("barra-senha");
    const texto = document.getElementById("texto-senha");
    
    if(senha.length < 4){
        barra.className = "";
        texto.textContent = "";
        return;
    }

    if(senha.length < 8){
        barra.className = "fraca";
        texto.textContent = "Senha Fraca";
    }

    if(senha.length >= 8 && /[0-9]/.test(senha)) {
        barra.className = "media";
        texto.textContent = "Senha Média";
    }
    
    if (senha.length >= 8 && /[0-9]/.test(senha) && /[A-Z]/.test(senha)) {
        barra.className = "forte";
        texto.textContent = "Senha Forte";
    }

}

export function validarCPF(cpf) {
}

export function validarTelefone(telefone){
    let mensagem = document.getElementById('erro-telefone');
    if(telefone.length < 14){
        mensagem.innerHTML = "Informado o DDD e o 9 além do seu telefone"
        return false
    }
    return true;
}

export function validarEmail(email) {
    let regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let mensagem = document.getElementById('erro-email');
    if(!regex.test(email)){
        mensagem.innerHTML = "Email inválido"
        return false;
    }
    return true;
}

export function validarSenha(senha, confirmarSenha) {
    let mensagem = document.getElementById('mensagem-texto');
    let fundo = document.getElementById('erro-confirmar-senha');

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

export function validarNome(nome) {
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