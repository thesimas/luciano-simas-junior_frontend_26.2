const inputCPF = document.getElementById("cpf");
const inputTelefone = document.getElementById("telefone");
const inputSenha = document.getElementById("senha");

export function mascaraCPF(event) {
    event.preventDefault();
    let cpf = inputCPF.value;
    cpf = cpf.replace(/\D/g, "");

    if(cpf.length == 4){
        cpf = cpf.replace(/(\d{3})/, "$1.");
        return inputCPF.value = cpf;
    }

    if(cpf.length == 7){
        cpf = cpf.replace(/(\d{3})(\d{3})/, "$1.$2.");
        return inputCPF.value = cpf;
    }

    if(cpf.length == 10){
        cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})/, "$1.$2.$3-");
        return inputCPF.value = cpf;
    }
}

export function mascaraTelefone(event) {
    event.preventDefault();
    let telefone = inputTelefone.value;
    telefone = telefone.replace(/\D/g, "");

    if(telefone.length == 3){
        telefone = telefone.replace(/(\d{2})/, "($1) ");
        return inputTelefone.value = telefone;
    }

    if(telefone.length == 7){
        telefone = telefone.replace(/(\d{2})(\d{5})/, "($1) $2-");
        return inputTelefone.value = telefone;
    }
}

export function medidorForcaSenha(event) {
    const senha = inputSenha.value;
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