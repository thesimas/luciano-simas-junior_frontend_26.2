# Projeto Loja Virtual - **Luciano Persianas**

> Projeto da disciplina de Front-End sob a orientação dos Professores Pedro Camara, Ana Scharf e Cleber Joerge Amaral (IFSC). 
> 
> **Contexto da Loja Virtual:** A empresa do meu pai, **Luciano Persianas** não possui nenhum site e como a disciplina de Front-End 1 solicita fazer uma loja virtual, decidi fazer esse projeto sobre uma empresa real. Meu pai é um profissional autônomo nesse ramo de persianas e ele é representante comercial de uma fabricante de persianas da Grande Florianópolis.

## Requisitos do Projeto

Este projeto foi desenvolvido seguindo estritamente as regras do edital (Projeto 1 - HTML e CSS). As principais especificações incluem:

* **Tecnologias:** Uso exclusivo de **HTML5 e CSS3**.
* **Sem Frameworks**
* **Estilização e Layout:** Uso de variavéis CSS para as cores do projeto, Flexbox e CSS Grid.
* **Responsividade:**
  * Desktop: `> 1024px`
  * Tablet: `≥ 768px` e `≤ 1024px`
  * Smartphone: `≤ 320px`

### Para mais detalhes: [PDF com os requisitos do projeto](requisitos.pdf)

## Estrutura de Páginas

O sistema é composto por 6 páginas navegáveis, conforme o escopo do projeto:

* **`index.html`:** Página inicial - Contém uma galeria de produtos, seção com uma logo, campo de texto contando sobre a empresa e uma seção de contato com informações de endereço.
* **`cadastro.html`:** Formulário de registro de novos clientes.
* **`login.html`:** Tela de autenticação com campos de e-mail e senha.
* **`perfil.html`:** Área restrita do cliente contendo o formulário de edição de dados cadastrais e a tabela demonstrativa de "Meus Pedidos".
* **`loja.html`:** O catálogo principal de produtos, equipado com filtros visuais e barra de busca. Ao lado, encontra-se o carrinho de compras com botão de Finalizar Compra.
* **`relatorio.html`:** Área administrativa. Conta com cabeçalho e rodapé distintos do resto do site, formulários de busca integrados e tabelas com os relatórios de Vendas e de Clientes.

## Como visualizar o Alerta de "Compra Finalizada"?
Para simular o comportamento de uma compra realizada, existe uma mensagem de confirmação com o número do pedido oculta na página
[Loja.html](projeto-luciano-persianas/pages/loja.html). 
* **Para visualizar:** Abra o arquivo [Loja.html](projeto-luciano-persianas/pages/loja.html), procure a `div` com a mensagem de confirmação (geralmente abaixo do carrinho) e **remova o atributo `hidden`** da tag.

## Validação W3C
O código fonte (HTML) foi submetido ao validador do W3C sem apresentar erros. Os *prints* comprovando as validações encontram-se nesta **[pasta](projeto-luciano-persianas/assets/validacao)**.

##  Licença

Este projeto está sob a licença [MIT](https://opensource.org/licenses/MIT). 

Copyright (c) 2026 Luciano Simas Junior

## Etapa 1: armazenamento e acesso

Execute o projeto por um servidor local (por exemplo, a extensão Live Server do VS Code ou `python -m http.server` na pasta raiz). Os módulos ES e a API de hash de senha exigem um contexto local seguro; não abra as páginas diretamente como `file://`.

A conta administradora inicial é criada automaticamente quando a página de login ou cadastro é aberta:

- E-mail: `admin@lucianopersianas.com`
- Senha: `PersianasAdmin2026!`

As senhas dos novos clientes e da conta administradora são armazenadas como hash SHA-256 com salt aleatório individual. A camada `js/storage.js` concentra as chaves: `loja:clientes`, `loja:produtos`, `loja:carrinho`, `loja:sessao`, `loja:contadores`, `loja:tema`, `loja:bloqueioLogin`, `loja:compras` e `loja:mensagens`. O login bloqueia novas tentativas por 60 segundos após três erros. Sessões expiram após 30 minutos de inatividade. Os carrinhos ficam separados por conta; o carrinho de visitante é combinado ao de um cliente quando ele entra. A página da loja inclui checkout simulado com cupons, cálculo de frete por CEP, Pix, boleto ou cartão e histórico de pedidos no perfil. O perfil também mostra os dados do cliente e permite excluir a conta, mantendo o histórico. A área administrativa lista clientes e pedidos e permite bloquear ou desbloquear clientes. O botão de tema está disponível em todas as páginas e inicia no tema claro.

Cupons disponíveis: `DESCONTO10` (10% acima de R$ 100), `DESCONTO50` (R$ 50 acima de R$ 200) e `FRETEGRATIS` (frete grátis acima de R$ 150). Os três são válidos até 30/06/2027. O frete é grátis para compras acima de R$ 500; nos demais pedidos, ele é simulado pelo prefixo do CEP (Sul: R$ 15, Sudeste: R$ 20, Centro-Oeste: R$ 25, Nordeste: R$ 35 e Norte: R$ 40).


## Perfil e relatórios

O perfil permite atualizar nome, e-mail, telefone e CPF. Para alterar a senha, informe a senha atual e a nova senha. A exclusão da conta preserva os pedidos registrados. Na área administrativa, os clientes podem ser pesquisados, ordenados, paginados e bloqueados/desbloqueados; os clientes e pedidos filtrados podem ser exportados em CSV.

## Funcionalidades e como demonstrar

Na página inicial e na loja, o catálogo é criado a partir do módulo `projeto-luciano-persianas/js/data/produtos.js`. Na loja, os detalhes abrem em uma janela de diálogo e o carrinho controla a quantidade pelo estoque. Para demonstrar o checkout, entre com uma conta de cliente, adicione um produto, aplique opcionalmente um cupom e avance pelas etapas de resumo, endereço/entrega (rua, número e CEP) e pagamento. A compra salva uma cópia dos dados do cliente e dos preços, baixa o estoque e aparece em “Meus pedidos”. O cartão é validado e somente seus quatro últimos dígitos são armazenados.

A área administrativa apresenta clientes, mensagens de contato, painel de indicadores e vendas. É possível combinar busca textual, intervalo de datas, faixa de valores e produto; ver o pedido e alterar seu status. Cancelar devolve as quantidades ao estoque uma vez. Os resultados filtrados podem ser exportados em CSV ou impressos/salvos como PDF. Mensagens recebidas podem ser marcadas como lidas.

O roteiro de verificações manuais está em [TESTES.md](TESTES.md). Os testes executados em navegador local e os itens que ainda precisam de validação complementar estão registrados no próprio roteiro.

### Organização dos dados

- `projeto-luciano-persianas/js/storage.js`: leitura e gravação JSON no localStorage.
- `js/auth.js` e `js/clientes.js`: conta, autenticação e perfil.
- `js/produtos.js`, `js/filtros.js` e `js/data/produtos.js`: catálogo e filtros.
- `js/carrinho.js` e `js/frete.js`: carrinhos por conta, cupons e frete simulado.
- `js/compras.js`: etapas de checkout, validação, pedido e baixa de estoque.
- `js/relatorios.js`: administração, buscas combinadas, indicadores, mensagens e exportação.
- `js/ui.js`: menu, tema e feedback visual.

Os dados são uma simulação local por navegador. Limpar os dados do navegador remove as contas, pedidos e demais registros armazenados.
