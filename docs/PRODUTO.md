# Produto: IPTU Certo: simulador IPTU 2027 por cidade: desconto efetivo e boleto falso

Simulador IPTU 2027 por cidade: desconto à vista de até 20%, desconto efetivo com taxas, cota única vs parcelas, vencimentos e alerta contra boleto falso no WhatsApp: PWA offline em pt-BR, tudo local.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): simulações de cota única contra parcelado concluídas com desconto efetivo entendido por cidade, definição registrada sem telemetria coletada hoje.

Oportunidades a partir da dor real:
- desconto anunciado incide só sobre o imposto e a taxa fica integral, sem o contribuinte perceber
- cada prefeitura tem data e condição próprias e o prazo da cota única passa
- boleto falso de IPTU chega por WhatsApp e até aparece no DDA do banco
- comparar cota única e parcelas sem custo efetivo leva a decisão no escuro

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| PWA offline por cidade separando imposto e taxas, com desconto efetivo e analisador de mensagem suspeita | adotada | ataca as duas dores no mesmo momento do carnê |
| calculadora genérica de desconto percentual único | descartada | esconde justamente o efeito das taxas integrais |
| consulta automática ao site de cada prefeitura | descartada por enquanto | sem fonte estável por cidade, prometeria dado que não confirma |
| alerta por cadastro com e-mail e telefone | descartada | exigiria dado pessoal para função que o aparelho resolve offline |

Hipótese: separar imposto e taxas na entrada faz o contribuinte entender por que o desconto efetivo é menor que o anunciado. Teste de suposição: pessoa simula o caso de Natal e explica a diferença; limiar hipotético de citar a taxa de lixo integral sem ajuda. Sem amostra coletada.

## ESP-01 Produto: Kano (hipótese, sem amostra)

Classificação hipotética de produto, sem questionário aplicado e sem coeficiente inventado. Regra: funcionalidade Obrigatória incompleta reprova o lançamento; Indiferente e Reversa só permanecem com a justificativa registrada na tabela.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| cidade fora da base aparece como exemplo a verificar, nunca como confirmado | Obrigatória | projeção não pode virar regra real |
| regra de conferir o recebedor e nunca pagar boleto de mensagem | Obrigatória | é a defesa principal contra o golpe |
| desconto efetivo com taxas e custo de parcelar em taxa mensal equivalente | Unidimensional | comparação mais completa gera decisão melhor |
| base por cidade com fonte e data de conferência | Unidimensional | confiança cresce com frescor e fonte visíveis |
| analisador de mensagem suspeita com sinais clássicos | Atrativa | responde é golpe no momento em que a mensagem chega |
| PWA offline sem cadastro e sem rastreamento | Atrativa | funciona no aparelho sem entregar dado |
| exportação da simulação em JSON e impressão | Indiferente | útil para guardar, não decide uso; mantida por custo baixo |
| valor venal vezes alíquota como entrada alternativa | Indiferente | atalho para quem não tem o carnê; justificado sem virar dado oficial |
| link direto para pagar o boleto dentro do app | Reversa | treinaria o hábito que o golpe explora; recusado |
| promessa de desconto acima do confirmado na base | Reversa | criaria expectativa falsa; teto declarado de 20 por cento na base conferida |

## ESP-01 Produto: CD3 (custo de atraso dividido pela duração)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto (unidade relativa de 1 a 10), sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| checklist imprimível de conferência do recebedor para idosos | 9 | 1 | 9,00 |
| lembrete local do vencimento da cota única sem cadastro | 8 | 1 | 8,00 |
| atualização da base de cidades a cada novo edital municipal confirmado | 10 | 2 | 5,00 |
| comparativo de desconto efetivo entre cidades confirmadas | 6 | 2 | 3,00 |
| simulação com isenção e benefício quando a regra municipal for confirmada | 7 | 3 | 2,33 |

## ESP-01 Produto: pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas e a resposta de cada uma:

- Causa: contribuinte paga boleto falso achando que o analisador aprovou a mensagem. Resposta: mitigação: ausência de sinal nunca prova oficialidade, texto explícito; dono: mantenedor.
- Causa: prefeitura muda data ou desconto e a base fica velha na virada do ano. Resposta: sinal precoce: data de conferência visível por cidade; decisão: revisar a base a cada dezembro; dono: mantenedor.
- Causa: parcela estimada cai em feriado municipal e gera multa por atraso de um dia. Resposta: mitigação: datas rotuladas como estimadas com aviso de conferir o carnê; dono: mantenedor.
- Causa: cidade exemplo é lida como dado confirmado em captura de tela. Resposta: mitigação: rótulo exemplo a verificar junto aos valores; dono: mantenedor.
- Causa: desconto efetivo é confundido com desconto anunciado em divulgação de terceiros. Resposta: mitigação: os dois valores lado a lado com explicação curta; dono: mantenedor.
