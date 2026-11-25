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

    if(telefone.length == 3){
        telefone = telefone.replace(/(\d{2})/, "($1) ");
        return event.target.value = telefone;
    }

    if(telefone.length == 7){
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