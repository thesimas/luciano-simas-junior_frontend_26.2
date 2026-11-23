const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

if(usuarioLogado){
    const nome = document.getElementById('nome-cliente');
    nome.textContent = `Olá, ${usuarioLogado.nome}`;
}
