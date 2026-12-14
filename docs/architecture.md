# Arquitetura — IPTU Certo

PWA estático, sem framework e sem dependência de runtime. Build com Vite; publicação no GitHub Pages a partir de `dist/`.

## Módulos (`src/lib/`)

| Módulo | Responsabilidade |
| --- | --- |
| `dados.js` | Base IPTU 2027 por cidade: confirmado (fonte+data) × a verificar (sem desconto/data). Fonte única da verdade. |
| `calculo.js` | Matemática pura em centavos: desconto sobre imposto ou total, **desconto efetivo**, parcelas com soma exata, taxa mensal equivalente (bisseção), datas mensais. |
| `validators.js` | Entrada não confiável: valor pt-BR (com zero para taxas), percentual, parcelas. Nunca lança exceção. (Texto hostil: teto em `golpe.js`/`store.js`; identificador: saneamento em `store.js`.) |
| `golpe.js` | Analisador local de mensagem suspeita (sinais ponderados) + checklist do recebedor/guia oficial. |
| `store.js` | Simulações no localStorage, exportação/importação JSON com validação estrita. |

`src/main.js` monta a interface com `textContent` (dado do usuário nunca vira HTML). `public/sw.js` cacheia só o shell público e assets com hash; `public/manifest.webmanifest` torna o app instalável.

## Decisões

- **Centavos inteiros** para dinheiro: soma das parcelas é sempre exata, resto na última parcela.
- **Desconto efetivo** é o número que decide: desconto anunciado sobre o imposto com taxas integrais rende menos sobre o total — a interface mostra os dois.
- **Honestidade de dados como invariante de código**: cidade a verificar não tem campo de desconto/data; testes e fuzzing reprovam se alguma retornar data. Parcelas/alíquota/taxas fora da fonte são sempre editáveis.
- **CSP sem `frame-ancestors`** (só vale por header; em meta gera mensagem no console — A39) + frame-buster em JS.

## CI/CD

`ci.yml` (lint, testes, build, fuzz, npm audit + trava A36, Gitleaks com trava A51, Trivy, Semgrep, CodeQL, Dependency Review, SBOM, actions.lock, zizmor, Socket Firewall, console silencioso A39), `pages.yml`, `scorecard.yml`, `secret-scan.yml` (TruffleHog), `zap.yml` (DAST semanal), `uptime.yml` (horário), Dependabot semanal. Actions fixadas por SHA; permissões mínimas; timeouts.
