const formularioLogin = document.getElementById("form-login");
const formularioCadastro = document.getElementById("form-cadastro");

if(formularioCadastro){
    formularioCadastro.addEventListener('submit', evento => {
        evento.preventDefault();

        const nome = document.getElementById("nome").value;
        const email = document.getElementById("email").value;
        const cpf = document.getElementById("cpf").value;
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmar-senha").value;

        if(senha === confirmarSenha){
                const objetoUsuario = {
                nome : nome,
                email : email,
                cpf : cpf,
                senha : senha
            }

            localStorage.setItem('dadosUsuario' , JSON.stringify(objetoUsuario));
            alert('Usuário Cadastrado');
        }else{
            alert('Senhas incorretas!');
        }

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
