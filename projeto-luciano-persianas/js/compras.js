import { produtos } from "./data/produtos.js";
import * as storage from "./storage.js";
import * as utils from "./utils.js";
import { aplicarCupom, calcularTotal, limparCarrinho, obterItensComDetalhes, renderizarCarrinho } from "./carrinho.js";
import { calcularFrete } from "./frete.js";

const modalCheckout = document.getElementById("modal-checkout");
const botaoFinalizar = document.querySelector(".btn-compra");

if (modalCheckout && botaoFinalizar) iniciarCheckout();

function iniciarCheckout() {
    const campoCupom = document.getElementById("codigo-cupom");
    const campoCep = document.getElementById("cep-entrega");
    const campoEndereco = document.getElementById("endereco-entrega");
    const campoNumero = document.getElementById("numero-entrega");
    const campoPagamento = document.getElementById("forma-pagamento");
    const dadosCartao = document.getElementById("dados-cartao");
    const etapas = [...document.querySelectorAll(".etapa-compra")];
    let cupomAtual = null;
    let valorFrete = null;
    let etapaAtual = 1;

    botaoFinalizar.addEventListener("click", () => {
        const sessao = storage.obter("sessao");
        if (!sessao || sessao.perfil !== "cliente") {
            window.location.href = `login.html?aviso=acesso&retorno=${encodeURIComponent("loja.html")}`;
            return;
        }
        cupomAtual = null;
        valorFrete = null;
        etapaAtual = 1;
        campoCupom.value = "";
        campoCep.value = "";
        campoEndereco.value = "";
        campoNumero.value = "";
        campoPagamento.value = "pix";
        dadosCartao.hidden = true;
        limparMensagem("mensagem-cupom");
        limparMensagem("mensagem-frete");
        limparMensagem("erro-checkout");
        document.getElementById("dados-checkout").hidden = false;
        document.getElementById("confirmacao-compra").hidden = true;
        atualizarResumo();
        mostrarEtapa();
        modalCheckout.showModal();
    });

    document.getElementById("fechar-checkout").addEventListener("click", () => modalCheckout.close());
    document.getElementById("fechar-confirmacao").addEventListener("click", () => modalCheckout.close());
    document.getElementById("aplicar-cupom").addEventListener("click", () => {
        const resultado = aplicarCupom(campoCupom.value, calcularTotal());
        const mensagem = document.getElementById("mensagem-cupom");
        mensagem.textContent = resultado.mensagem;
        mensagem.className = resultado.valido ? "mensagem-ok" : "mensagem-erro";
        cupomAtual = resultado.valido ? resultado : null;
        atualizarResumo();
    });
    document.getElementById("calcular-frete").addEventListener("click", () => {
        const mensagem = document.getElementById("mensagem-frete");
        try {
            valorFrete = calcularFrete(campoCep.value, calcularTotal());
            mensagem.textContent = `Frete calculado: ${utils.formatarMoeda(valorFrete)}.`;
            mensagem.className = "mensagem-ok";
        } catch (erro) {
            valorFrete = null;
            mensagem.textContent = erro.message;
            mensagem.className = "mensagem-erro";
        }
        atualizarResumo();
    });
    campoCep.addEventListener("input", () => {
        valorFrete = null;
        limparMensagem("mensagem-frete");
        atualizarResumo();
    });
    campoPagamento.addEventListener("change", () => {
        dadosCartao.hidden = campoPagamento.value !== "cartao";
        limparMensagem("erro-checkout");
    });
    document.getElementById("avancar-etapa").addEventListener("click", () => {
        if (!validarEtapa()) return;
        etapaAtual += 1;
        mostrarEtapa();
    });
    document.getElementById("voltar-etapa").addEventListener("click", () => {
        etapaAtual -= 1;
        mostrarEtapa();
        limparMensagem("erro-checkout");
    });
    document.getElementById("confirmar-compra").addEventListener("click", () => concluirCompra(cupomAtual, valorFrete, campoCep.value, campoPagamento.value));

    function mostrarEtapa() {
        for (const etapa of etapas) etapa.hidden = Number(etapa.dataset.etapa) !== etapaAtual;
        document.getElementById("etapa-checkout").textContent = `Etapa ${etapaAtual} de 3: ${["resumo do pedido", "endereço e entrega", "pagamento"][etapaAtual - 1]}`;
        document.getElementById("voltar-etapa").hidden = etapaAtual === 1;
        document.getElementById("avancar-etapa").hidden = etapaAtual === 3;
        document.getElementById("confirmar-compra").hidden = etapaAtual !== 3;
    }

    function validarEtapa() {
        const erro = document.getElementById("erro-checkout");
        erro.textContent = "";
        if (etapaAtual === 1 && obterItensComDetalhes().length === 0) {
            erro.textContent = "Seu carrinho está vazio.";
            return false;
        }
        if (etapaAtual === 2 && (!campoEndereco.value.trim() || !campoNumero.value.trim() || valorFrete === null || !/^[0-9]{5}-?[0-9]{3}$/.test(campoCep.value))) {
            erro.textContent = "Informe rua, número, CEP válido e calcule o frete antes de continuar.";
            if (!campoEndereco.value.trim()) campoEndereco.focus(); else if (!campoNumero.value.trim()) campoNumero.focus(); else campoCep.focus();
            return false;
        }
        return true;
    }

    function atualizarResumo() {
        const lista = document.getElementById("resumo-itens");
        lista.replaceChildren();
        for (const linha of obterItensComDetalhes()) {
            const item = document.createElement("li");
            item.textContent = `${linha.produto.nome} — ${linha.item.quantidade} × ${utils.formatarMoeda(linha.produto.preco)}`;
            lista.append(item);
        }
        const subtotal = calcularTotal();
        const desconto = cupomAtual && cupomAtual.tipo !== "frete-gratis" ? cupomAtual.desconto : 0;
        const freteFinal = cupomAtual && cupomAtual.tipo === "frete-gratis" ? 0 : (valorFrete || 0);
        document.getElementById("subtotal-checkout").textContent = utils.formatarMoeda(subtotal);
        document.getElementById("frete-checkout").textContent = valorFrete === null ? "Calcule o frete" : utils.formatarMoeda(freteFinal);
        document.getElementById("desconto-checkout").textContent = utils.formatarMoeda(desconto);
        document.getElementById("total-checkout").textContent = utils.formatarMoeda(Math.max(0, subtotal - desconto + freteFinal));
    }
}

function limparMensagem(id) {
    const mensagem = document.getElementById(id);
    mensagem.textContent = "";
    mensagem.className = "";
}

function validarCartao() {
    const numero = document.getElementById("numero-cartao").value.replace(/\D/g, "");
    const validade = document.getElementById("validade-cartao").value.trim();
    const cvv = document.getElementById("cvv-cartao").value.trim();
    const partesValidade = validade.match(/^(\d{2})\/(\d{2})$/);
    if (numero.length < 13 || numero.length > 19 || !utils.validarLuhn(numero)) return { valido: false, mensagem: "Confira o número do cartão." };
    if (!partesValidade) return { valido: false, mensagem: "Informe a validade no formato MM/AA." };
    const mes = Number(partesValidade[1]);
    const ano = 2000 + Number(partesValidade[2]);
    if (mes < 1 || mes > 12 || new Date(ano, mes, 0, 23, 59, 59) < new Date()) return { valido: false, mensagem: "O cartão está vencido ou a validade é inválida." };
    if (!/^\d{3,4}$/.test(cvv)) return { valido: false, mensagem: "Informe um CVV com 3 ou 4 números." };
    return { valido: true, ultimosDigitos: numero.slice(-4) };
}

function concluirCompra(cupom, frete, cep, pagamento) {
    const erro = document.getElementById("erro-checkout");
    erro.textContent = "";
    const sessao = storage.obter("sessao");
    if (!sessao || sessao.perfil !== "cliente") {
        erro.textContent = "Entre novamente para confirmar o pedido.";
        return;
    }
    if (!/^[0-9]{5}-?[0-9]{3}$/.test(cep) || frete === null) {
        erro.textContent = "Informe um CEP válido e calcule o frete.";
        return;
    }
    let dadosCartao = null;
    if (pagamento === "cartao") {
        dadosCartao = validarCartao();
        if (!dadosCartao.valido) { erro.textContent = dadosCartao.mensagem; return; }
    }
    const itensCarrinho = obterItensComDetalhes();
    if (itensCarrinho.length === 0) { erro.textContent = "Seu carrinho está vazio."; return; }
    const produtosSalvos = storage.obter("produtos");
    const listaProdutos = Array.isArray(produtosSalvos) ? produtosSalvos : produtos;
    for (const linha of itensCarrinho) {
        const produtoAtual = listaProdutos.find(produto => produto.id === linha.item.id);
        if (!produtoAtual || produtoAtual.estoque < linha.item.quantidade) {
            erro.textContent = `Estoque insuficiente para ${linha.produto.nome}. Atualize o carrinho e tente novamente.`;
            return;
        }
    }
    const subtotal = calcularTotal();
    const desconto = cupom && cupom.tipo !== "frete-gratis" ? cupom.desconto : 0;
    const freteFinal = cupom && cupom.tipo === "frete-gratis" ? 0 : frete;
    for (const linha of itensCarrinho) listaProdutos.find(produto => produto.id === linha.item.id).estoque -= linha.item.quantidade;
    storage.salvar("produtos", listaProdutos);
    const compras = storage.obter("compras") || [];
    const contadores = storage.obterContadores();
    const numeroPedido = `CP${String(contadores.compras).padStart(3, "0")}`;
    const cliente = (storage.obter("clientes") || []).find(item => item.id === sessao.id);
    compras.push({
        id: numeroPedido,
        cliente: { id: sessao.id, nome: cliente.nome, email: cliente.email },
        itens: itensCarrinho.map(linha => ({ id: linha.item.id, nome: linha.produto.nome, precoUnitario: linha.produto.preco, quantidade: linha.item.quantidade })),
        subtotal: subtotal, desconto: desconto, frete: freteFinal, total: Math.max(0, subtotal - desconto + freteFinal),
        endereco: { rua: document.getElementById("endereco-entrega").value.trim(), numero: document.getElementById("numero-entrega").value.trim() },
        cep: cep.replace(/\D/g, ""), pagamento: pagamento, cartaoFinal: dadosCartao ? dadosCartao.ultimosDigitos : null,
        data: new Date().toISOString(), status: pagamento === "boleto" ? "Aguardando pagamento" : "Pago"
    });
    contadores.compras += 1;
    storage.salvar("compras", compras);
    storage.salvar("contadores", contadores);
    limparCarrinho();
    document.getElementById("dados-checkout").hidden = true;
    document.getElementById("confirmacao-compra").hidden = false;
    document.getElementById("numero-pedido").textContent = numeroPedido;
    renderizarCarrinho();
}
