# Roteiro de testes manuais

Os casos foram executados no navegador em servidor local. Os itens marcados como parciais precisam de verificação complementar; o caso 24 encontrou uma falha de limite de data.

| # | Ação | Resultado esperado | Resultado obtido |
|---|---|---|---|
| 1 | Cadastrar com CPF inválido | O cadastro é recusado e o erro aparece junto ao campo CPF | Pendente |
| 2 | Cadastrar com e-mail já usado | O cadastro é recusado com mensagem no campo e-mail | Pendente |
| 3 | Cadastrar senha com menos de 8 caracteres | O cadastro é recusado e a força da senha é atualizada | Pendente |
| 4 | Cadastrar com confirmação de senha diferente | O formulário indica o campo inválido e mantém os dados preenchidos | Pendente |
| 5 | Atualizar perfil sem mudar nenhum dado | A tela informa que não há alterações a salvar | Pendente |
| 6 | Alterar senha sem informar a senha atual correta | A alteração é recusada | Pendente |
| 7 | Excluir conta pelo perfil | A caixa de diálogo solicita confirmação e os pedidos continuam registrados | Pendente |
| 8 | Errar senha três vezes no login | O acesso é bloqueado por 60 segundos e a contagem aparece | Pendente |
| 9 | Recarregar a tela durante bloqueio de login | O tempo de bloqueio continua ativo | Pendente |
| 10 | Abrir perfil sem entrar | A pessoa é encaminhada para o login | Pendente |
| 11 | Abrir relatórios como cliente | O acesso administrativo é recusado | Pendente |
| 12 | Entrar com cliente bloqueado | O acesso é recusado com mensagem | Pendente |
| 13 | Pesquisar catálogo sem resultados | A página informa que nenhum produto corresponde aos filtros | Pendente |
| 14 | Adicionar ao carrinho até exceder estoque | A quantidade não ultrapassa o estoque disponível | Pendente |
| 15 | Entrar em outra conta após adicionar produtos | O carrinho da outra conta aparece separado | Pendente |
| 16 | Fazer login depois de adicionar itens como visitante | Os itens do visitante são mesclados ao carrinho do cliente | Pendente |
| 17 | Aplicar cupom inválido ou abaixo do mínimo | É exibida mensagem clara e o desconto não é aplicado | Pendente |
| 18 | Informar CEP inválido no checkout | O frete não é calculado e o erro é exibido | Pendente |
| 19 | Avançar checkout sem rua, número ou frete | O checkout impede a mudança de etapa e indica o dado faltante | Passou parcialmente: impediu o avanço e mostrou a mensagem. Depois de preencher, a mensagem permaneceu até clicar em “Continuar”. |
| 20 | Usar cartão com número inválido, vencido ou CVV incompleto | A compra não é confirmada | Passou parcialmente: cartão sem número foi recusado; ao trocar para Pix, a mensagem de erro foi limpa. Validade vencida e CVV inválido não foram isolados. |
| 21 | Finalizar compra com estoque insuficiente | A compra não é registrada e não há baixa parcial no estoque | Pendente |
| 22 | Finalizar compra válida com cartão | Pedido é registrado, estoque baixado e só os quatro últimos dígitos são mantidos | Passou parcialmente: pedido Pix CP001 foi confirmado por R$ 285,00; validação de cartão e armazenamento dos últimos dígitos não foram exercitados até a compra. |
| 23 | Conferir histórico após compra | Pedido do cliente aparece em “Meus pedidos” com detalhes expansíveis | Passou: CP001 apareceu em “Meus pedidos” e os detalhes expansíveis mostraram produto e quantidade. |
| 24 | Filtrar vendas por cliente, datas, valores e produto | Os filtros são combinados e a soma considera apenas o resultado | Falhou no limite final: texto, produto e valor combinaram corretamente, mas pedido exibido em 29/11 não entrou com data final 29/11. Entrou ao usar 30/11; provável diferença entre data UTC salva e data local exibida. |
| 25 | Cancelar pedido no relatório | O status muda e o estoque dos itens é devolvido uma única vez | Passou parcialmente: pedido mudou para Cancelado e o estoque voltou a 10 unidades. Não repeti o cancelamento para verificar idempotência. |
| 26 | Exportar resultados filtrados | CSV baixa com acentos preservados, BOM e colunas escapadas | Passou parcialmente: botão mostrou “Arquivo pedidos.csv exportado.”; conteúdo, BOM e escape dos campos não foram inspecionados. |
| 27 | Imprimir relatório | A impressão mostra o cabeçalho e emissão com administrador e data/hora | Pendente |
| 28 | Enviar formulário de contato válido | Mensagem é salva e aparece na área administrativa como não lida | Pendente |
| 29 | Marcar mensagem como lida | O status é atualizado e a contagem de não lidas diminui | Pendente |
| 30 | Alternar tema em páginas diferentes e recarregar | O tema escolhido permanece salvo e o controle está disponível em cada página | Passou parcialmente: tema escuro foi aplicado e o botão mudou para “Ativar tema claro”; restaurei o tema claro. Persistência após recarregar não foi testada. |
| 31 | Abrir detalhes clicando no card do produto | O modal mostra as informações centralizadas e a quantidade | Passou: abriu pelo clique no card; nome, descrição, preço, estoque e seletor de quantidade foram exibidos. |
| 32 | Finalizar compra como visitante | A pessoa vai para o login com retorno à loja | Passou: foi encaminhada ao login com `retorno=loja.html`; o carrinho continuou disponível após autenticação. |
| 33 | Adicionar quantidade pelo modal de detalhes | O carrinho recebe a quantidade pedida sem ultrapassar o estoque | Passou: 2 unidades apareceram no carrinho, subtotal de R$ 300,00. |
| 34 | Fazer login como cliente e administrador | Cada conta autentica e recebe sua área conforme o perfil | Passou: ambas as contas entraram; o acesso administrador abriu relatórios. |
