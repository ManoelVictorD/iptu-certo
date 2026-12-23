# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/iptu-certo/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: família gêmea: mesmo esqueleto visual dos pares, só mudava a cor
Correção: camada de personalidade própria (carnê de papel): tipografia, forma, textura e motivo do domínio
Regressão: tests/test_design_personalidade.py ou design-personalidade.test.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `967e47e` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 04) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (carnê de papel) na folha de contato 04; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 25 elementos interativos, foco de teclado em A:Simulador, overflow 0px, erros de console 0; tablet: HTTP 200, 25 elementos interativos, foco de teclado em A:Simulador, overflow 0px, erros de console 0; mobile: HTTP 200, 25 elementos interativos, foco de teclado em A:Simulador, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |


## Matriz de cobertura de estudo (A108) — fechamento 17/12/2026

| Contemplado | Inserido agora | Evidência |
|---|---|---|
| QA visual 3 viewports, axe, console zero, estados | `scripts/qa-visual.mjs` + baseline `tests/visual-baselines/` no CI | screenshots 1440/768/390 olhados; axe critical/serious = 0 |
| Identidade própria | vinho/carnê inclinado, papel pontilhado | folha de contato do grupo 4 comparada entre irmãos |
| Arsenal 17/12 (345→374) | style-dictionary: tokens próprios; ubuwaits/beautiful-web-type: serifada do carnê com prova 3 viewports | decisão registrada; watchlist sem licença não usada |
| Testes antecipatórios (A109) | metamórfico do simulador + combinatorial de desconto | suíte do repo, verde local e no CI |
| Código limpo (A107) | lint + type reais no CI, sem monolito >800, sem TODO órfão | job de CI do repo |

Cadeia referência→decisão→evidência: referência (arsenal 17/12 e
baseline A92–A110) → decisão (acima, por tipo de projeto) →
evidência (QA visual, axe, console zero, estados exercitados e CI
verde no HEAD resultante deste fechamento; HEAD base 1044bb0cb544acf2ef7be64b99f9d01b7adf91b1).

## Onda G4 2026-12-19 — classes novas (gh-workflows-ativos)

- Causa/correcao: workflow CI estava disabled_manually e foi reativado via API (PUT actions/workflows/<id>/enable) antes deste push; preventivo race de caminho em scripts/format-check.mjs, scripts/lint-real.mjs: Dirent (withFileTypes), symlink nao seguido, leitura por fd com fstatSync/O_NOFOLLOW, mesmo comportamento e saida (format ok: 73 arquivos; lint ok: 30 arquivos).
- Verificacao: diff conferido arquivo a arquivo, scripts alterados executados localmente quando aplicavel e CI no HEAD deste commit acompanhado ate concluir; alertas CodeQL nao-Scorecard abertos conferidos apos o run.
- AUD-01..09: PASSA na ultima ocorrencia registrada (auditoria de 2026-12-19), sem regressao introduzida por esta correcao.

## Auditoria especializada 2026-12-19: AUD-01 design e personalidade

A captura ao vivo das Pages e a assinatura de layout apontaram par
semelhante com `ipva-certo`: semelhança 0,821, acima do limiar de
0,80. Esqueleto repetido com troca de paleta e texto reprova no AUD-01,
então a composição da primeira tela foi diferenciada a partir da
metáfora do domínio: a capa inverteu: o talão do carnê, com as linhas imposto, taxas, desconto e vencimento, ocupa a esquerda em destaque e o texto vai para a direita; o simulador virou folha perfurada em duas metades, formulário de um lado e resultado como aside do outro, separados por linha tracejada de destaque. Conteúdo, funcionalidade e
identidade foram preservados e refinados.

Re-verificação com a mesma extração de assinatura (`geo.assinatura`) e o
mesmo cálculo de semelhança: 0,821 antes e 0,155 depois
contra `ipva-certo`, e semelhança máxima de 0,184 (eca-mcp) contra o
conjunto das 119 Pages, sem par novo a partir de 0,80. Evidência:
screenshots de 1440, 768 e 390 olhados com rubrica de composição,
hierarquia, sobreposição, corte e overflow; axe sem nenhuma violação nos 3 tamanhos, console zero e overflow zero em 1440, 768 e 390; suíte vitest completa com 67 testes verdes, QA visual e elevação de interface do repo verdes, com as baselines visuais atualizadas após revisão dos screenshots.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Composição própria do domínio, semelhança com o par de 0,821 para 0,155 e máxima de 0,184 (eca-mcp) no conjunto, screenshots olhados nos 3 tamanhos. |

## Auditoria especializada — 2026-12-21 (AUD-04 CLS, frente E)

CLS local confirmado (desktop 1440/tablet 768/mobile 390): 0,058/0,445/0,134.
Causa: main nascia vazio e rodapé/cabeçalho saltavam quando o módulo montava o app. Correção na mesma passada: hero pré-renderizado no HTML, main com altura mínima de viewport (100dvh) e scrollbar-gutter estável, sem esconder
conteúdo e preservando a identidade. Regressão nomeada: `tests/cls-estado-inicial.test.js`.
Re-medição local (playwright-core, mesma régua da captura): CLS
0/0/0 nos três tamanhos, overflow horizontal 0, console limpo,
screenshots olhados desktop/tablet/mobile. Demais auditores na base da
auditoria recorrente de 04:40 de 21/12/2026 (sem falha neste repo),
sem regressão introduzida por esta correção.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Identidade preservada; correção só de estado inicial/reserva, screenshot olhado. |
| AUD-02 Layout visual | PASSA | Screenshots 1440/768/390 olhados, overflow 0, sem sobreposição/corte novo. |
| AUD-03 UX/navegação | PASSA | Fluxo inalterado; conteúdo inicial visível antes do JS, sem esconder conteúdo. |
| AUD-04 Acessibilidade/performance | PASSA | CLS local 0,058/0,445/0,134 → 0/0/0 (desktop/tablet/mobile), teto 0,1; console limpo. |
| AUD-05 Front-end/console | PASSA | Console zero nos três tamanhos na re-medição; regressão `tests/cls-estado-inicial.test.js`. |
| AUD-06 Back-end/segurança | PASSA | Sem mudança de contrato, dado ou superfície de segurança. |
| AUD-07 Full-stack/contratos | PASSA | Suíte local verde e CI no HEAD resultante. |
| AUD-08 Arsenal aplicado | PASSA | Estado inicial pré-renderizado/reserva de altura (web.dev CLS) aplicado com evidência medida. |
| AUD-09 Cético independente | PASSA | Re-medição independente do CLS nos três tamanhos após a correção: 0/0/0. |

## Auditoria especializada de 2026-12-23 (AUD-04, CLS do selo de rede)

Erro medido localmente servindo o snapshot, sem interceptação: CLS de
0,107 em 320 px, acima do orçamento de 0,1, com o main, o selo de rede
e links da navegação deslocando. Nas demais larguras o CLS era de no
máximo 0,004, sempre com o selo entre as fontes do deslocamento.

Causa provada: o selo de rede nasce no HTML com o texto Offline
pronto e o script troca o texto depois da primeira pintura, para
Online quando o service worker não registra ou para Você está
offline sem rede. Sem largura reservada, a caixa do selo encolhia ou
crescia com o texto e, em 320 px, o cabeçalho se rearranjava em
linhas diferentes, deslocando a navegação e o main. O hero
pré-renderizado e a altura mínima do main, da correção de 21/12/2026,
não eram a causa e foram mantidos.

Correção na causa: a caixa do selo reserva a largura do texto mais
longo, com largura mínima de 10,25 rem, texto centrado e sem quebra
de linha. A troca de texto passa a acontecer dentro da mesma caixa,
sem mover cabeçalho, navegação ou conteúdo. Identidade visual e
funcionalidade preservadas, e o conteúdo inicial segue presente sem
JavaScript. Regressão nomeada pelo erro em
`tests/cls-estado-inicial.test.js`, no caso do selo de rede.

Re-verificação local servindo a pasta da interface, nas dez larguras
da matriz (320, 390, 430, 768, 1024, 1280, 1440 e 1920 px, celular em
paisagem 844x390 e tablet em paisagem 1024x768): CLS de 0,000 em
todas, antes 0,107 em 320 px e até 0,004 nas demais. Overflow
horizontal zero em todas e axe sem violações critical ou serious em
390, 768 e 1440 px. Console sem erro real: servindo a raiz do
repositório sem build, o único registro é o 404 de sw.js, que no
build publicado sai de public para a raiz do dist; servindo com essa
mesma estrutura, o console fica limpo nas dez larguras.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-04 Acessibilidade e performance visual | PASSA | CLS local de 0,107 para 0,000 em 320 px e 0,000 nas dez larguras; axe sem critical ou serious em 390, 768 e 1440 px. |
| AUD-02 Layout visual | PASSA | Overflow horizontal zero nas dez larguras; cabeçalho estável na troca de texto do selo. |
| AUD-05 Front-end e console | PASSA | Console sem erro real na estrutura publicada; regressão em `tests/cls-estado-inicial.test.js`. |
| AUD-09 Cético independente | PASSA | Remedição após a correção nas dez larguras, incluindo 320 px, com CLS de 0,000. |
