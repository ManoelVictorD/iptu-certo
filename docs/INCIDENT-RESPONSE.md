# Resposta a incidentes — IPTU Certo

## Cenários

1. **Dado de cidade errado no ar** (o incidente mais provável e mais danoso): corrigir `src/lib/dados.js` citando a fonte oficial, adicionar/ajustar teste em `tests/dados.test.js`, publicar na mesma passada e registrar no CHANGELOG. Se a fonte era projeção de terceiro, rebaixar a cidade para "a verificar" até a confirmação aparecer.
2. **Vulnerabilidade no código**: reproduzir com teste, corrigir, publicar, registrar no CHANGELOG sem detalhe explorável até o deploy estar no ar.
3. **Dependência comprometida**: o CI já barra versões conhecidas (trava A36) e o Socket Firewall bloqueia pacote malicioso no install; em incidente, fixar versão limpa ou remover a dependência (são só de desenvolvimento — o site publicado não as carrega).
4. **Site fora do ar**: o uptime horário abre issue; verificar o workflow Deploy Pages e o status do GitHub Pages. O PWA instalado segue funcionando offline.
5. **Segredo vazado**: rotacionar imediatamente (o TruffleHog verifica validade), revogar, e só depois limpar o histórico.

## Contato

victorduarterabelo@gmail.com ou private vulnerability reporting do GitHub. Ver [SECURITY.md](../SECURITY.md).
