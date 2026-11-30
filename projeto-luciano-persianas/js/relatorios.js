import * as storage from "./storage.js";
import * as utils from "./utils.js";

const seletorCliente = document.getElementById("seletor-cliente");
const buscaCliente = document.getElementById("busca-cliente");
const buscaPedido = document.getElementById("busca-pedido");
const CLIENTES_POR_PAGINA = 10;
let paginaAtual = 1;
let colunaOrdenacao = "nome";
let ordemCrescente = true;

const sessaoAdmin = storage.obter("sessao");
const temPermissao = sessaoAdmin && sessaoAdmin.perfil === "admin";

if (!temPermissao) {
    window.location.replace("login.html?aviso=acesso&retorno=relatorio.html");
} else if (seletorCliente && buscaCliente && buscaPedido) {
    iniciarRelatorios();
}

function iniciarRelatorios() {
    document.getElementById("btn-pesquisar-clientes").addEventListener("click", mostrarClientes);
    document.getElementById("btn-pesquisar-vendas").addEventListener("click", mostrarPedidos);
    document.getElementById("limpar-filtros-pedidos").addEventListener("click", limparFiltrosPedidos);
    document.getElementById("imprimir-relatorio").addEventListener("click", () => window.print());
    document.getElementById("fechar-modal-pedido").addEventListener("click", () => document.getElementById("modal-pedido").close());
    document.getElementById("salvar-status-pedido").addEventListener("click", salvarStatusPedido);
    iniciarCamposPedido();
    document.getElementById("exportar-clientes").addEventListener("click", exportarClientes);
    document.getElementById("exportar-pedidos").addEventListener("click", exportarPedidos);
    document.getElementById("pagina-anterior").addEventListener("click", () => mudarPagina(-1));
    document.getElementById("pagina-proxima").addEventListener("click", () => mudarPagina(1));
    document.querySelectorAll(".ordenar-clientes").forEach(botao => {
        botao.addEventListener("click", () => ordenarClientes(botao.dataset.coluna));
    });
    buscaCliente.addEventListener("input", mostrarClientes);
    buscaPedido.addEventListener("input", mostrarPedidos);
    seletorCliente.addEventListener("change", mostrarClientes);

    mostrarClientes();
    mostrarPedidos();
    mostrarIndicadores();
    mostrarMensagens();
    const admin = (storage.obter("clientes") || []).find(cliente => cliente.id === sessaoAdmin.id);
    const rodape = document.querySelector("footer");
    const emissao = document.createElement("p");
    emissao.className = "dados-impressao";
    emissao.textContent = `Emitido em ${new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date())} por ${admin ? admin.nome : "Administrador"}.`;
    rodape.prepend(emissao);
}

function obterClientesFiltrados() {
    const termo = utils.normalizarTexto(buscaCliente.value.trim());
    const campo = seletorCliente.value;
    const clientes = (storage.obter("clientes") || []).filter(cliente => cliente.perfil === "cliente");

    const resultado = clientes.filter(cliente => {
        let valor = String(cliente[campo] || "");
        let busca = termo;
        if (campo === "cpf") {
            valor = valor.replace(/\D/g, "");
            busca = busca.replace(/\D/g, "");
        } else {
            valor = utils.normalizarTexto(valor);
        }
        return valor.includes(busca);
    });

    resultado.sort((a, b) => {
        const valorA = String(a[colunaOrdenacao] || "");
        const valorB = String(b[colunaOrdenacao] || "");
        const comparacao = valorA.localeCompare(valorB, "pt-BR", { sensitivity: "base" });
        return ordemCrescente ? comparacao : -comparacao;
    });
    return resultado;
}

function mostrarClientes() {
    const tabela = document.getElementById("lista-clientes");
    const resultado = obterClientesFiltrados();
    const todosClientes = (storage.obter("clientes") || []).filter(cliente => cliente.perfil === "cliente");
    const totalPaginas = Math.max(1, Math.ceil(resultado.length / CLIENTES_POR_PAGINA));
    paginaAtual = Math.min(paginaAtual, totalPaginas);
    const inicio = (paginaAtual - 1) * CLIENTES_POR_PAGINA;
    const clientesDaPagina = resultado.slice(inicio, inicio + CLIENTES_POR_PAGINA);

    tabela.replaceChildren();
    document.getElementById("total-clientes").textContent = `Exibindo ${resultado.length} de ${todosClientes.length} clientes.`;
    atualizarPaginacao(totalPaginas);
    atualizarCabecalhoOrdenacao();

    if (resultado.length === 0) {
        adicionarLinhaVazia(tabela, 6, "Nenhum cliente encontrado.");
        return;
    }

    for (const cliente of clientesDaPagina) {
        const linha = document.createElement("tr");
        adicionarCelulaCliente(linha, cliente.id, "ID");
        adicionarCelulaCliente(linha, cliente.nome, "Nome");
        adicionarCelulaCliente(linha, cliente.cpf, "CPF");
        adicionarCelulaCliente(linha, cliente.email, "E-mail");
        adicionarCelula(linha, cliente.bloqueado ? "Bloqueado" : "Ativo", "Status");

        const celulaAcao = document.createElement("td");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "botao-bloqueio";
        botao.textContent = cliente.bloqueado ? "Desbloquear" : "Bloquear";
        botao.addEventListener("click", () => alternarBloqueio(cliente.id));
        celulaAcao.dataset.label = "Ação";
        celulaAcao.append(botao);
        linha.append(celulaAcao);
        tabela.append(linha);
    }
}

function ordenarClientes(coluna) {
    if (colunaOrdenacao === coluna) {
        ordemCrescente = !ordemCrescente;
    } else {
        colunaOrdenacao = coluna;
        ordemCrescente = true;
    }
    paginaAtual = 1;
    mostrarClientes();
}

function mudarPagina(mudanca) {
    paginaAtual += mudanca;
    mostrarClientes();
}

function atualizarPaginacao(totalPaginas) {
    document.getElementById("texto-pagina-clientes").textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    document.getElementById("pagina-anterior").disabled = paginaAtual === 1;
    document.getElementById("pagina-proxima").disabled = paginaAtual === totalPaginas;
}

function atualizarCabecalhoOrdenacao() {
    document.querySelectorAll(".ordenar-clientes").forEach(botao => {
        const coluna = botao.dataset.coluna;
        const cabecalho = botao.closest("th");
        if (coluna !== colunaOrdenacao) {
            cabecalho.setAttribute("aria-sort", "none");
            return;
        }
        cabecalho.setAttribute("aria-sort", ordemCrescente ? "ascending" : "descending");
    });
}

function alternarBloqueio(idCliente) {
    const clientes = storage.obter("clientes") || [];
    const cliente = clientes.find(item => item.id === idCliente);
    if (!cliente) return;

    cliente.bloqueado = !cliente.bloqueado;
    storage.salvar("clientes", clientes);
    mostrarClientes();
}

let pedidoEmEdicao = null;

function iniciarCamposPedido() {
    for (const id of ["busca-pedido", "filtro-data-inicio", "filtro-data-fim", "filtro-valor-min", "filtro-valor-max", "filtro-produto"]) {
        document.getElementById(id).addEventListener("input", mostrarPedidos);
    }
}

function limparFiltrosPedidos() {
    for (const id of ["busca-pedido", "filtro-data-inicio", "filtro-data-fim", "filtro-valor-min", "filtro-valor-max", "filtro-produto"]) document.getElementById(id).value = "";
    mostrarPedidos();
}

function obterPedidosFiltrados() {
    const termo = utils.normalizarTexto(document.getElementById("busca-pedido").value.trim());
    const produtoBuscado = utils.normalizarTexto(document.getElementById("filtro-produto").value.trim());
    const dataInicio = document.getElementById("filtro-data-inicio").value;
    const dataFim = document.getElementById("filtro-data-fim").value;
    const valorMinimo = document.getElementById("filtro-valor-min").value;
    const valorMaximo = document.getElementById("filtro-valor-max").value;
    return (storage.obter("compras") || []).filter(compra => {
        const combinaTexto = !termo || utils.normalizarTexto(`${compra.id} ${compra.cliente.nome} ${compra.cliente.email}`).includes(termo);
        const dataPedido = compra.data.slice(0, 10);
        const combinaDatas = (!dataInicio || dataPedido >= dataInicio) && (!dataFim || dataPedido <= dataFim);
        const combinaValores = (!valorMinimo || compra.total >= Number(valorMinimo)) && (!valorMaximo || compra.total <= Number(valorMaximo));
        const nomes = utils.normalizarTexto(compra.itens.map(item => item.nome).join(" "));
        return combinaTexto && combinaDatas && combinaValores && (!produtoBuscado || nomes.includes(produtoBuscado));
    });
}

function mostrarPedidos() {
    const tabela = document.getElementById("lista-pedidos");
    const resultado = obterPedidosFiltrados();
    tabela.replaceChildren();
    const soma = resultado.reduce((total, compra) => total + compra.total, 0);
    document.getElementById("total-pedidos").textContent = `${resultado.length} pedidos — total dos resultados: ${utils.formatarMoeda(soma)}`;
    if (resultado.length === 0) {
        adicionarLinhaVazia(tabela, 7, "Nenhum pedido encontrado.");
        return;
    }
    const formatador = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
    for (const compra of resultado) {
        const linha = document.createElement("tr");
        adicionarCelula(linha, compra.id, "Pedido");
        adicionarCelula(linha, compra.cliente.nome, "Cliente");
        adicionarCelula(linha, compra.itens.map(item => item.nome).join(", "), "Produtos");
        adicionarCelula(linha, formatador.format(new Date(compra.data)), "Data");
        adicionarCelula(linha, utils.formatarMoeda(compra.total), "Total");
        adicionarCelula(linha, compra.status, "Status");
        const celula = document.createElement("td");
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = "Ver / alterar";
        botao.addEventListener("click", () => abrirPedido(compra.id));
        celula.append(botao);
        linha.append(celula);
        tabela.append(linha);
    }
}

function abrirPedido(id) {
    pedidoEmEdicao = id;
    const compra = (storage.obter("compras") || []).find(item => item.id === id);
    const detalhes = document.getElementById("detalhes-pedido");
    detalhes.replaceChildren();
    const lista = document.createElement("ul");
    for (const item of compra.itens) {
        const linha = document.createElement("li");
        linha.textContent = `${item.nome} — ${item.quantidade} × ${utils.formatarMoeda(item.precoUnitario)}`;
        lista.append(linha);
    }
    const endereco = compra.endereco ? `${compra.endereco.rua}, ${compra.endereco.numero}` : "Endereço não informado";
    const resumo = document.createElement("p");
    resumo.textContent = `Cliente: ${compra.cliente.nome} (${compra.cliente.email}) | Total: ${utils.formatarMoeda(compra.total)} | Entrega: ${endereco} - CEP ${compra.cep || "não informado"}`;
    detalhes.append(resumo, lista);
    document.getElementById("status-pedido").value = compra.status;
    document.getElementById("erro-status-pedido").textContent = "";
    document.getElementById("modal-pedido").showModal();
}

function salvarStatusPedido() {
    const compras = storage.obter("compras") || [];
    const compra = compras.find(item => item.id === pedidoEmEdicao);
    if (!compra) return;
    const novoStatus = document.getElementById("status-pedido").value;
    if (novoStatus === "Cancelado" && compra.status !== "Cancelado") {
        const produtos = storage.obter("produtos") || [];
        for (const item of compra.itens) {
            const produto = produtos.find(registro => registro.id === item.id);
            if (produto) produto.estoque += item.quantidade;
        }
        storage.salvar("produtos", produtos);
    } else if (compra.status === "Cancelado" && novoStatus !== "Cancelado") {
        document.getElementById("erro-status-pedido").textContent = "Um pedido cancelado não pode ser reaberto.";
        return;
    }
    compra.status = novoStatus;
    storage.salvar("compras", compras);
    document.getElementById("modal-pedido").close();
    mostrarPedidos(); mostrarIndicadores();
}

function mostrarIndicadores() {
    const clientes = (storage.obter("clientes") || []).filter(cliente => cliente.perfil === "cliente");
    const todasCompras = storage.obter("compras") || [];
    const compras = todasCompras.filter(compra => compra.status !== "Cancelado");
    const faturamento = compras.reduce((total, compra) => total + compra.total, 0);
    const media = compras.length ? faturamento / compras.length : 0;
    document.getElementById("indicadores-relatorio").textContent = `Clientes: ${clientes.length} | Compras: ${todasCompras.length} | Faturamento: ${utils.formatarMoeda(faturamento)} | Ticket médio: ${utils.formatarMoeda(media)}`;
    const quantidadePorProduto = {};
    for (const compra of compras) {
        for (const item of compra.itens) {
            if (!quantidadePorProduto[item.nome]) quantidadePorProduto[item.nome] = 0;
            quantidadePorProduto[item.nome] += item.quantidade;
        }
    }
    const produtosOrdenados = Object.keys(quantidadePorProduto).sort((nomeA, nomeB) => quantidadePorProduto[nomeB] - quantidadePorProduto[nomeA]);
    const lista = document.getElementById("produtos-mais-vendidos");
    lista.replaceChildren();
    for (const nome of produtosOrdenados.slice(0, 5)) {
        const itemLista = document.createElement("li");
        itemLista.textContent = `${nome}: ${quantidadePorProduto[nome]} vendidos`;
        lista.append(itemLista);
    }
    desenharGrafico(compras);
}

function desenharGrafico(compras) {
    const canvas = document.getElementById("grafico-vendas");
    const contexto = canvas.getContext("2d");
    contexto.clearRect(0, 0, canvas.width, canvas.height);
    const dias = [];
    for (let diasAtras = 6; diasAtras >= 0; diasAtras -= 1) { const dia = new Date(); dia.setDate(dia.getDate() - diasAtras); dias.push(dia.toISOString().slice(0, 10)); }
    const valores = dias.map(dia => compras.filter(compra => compra.data.slice(0, 10) === dia).reduce((soma, compra) => soma + compra.total, 0));
    let maiorValor = 1;
    for (const valor of valores) if (valor > maiorValor) maiorValor = valor;
    const largura = canvas.width / dias.length;
    contexto.fillStyle = "#527b68";
    contexto.font = "12px sans-serif";
    for (let indice = 0; indice < valores.length; indice += 1) {
        const altura = (valores[indice] / maiorValor) * 190;
        contexto.fillRect(indice * largura + 18, 215 - altura, largura - 36, altura);
        contexto.fillText(dias[indice].slice(5), indice * largura + 10, 240);
    }
}

function mostrarMensagens() {
    const tabela = document.getElementById("lista-mensagens");
    const mensagens = storage.obter("mensagens") || [];
    tabela.replaceChildren();
    document.getElementById("total-mensagens").textContent = `${mensagens.filter(item => !item.lida).length} mensagens não lidas.`;
    if (!mensagens.length) { adicionarLinhaVazia(tabela, 6, "Nenhuma mensagem recebida."); return; }
    for (const mensagem of mensagens) {
        const linha = document.createElement("tr");
        adicionarCelula(linha, new Intl.DateTimeFormat("pt-BR").format(new Date(mensagem.data)), "Data");
        adicionarCelula(linha, mensagem.nome, "Nome"); adicionarCelula(linha, mensagem.email, "E-mail"); adicionarCelula(linha, mensagem.texto, "Mensagem"); adicionarCelula(linha, mensagem.lida ? "Lida" : "Não lida", "Status");
        const acao = document.createElement("td");
        if (!mensagem.lida) { const botao = document.createElement("button"); botao.type = "button"; botao.textContent = "Marcar como lida"; botao.addEventListener("click", () => marcarMensagemLida(mensagem.id)); acao.append(botao); }
        linha.append(acao); tabela.append(linha);
    }
}

function marcarMensagemLida(id) {
    const mensagens = storage.obter("mensagens") || [];
    const mensagem = mensagens.find(item => item.id === id); if (!mensagem) return;
    mensagem.lida = true; storage.salvar("mensagens", mensagens); mostrarMensagens();
}

function adicionarCelulaCliente(linha, texto, campo) {
    texto = String(texto ?? "");
    const celula = document.createElement("td");
    const buscaPorCPF = seletorCliente.value === "cpf";
    const colunaPesquisada = seletorCliente.value === campo.toLowerCase();
    const termo = buscaPorCPF
        ? buscaCliente.value.replace(/\D/g, "")
        : utils.normalizarTexto(buscaCliente.value.trim());
    let textoPesquisavel = "";
    const posicoesOriginais = [];

    for (let indice = 0; indice < texto.length; indice += 1) {
        const caractere = texto[indice];
        if (buscaPorCPF && !/\d/.test(caractere)) continue;

        const caractereNormalizado = buscaPorCPF ? caractere : utils.normalizarTexto(caractere);
        textoPesquisavel += caractereNormalizado;
        for (let letra = 0; letra < caractereNormalizado.length; letra += 1) {
            posicoesOriginais.push(indice);
        }
    }

    const inicioBusca = textoPesquisavel.indexOf(termo);
    if (!colunaPesquisada || !termo || inicioBusca < 0) {
        celula.textContent = texto;
    } else {
        const inicio = posicoesOriginais[inicioBusca];
        const fim = posicoesOriginais[inicioBusca + termo.length - 1] + 1;
        const destaque = document.createElement("mark");
        destaque.textContent = texto.slice(inicio, fim);
        celula.append(
            document.createTextNode(texto.slice(0, inicio)),
            destaque,
            document.createTextNode(texto.slice(fim))
        );
    }

    celula.dataset.label = campo;
    linha.append(celula);
}

function adicionarCelula(linha, texto, rotulo) {
    const celula = document.createElement("td");
    celula.dataset.label = rotulo;
    celula.textContent = texto || "";
    linha.append(celula);
}

function adicionarLinhaVazia(tabela, quantidadeColunas, texto) {
    const linha = document.createElement("tr");
    const celula = document.createElement("td");
    celula.colSpan = quantidadeColunas;
    celula.textContent = texto;
    linha.append(celula);
    tabela.append(linha);
}

function exportarClientes() {
    const clientes = obterClientesFiltrados();
    const linhas = clientes.map(cliente => [
        cliente.id,
        cliente.nome,
        cliente.cpf,
        cliente.email,
        cliente.bloqueado ? "Bloqueado" : "Ativo"
    ]);
    baixarCSV("clientes", ["ID", "Nome", "CPF", "E-mail", "Status"], linhas);
}

function exportarPedidos() {
    const pedidos = obterPedidosFiltrados();
    const linhas = pedidos.map(compra => [
        compra.id,
        compra.cliente.id,
        compra.cliente.nome,
        compra.cliente.email,
        compra.itens.map(item => `${item.nome} (${item.quantidade})`).join("; "),
        compra.subtotal,
        compra.desconto,
        compra.frete,
        compra.total,
        compra.pagamento,
        compra.data,
        compra.status
    ]);
    baixarCSV("pedidos", ["ID", "ID do cliente", "Cliente", "E-mail", "Produtos", "Subtotal", "Desconto", "Frete", "Total", "Pagamento", "Data", "Status"], linhas);
}

function baixarCSV(nomeArquivo, cabecalho, linhas) {
    const conteudo = [cabecalho, ...linhas]
        .map(linha => linha.map(escaparCampoCSV).join(","))
        .join("\r\n");
    const arquivo = new Blob(["\uFEFF", conteudo], { type: "text/csv;charset=utf-8" });
    const endereco = URL.createObjectURL(arquivo);
    const link = document.createElement("a");
    link.href = endereco;
    link.download = `${nomeArquivo}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(endereco), 1000);
    document.getElementById("mensagem-exportacao").textContent = `Arquivo ${nomeArquivo}.csv exportado.`;
}

function escaparCampoCSV(valor) {
    const texto = String(valor ?? "");
    return `"${texto.replace(/"/g, '""')}"`;
}
