import { produtos } from "./data/produtos.js";

const div_produtos = document.getElementById('galeria-produtos');

produtos.forEach(element => {
    const artigo = document.createElement('article');
    artigo.classList.add('cartao-produto');

    const titulo = document.createElement('h3');
    titulo.innerText = element.nome;
    
    artigo.appendChild(titulo);

    const figure = document.createElement('figure');
    const imagem = document.createElement('img');
    imagem.src = new URL(`../assets/images/${element.imagem}`, import.meta.url).href;;
    imagem.alt = `Imagem de ${element.nome}`;
    
    figure.appendChild(imagem);
    artigo.appendChild(figure);

    const descricao = document.createElement('p');
    descricao.innerText = element.descricao != null ? element.descricao : "";
    
    artigo.appendChild(descricao);

    const preco = document.createElement('p');
    preco.innerText = element.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) + " " + element.unidade;
    preco.classList.add('preco-produto');
    artigo.appendChild(preco);

    const botao = document.createElement('button');
    botao.innerText = "Adicionar no carrinho";

    artigo.appendChild(botao);
    div_produtos.appendChild(artigo);
});
