# Modelo de ameaças — IPTU Certo

PWA estático e 100% local (Vite + JavaScript puro + localStorage), publicado no GitHub Pages. Não há servidor, API, conta nem dado de usuário fora do aparelho. Baseline aplicada: seção 1 (geral) + seção 3 (site estático/PWA) do documento interno de baseline de segurança dos projetos.

## 1. Ativos

- **Confiança no número exibido** — desconto, desconto efetivo, parcela e vencimento errados fazem o usuário pagar errado ou perder o desconto.
- **Integridade do código entregue** — um script adulterado poderia, por exemplo, trocar o checklist anti-golpe (conferir o recebedor) por instruções do golpista.
- **Dados locais** — simulações salvas (cidade, valores). Inscrição imobiliária nunca é salva nem enviada.
- **Cadeia de suprimentos** — dependências npm (só de desenvolvimento) e GitHub Actions.

## 2. Ameaças e mitigações

### 2.1 Dado de cidade inventado ou desatualizado (a ameaça central)
Desconto/prazo apresentado como confirmado sem ser induz pagamento errado. Mitigação estrutural: a base (`src/lib/dados.js`) separa **confirmado** (com fonte e data da conferência: análise de mercado de 12/12/2026, sinais até 11/12/2026) de **a verificar** (sem desconto nem data); `dataCotaUnica()` retorna `null` para cidade a verificar e a interface rotula "exemplo". Número de parcelas, alíquota e taxas não constam da fonte e são sempre campos editáveis do usuário, nunca regra oficial. Testes de integridade e o fuzzing reprovam qualquer cidade a verificar que retorne data.

### 2.2 XSS por entrada do usuário
Valor, mensagem colada e JSON importado são entrada não confiável. Mitigação: DOM construído só com `textContent` (nenhum `innerHTML` com dado do usuário), CSP `default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'`, validação estrita na importação (campos fora do esquema são descartados), fuzzing das funções puras (A46).

### 2.3 Framing / clickjacking
GitHub Pages não permite header `frame-ancestors`, e a diretiva em `<meta>` só gera mensagem no console (baseline A39: console totalmente silencioso). Mitigação: `frame-buster.js` quebra o enquadramento em JavaScript; o workflow de uptime reprova se `frame-ancestors` aparecer na meta CSP.

### 2.4 Service worker envenenado ou cache de dado do usuário
O worker cacheia só o shell público e assets com hash (`/assets/`); simulação salva vive no localStorage e nunca entra no Cache Storage. Nome do cache versionado; worker novo assume na próxima visita (`skipWaiting` + `clients.claim`).

### 2.5 Cadeia de suprimentos
Sem dependência de runtime. DevDependencies com lockfile, `npm ci`, Socket Firewall no install, `npm audit`, Trivy, Dependency Review, SBOM CycloneDX, Dependabot semanal. Actions fixadas por SHA com `actions.lock` (inclui transitivas) verificado no CI; permissões mínimas por job; `persist-credentials: false`; timeouts em todos os jobs.

### 2.6 Segredo vazado
Gitleaks no histórico completo com trava A51 (`[extend] useDefault = true` obrigatório — sem isso o scan fica verde sem detectar nada), TruffleHog semanal, secret scanning + push protection do GitHub, pre-commit com Gitleaks.

### 2.7 Site no ar diferente do código
DAST semanal com OWASP ZAP contra o site publicado (falha com alerta HIGH), uptime horário conferindo 200 + bundle + CSP, console-check headless a cada push (A39: zero mensagens).

## 3. Fora de escopo (registrado com honestidade)

- Canary token (A49): tentativa de geração em 14/12/2026 via canarytokens.org sem retorno do serviço (duas tentativas, sem resposta) — **não plantada nesta versão**, ressalva registrada; plantar URL https aqui e no README assim que o serviço responder. Tipo URL, nunca credencial, nunca acessada por nós.

## 4. Verificação

Testes automatizados (cálculo/desconto efetivo, integridade da base, validadores, analisador de golpe, store, adversarial), fuzzing de 2000 iterações com seed fixo, console silencioso verificado headless sobre o build, CI completo a cada push. Ver `docs/TESTE-ADVERSARIO.md` e `docs/architecture.md`.

## Cobertura por catálogo (A57–A64) — auditoria quíntupla 14/12/2026

Catálogo canônico de 40 ameaças (`catalogo-ameacas-prevencoes.md`): OWASP
Top10 2025/ASVS 5/API 2023/LLM 2026/Agentic 2026, MITRE ATT&CK/ATLAS, CWE
Top25, SSDF, SLSA, KEV. Cobertura declarada por catálogo e superfície,
nunca absoluta. ASVS por risco (A58); LLM/MCP onde houver IA (A59);
KEV∩inventário diário (A60 — 14/12/2026: KEV 2026.12.11 × alertas = 0);
SLSA sem release binária = N/A registrado (A61); humano com callback em
número conhecido e dupla aprovação, voz/vídeo não autenticam (A63);
resposta exercitada com tabletop registrado (A64, ver INCIDENT-RESPONSE).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 4 | Injection | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 5 | XSS | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 6 | SSRF | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 12 | XXE/zip-slip | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 13 | Rate limit/custo/DoS | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 26 | Desktop auto-update/segredo binário | N/A | superfície inexistente neste repo (desktop) — nunca por improbabilidade |
| 27 | Insider/offboarding | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 30 | Webhook replay/pagamento | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 31 | Race/TOCTOU | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 32 | DNS/domain takeover/email spoof | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 39 | Log forjado/ausente | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |


Canário de detecção (baseline A49): https://canarytokens.com/static/traffic/about/rgw6277sem8qdxz74oo8zjkwk/submit.aspx — URL única deste repositório; se acessada, dispara alerta ao mantenedor. Nunca acessar para testar.
