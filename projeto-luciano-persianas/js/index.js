import { produtos } from "./data/produtos.js";
import { renderizarGaleria } from "./produtos.js";
import { adicionarItem } from "./carrinho.js";
import * as storage from "./storage.js";

const galeriaProdutos = document.getElementById("galeria-produtos");

/** Na página inicial, o botão apenas coloca o produto no carrinho. */
function adicionarAoCarrinho(produto) {
    adicionarItem(produto.id);
}

renderizarGaleria(produtos, galeriaProdutos, adicionarAoCarrinho, mostrarDetalhesProduto);

const formularioContato = document.getElementById("form-contato");
if (formularioContato) {
    formularioContato.addEventListener("submit", evento => {
        evento.preventDefault();
        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const texto = document.getElementById("mensagem").value.trim();
        const retorno = document.getElementById("retorno-contato");
        if (nome.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || texto.length < 10) {
            retorno.textContent = "Preencha nome, e-mail válido e mensagem com pelo menos 10 caracteres.";
            retorno.className = "mensagem-erro";
            return;
        }
        const mensagens = storage.obter("mensagens") || [];
        mensagens.push({ id: `MSG${Date.now()}`, nome, email, texto, data: new Date().toISOString(), lida: false });
        storage.salvar("mensagens", mensagens);
        formularioContato.reset();
        retorno.textContent = "Mensagem enviada. Obrigado pelo contato!";
        retorno.className = "mensagem-ok";
    });
}

function mostrarDetalhesProduto(produto) {
    const modal = document.getElementById("modal-produto-inicial");
    document.getElementById("titulo-produto-inicial").textContent = produto.nome;
    const imagem = document.getElementById("imagem-produto-inicial");
    imagem.src = new URL(`../assets/images/${produto.imagem}`, import.meta.url).href;
    imagem.alt = `Imagem de ${produto.nome}`;
    document.getElementById("descricao-produto-inicial").textContent = produto.descricao;
    document.getElementById("preco-produto-inicial").textContent = produto.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    document.getElementById("estoque-produto-inicial").textContent = produto.estoque;
    modal.showModal();
}
document.getElementById("fechar-produto-inicial").addEventListener("click", () => document.getElementById("modal-produto-inicial").close());
