# Changelog — IPTU Certo

## Não lançado — auditoria quíntupla 14/12/2026

- Teto de valor e ids únicos nas simulações salvas/importadas; service worker network-first para o documento (deploy novo sem esperar a próxima visita); código morto removido.
- Fuzzing alinhado à remoção do código morto: `textoSeguro`/`saneamentoInscricao` saíram do harness (o app não coleta inscrição imobiliária) e a propriedade de teto passou à superfície real — `analisarMensagem`, `importarJSON` e o saneamento de identificador de `normalizarSimulacao`.

## 1.0.0 — 2026-12-14

Primeira versão pública.

- Simulador IPTU 2027 por cidade: cota única com desconto × parcelado, economia, vencimento, **desconto efetivo com taxas** (taxa de lixo integral dilui o percentual) e custo efetivo de parcelar (taxa mensal equivalente).
- Base honesta conferida em 12/12/2026: 4 cidades confirmadas (Campo Grande 20% até 11/01/2027 sem dívida ativa; Florianópolis 20% até 05/01/2027; Natal 16% até 08/01/2027 só sobre o imposto; Pelotas 10% até 21/12/2026) e demais como "exemplo / a verificar", sem desconto nem data inventados. Parcelas/alíquota/taxas sempre editáveis (não constam da fonte).
- Analisador local de mensagem suspeita (boleto falso por WhatsApp, inclusive no DDA) + checklist do recebedor para conferir a guia oficial.
- Simulações salvas no aparelho, exportação/importação em JSON, impressão.
- PWA instalável e offline, identidade vinho-tijolo/terracota/areia.
- Testes automatizados + fuzzing (2000 iterações) + console silencioso verificado headless.
