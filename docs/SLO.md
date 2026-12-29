# SLO e recuperação — IPTU Certo — simulador IPTU 2027 por cidade: desconto efetivo e boleto falso

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Encerramento gracioso (ESP-10, A187 em 28/12/2026)

Decisão fundamentada de ausência: este repo é aplicação estática local, sem API própria nem processo residente. Números
próprios conferidos nesta passada: 0 processos servidor de longa duração,
0 conexões aceitas para drenar, 7 arquivos em src/ e
10 workflows. Sem processo residente não há SIGTERM para
tratar nem conexão em andamento para concluir, por isso handler seria
código morto. Gatilho de revisão: ao nascer servidor, daemon, worker ou
transporte residente, o encerramento gracioso com parada de aceite,
drenagem e prazo declarado entra no mesmo commit que cria o processo,
com teste executável do sinal.

## Quando chamar uma pessoa (ESP-20, 2026-12-29)

Chamar uma pessoa pede três coisas juntas: urgência, uma ação que ela
possa fazer agora e impacto que o contribuinte veja. Aqui, o trio se
forma se o verificador aprovar um boleto falso como se fosse carnê
oficial, porque o pagamento vai para o golpista; se o simulador
prometer desconto ou prazo de uma cidade sem base conferida, levando
alguém a pagar menos e cair em multa; ou se a data de vencimento
exibida empurrar o pagamento para depois do prazo real. Oscilação de
captura, fila de CI e aviso de dependência sem exploração conhecida
não chamam ninguém: ficam em registro para a revisão seguinte, pois
alarme sem decisão possível treina todo mundo a ignorar alarme.
