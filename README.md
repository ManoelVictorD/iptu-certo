# IPTU Certo — simulador IPTU 2027 por cidade: desconto efetivo e boleto falso

[![CI](https://github.com/ManoelVictorD/iptu-certo/actions/workflows/ci.yml/badge.svg)](https://github.com/ManoelVictorD/iptu-certo/actions/workflows/ci.yml)
[![Deploy Pages](https://github.com/ManoelVictorD/iptu-certo/actions/workflows/pages.yml/badge.svg)](https://github.com/ManoelVictorD/iptu-certo/actions/workflows/pages.yml)

**Demo:** https://manoelvictord.github.io/iptu-certo/

O IPTU 2027 já vence com desconto à vista de até 20% em algumas cidades — mas cada prefeitura tem data, condição e taxa própria. Em Natal, por exemplo, os 16% incidem só sobre o imposto e a taxa de lixo fica integral: o desconto **efetivo** sobre o total do carnê é menor que o anunciado. E junto chega o golpe: boleto falso de IPTU por WhatsApp, inclusive aparecendo no DDA do banco.

O **IPTU Certo** resolve as duas dores num PWA gratuito, offline e sem cadastro:

1. **Cota única ou parcelado?** Escolha a cidade, separe **imposto** e **taxas** como estão no carnê e veja: valor da cota única, economia, **desconto efetivo com as taxas**, parcelas, vencimento e o custo efetivo de parcelar (taxa mensal equivalente de abrir mão do desconto).
2. **É golpe?** Cole a mensagem suspeita e receba a análise dos sinais clássicos, mais o passo a passo para conferir a guia oficial — a regra de ouro: **confira o recebedor** (tem que ser a prefeitura / secretaria de finanças) e **nunca pague boleto de mensagem**.

## Como usar

1. Abra a [demo](https://manoelvictord.github.io/iptu-certo/) (ou instale como aplicativo — é um PWA).
2. No simulador, escolha a **cidade do imóvel**.
3. Informe o **imposto** e as **taxas** do carnê separados (ou o valor venal × alíquota do município).
4. Compare cota única × parcelado, salve a simulação no aparelho, imprima ou exporte em JSON.
5. Recebeu boleto de IPTU por WhatsApp? Cole em **Boleto falso** antes de clicar em qualquer coisa.

Tudo roda no seu aparelho: sem servidor, sem cadastro, sem rastreamento. Depois da primeira visita, funciona offline.

## Dados: o que está confirmado e o que é exemplo

Base conferida em **12/12/2026** (análise de mercado com sinais publicados até 11/12/2026). Só entra como **confirmado** o desconto/prazo coletado nessa base, com fonte e data:

| Cidade | Desconto à vista | Prazo da cota única | Condição |
| --- | --- | --- | --- |
| Pelotas (RS) | 10% | 21/12/2026 | Ainda em dezembro de 2026 |
| Florianópolis (SC) | 20% | 05/01/2027 | — |
| Natal (RN) | 16% | 08/01/2027 | Só sobre o imposto; taxa de lixo integral |
| Campo Grande (MS) | 20% | 11/01/2027 | Sem débito em dívida ativa |

Na mesma análise: prefeituras alertam para **boleto falso de IPTU por WhatsApp, inclusive aparecendo no DDA** — aparecer no DDA não prova que o boleto é da prefeitura; o que vale é o recebedor e a emissão no canal oficial.

Cidade fora dessa base aparece no app como **"exemplo / a verificar"**, fora da vitrine de dados confirmados, com parâmetros editáveis. Aqui, projeção nunca vira regra real. A base também **não traz número de parcelas, alíquota nem composição de taxas** de nenhuma cidade — esses campos são do seu carnê, editáveis, e só o carnê oficial confirma.

## Limites honestos

- Simulação informativa, **sem vínculo com nenhuma prefeitura**. Imposto, taxas, isenções, benefícios e multas só o carnê oficial confirma.
- Datas das parcelas são estimadas pelo mesmo dia do mês a partir da cota única; feriado municipal pode deslocar — confira no carnê.
- O analisador de mensagem aponta sinais clássicos de golpe; ausência de sinal **não** prova que a mensagem é oficial. Desconto acima de 20% não consta da base conferida.

## Desenvolvimento

Requer Node.js 24.24.0 ou superior (patch de segurança vigente).

```bash
npm ci
npm run dev      # desenvolvimento
npm test         # testes (Vitest)
npm run fuzz     # fuzzing das funções puras (2000 iterações, seed fixo)
npm run build    # build de produção (dist/)
npm run console-check -- http://127.0.0.1:4173/   # console silencioso (A39)
```

Estrutura: `src/lib/dados.js` (base por cidade com fonte e data), `calculo.js` (matemática em centavos, desconto efetivo e taxa equivalente), `validators.js` (valor/percentual/parcelas), `golpe.js` (analisador anti-boleto-falso + checklist do recebedor), `store.js` (localStorage), `src/main.js` (interface). Sem dependência de runtime.

## Segurança

PWA 100% local: CSP restritiva, DOM via `textContent` (dado do usuário nunca vira HTML), service worker que só cacheia o shell público, CI com testes, fuzzing, Gitleaks (trava A51), TruffleHog, Semgrep, CodeQL, Trivy, ZAP, OSSF Scorecard, SBOM e console silencioso. Detalhes em [THREAT-MODEL.md](THREAT-MODEL.md) e [SECURITY.md](SECURITY.md).

## Licença

MIT — ver [LICENSE](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).


Canário de detecção (baseline A49): https://canarytokens.com/static/traffic/about/rgw6277sem8qdxz74oo8zjkwk/submit.aspx — URL única deste repositório; se acessada, dispara alerta ao mantenedor. Nunca acessar para testar.
