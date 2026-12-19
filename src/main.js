// main.js — interface do IPTU Certo (PWA 100% local).
// Sem framework, sem dependência de runtime: DOM via textContent,
// estado no localStorage. Nenhuma chamada de rede além do shell.

import {
  CIDADES_A_VERIFICAR, CIDADES_CONFIRMADAS, DATA_CONFERENCIA,
  buscarCidade, dataCotaUnica, diasAtePrazo, rotuloPrazo,
} from './lib/dados.js';
import {
  calcularIptu, datasParcelas, formatarBRL, formatarData, formatarPct, paraCentavos, simular,
} from './lib/calculo.js';
import { CHECKLIST_GUIA_OFICIAL, analisarMensagem } from './lib/golpe.js';
import { carregar, exportarJSON, importarJSON, salvar } from './lib/store.js';
import { parseParcelas, parsePercentual, parseValor } from './lib/validators.js';

const app = document.getElementById('app');
let salvas = carregar();
const estado = { cidadeId: 'campo-grande-ms', modoValor: 'carne' };

function h(tag, attrs = {}, ...filhos) {
  const el = document.createElement(tag);
  for (const [chave, valor] of Object.entries(attrs)) {
    if (valor === null || valor === undefined || valor === false) continue;
    if (chave === 'class') el.className = valor;
    else if (chave.startsWith('on') && typeof valor === 'function') el.addEventListener(chave.slice(2), valor);
    else if (chave === 'text') el.textContent = valor;
    else el.setAttribute(chave, valor === true ? '' : String(valor));
  }
  for (const filho of filhos.flat(9)) {
    if (filho === null || filho === undefined || filho === false) continue;
    el.append(filho instanceof Node ? filho : document.createTextNode(String(filho)));
  }
  return el;
}

let toastTimer = null;
function toast(mensagem) {
  const el = document.getElementById('toast');
  el.textContent = mensagem;
  el.classList.add('visivel');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visivel'), 3400);
}

function persistir() {
  const resultado = salvar(salvas);
  if (!resultado.ok) toast(resultado.motivo);
  else salvas = resultado.itens;
  return resultado.ok;
}

function hojeIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function hero() {
  return h('section', { class: 'capa-talao' },
    h('div', { class: 'talao-destaque', 'aria-hidden': 'true' },
      h('div', { class: 'talao-faixa' }, 'CARNÊ 2027'),
      h('div', { class: 'talao-numero' }, 'IPTU'),
      h('div', { class: 'talao-linhas' },
        h('span', {}, 'imposto'), h('span', {}, 'taxas'), h('span', {}, 'desconto'), h('span', {}, 'vencimento')),
      h('div', { class: 'talao-legenda' }, 'o que manda é a ', h('strong', {}, 'regra da cidade')),
    ),
    h('div', { class: 'capa-texto' },
      h('h1', {}, 'IPTU 2027 sem susto: ', h('span', { class: 'realce-talao' }, 'cota única ou parcelado?')),
      h('p', {}, 'O desconto à vista chega a 20% em algumas cidades, mas cada prefeitura tem data, condição e taxa própria. Escolha a cidade, separe imposto e taxas do carnê e veja o desconto efetivo, as parcelas e o vencimento.'),
      h('p', {}, 'E o principal: como conferir o recebedor e não pagar o boleto falso que chega por WhatsApp.'),
      h('div', { class: 'talao-acoes' },
        h('a', { class: 'acao-talao realce-talao', href: '#simulador' }, 'Simular agora'),
        h('a', { class: 'acao-talao acao-talao-clara', href: '#boleto-falso' }, 'Conferir boleto falso'),
      ),
    ),
  );
}

function opcoesCidades() {
  const confirmadas = h('optgroup', { label: 'Desconto/prazo confirmado (base 12/12/2026)' },
    CIDADES_CONFIRMADAS.map((c) => h('option', { value: c.id },
      `${c.nome} (${c.uf}) — ${c.descontoVista}% até ${formatarData(c.dataCotaUnica)}`)));
  const verificar = h('optgroup', { label: 'A verificar (exemplo editável)' },
    CIDADES_A_VERIFICAR.map((c) => h('option', { value: c.id },
      c.uf ? `${c.nome} (${c.uf}) — a verificar` : `${c.nome} — a verificar`)));
  return [confirmadas, verificar];
}

function simulador() {
  const refs = {};
  const resultadoEl = h('aside', { class: 'resultado-talao', id: 'resultado', 'aria-live': 'polite', 'aria-label': 'Resultado da simulação' });
  const infoEl = h('div', { id: 'info-cidade' });

  const selCidade = h('select', { id: 'campo-cidade' }, opcoesCidades());
  selCidade.value = estado.cidadeId;

  const alternarEl = h('div', { class: 'talao-alternar', role: 'group', 'aria-label': 'Como informar o valor' },
    h('button', { type: 'button', 'data-modo': 'carne', 'aria-pressed': 'true', onclick: () => trocarModo('carne') }, 'Valores do carnê'),
    h('button', { type: 'button', 'data-modo': 'venal', 'aria-pressed': 'false', onclick: () => trocarModo('venal') }, 'Valor venal × alíquota'));
  function trocarModo(modo) {
    estado.modoValor = modo;
    alternarEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === modo ? 'true' : 'false'));
    refs.campoImpostoLabel.textContent = modo === 'venal' ? 'Valor venal do imóvel (R$)' : 'Imposto (IPTU) no carnê (R$)';
    refs.campoAliquotaWrap.classList.toggle('oculto', modo !== 'venal');
    atualizar();
  }

  refs.campoImpostoLabel = h('label', { for: 'campo-imposto' }, 'Imposto (IPTU) no carnê (R$)');
  const campoImposto = h('input', { id: 'campo-imposto', type: 'text', inputmode: 'decimal', value: '3.000', autocomplete: 'off' });
  const campoTaxas = h('input', { id: 'campo-taxas', type: 'text', inputmode: 'decimal', value: '300', autocomplete: 'off' });
  const campoAliquota = h('input', { id: 'campo-aliquota', type: 'text', inputmode: 'decimal', value: '1', autocomplete: 'off' });
  refs.campoAliquotaWrap = h('div', { class: 'talao-campo oculto' },
    h('label', { for: 'campo-aliquota' }, 'Alíquota do município (%)'),
    campoAliquota,
    h('div', { class: 'talao-nota' }, 'A alíquota varia por cidade, tipo e uso do imóvel — informe a do seu carnê/lei municipal. Não pré-preenchemos alíquota sem fonte.'));
  const campoDesconto = h('input', { id: 'campo-desconto', type: 'text', inputmode: 'decimal', autocomplete: 'off' });
  const selSobre = h('select', { id: 'campo-sobre' },
    h('option', { value: 'imposto' }, 'Só sobre o imposto (taxas integrais)'),
    h('option', { value: 'total' }, 'Sobre o total do carnê (imposto + taxas)'));
  const campoParcelas = h('input', { id: 'campo-parcelas', type: 'number', min: '1', max: '24', step: '1', value: '10', autocomplete: 'off' });

  function preencherDaCidade() {
    const c = buscarCidade(estado.cidadeId);
    if (!c) return;
    if (c.confirmado) {
      campoDesconto.value = String(c.descontoVista).replace('.', ',');
      selSobre.value = c.descontoSobre;
    } else {
      campoDesconto.value = '10';
      selSobre.value = 'imposto';
    }
    atualizarInfo(c);
  }

  function atualizarInfo(c) {
    infoEl.replaceChildren();
    if (c.confirmado) {
      const dias = diasAtePrazo(c, hojeIso());
      infoEl.append(
        h('p', {}, h('span', { class: 'selo-talao confirmado' }, 'Confirmado'), ' ', h('strong', {}, c.condicao)),
        h('p', { class: 'talao-nota' }, `Prazo da cota única: ${formatarData(c.dataCotaUnica)} (${rotuloPrazo(dias)}). Fonte: ${c.fonte}`),
        ...c.notas.map((n) => h('p', { class: 'talao-nota' }, `• ${n}`)),
        h('p', { class: 'talao-nota' }, `Recebedor esperado: ${c.recebedorEsperado}`),
        h('p', { class: 'talao-nota' }, `Canal oficial: ${c.canalOficial}`),
      );
    } else {
      infoEl.append(
        h('p', {}, h('span', { class: 'selo-talao verificar' }, 'Exemplo / a verificar')),
        h('p', { class: 'talao-nota' }, `${c.nome} não consta da base conferida em ${DATA_CONFERENCIA} — não afirmamos desconto nem prazo para esta cidade. Os campos abaixo são um exemplo editável: ajuste com os números do carnê oficial. Não trate como regra real.`),
        h('p', { class: 'talao-nota' }, 'Canal oficial: site da prefeitura (domínio .gov.br do município) — digite o endereço. Recebedor esperado: prefeitura / secretaria de finanças, nunca pessoa física ou empresa.'),
      );
    }
  }

  function atualizar() {
    const c = buscarCidade(estado.cidadeId);
    resultadoEl.replaceChildren();
    const valor = parseValor(campoImposto.value);
    const taxas = parseValor(campoTaxas.value, { permitirZero: true });
    const desconto = parsePercentual(campoDesconto.value);
    const parcelas = parseParcelas(campoParcelas.value);
    if (!c || valor === null || taxas === null || desconto === null || parcelas === null) {
      resultadoEl.append(h('p', { class: 'talao-erro', role: 'alert' }, 'Confira os valores: imposto válido, taxas (pode ser 0), desconto entre 0% e 90% e parcelas entre 1 e 24.'));
      return;
    }
    let impostoCentavos;
    if (estado.modoValor === 'venal') {
      const aliquota = parsePercentual(campoAliquota.value);
      if (aliquota === null || aliquota > 10) {
        resultadoEl.append(h('p', { class: 'talao-erro', role: 'alert' }, 'Informe a alíquota do município (entre 0% e 10%).'));
        return;
      }
      impostoCentavos = calcularIptu(valor, aliquota);
    } else {
      impostoCentavos = paraCentavos(valor);
    }
    const sim = simular({
      impostoCentavos,
      taxasCentavos: paraCentavos(taxas),
      descontoPct: desconto,
      descontoSobre: selSobre.value,
      parcelas,
    });
    if (!sim) {
      resultadoEl.append(h('p', { class: 'talao-erro', role: 'alert' }, 'Não foi possível simular com esses valores.'));
      return;
    }
    const dataUnica = dataCotaUnica(c);
    const dias = diasAtePrazo(c, hojeIso());
    const datas = dataUnica ? datasParcelas(dataUnica, sim.parcelas) : [];
    const rotuloExemplo = c.confirmado ? '' : ' (exemplo — cidade a verificar)';

    resultadoEl.append(
      h('div', { class: 'parcela-opcao realce-talao' },
        h('h3', {}, `Cota única com ${formatarPct(sim.descontoPct, sim.descontoPct % 1 === 0 ? 0 : 2)} ${sim.descontoSobre === 'total' ? 'sobre o total' : 'sobre o imposto'}${rotuloExemplo}`),
        h('div', { class: 'parcela-valor' }, formatarBRL(sim.vistaCentavos)),
        h('div', { class: 'parcela-detalhe' },
          `Total do carnê ${formatarBRL(sim.totalCentavos)} (imposto ${formatarBRL(sim.impostoCentavos)} + taxas ${formatarBRL(sim.taxasCentavos)}) — você economiza ${formatarBRL(sim.economiaCentavos)}.`,
          ` Desconto efetivo sobre o total: ${formatarPct(sim.descontoEfetivoPct)}.`,
          dataUnica
            ? ` Vencimento em ${c.nome}: ${formatarData(dataUnica)} (${rotuloPrazo(dias)}).`
            : ' Vencimento: a verificar no canal oficial da prefeitura.'),
      ),
      h('div', { class: 'parcela-opcao' },
        h('h3', {}, `Parcelado em ${sim.parcelas}x sem desconto${rotuloExemplo}`),
        h('div', { class: 'parcela-valor' }, `${sim.parcelas}x de ${formatarBRL(sim.parcelasCentavos[0])}`),
        h('div', { class: 'parcela-detalhe' },
          sim.parcelasCentavos[sim.parcelas - 1] !== sim.parcelasCentavos[0]
            ? `Última parcela de ${formatarBRL(sim.parcelasCentavos[sim.parcelas - 1])} (ajuste de centavos). Total: ${formatarBRL(sim.totalCentavos)}.`
            : `Total: ${formatarBRL(sim.totalCentavos)}.`,
          ' O número de parcelas é o que você informou — a fonte não traz a regra de parcelamento da cidade; confira no carnê.',
          datas.length > 1
            ? ` Vencimentos estimados a partir da cota única: ${datas.map(formatarData).join(' • ')} (feriado municipal pode deslocar).`
            : ''),
      ),
      h('div', { class: 'talao-veredito' }, h('strong', {}, 'Custo efetivo de parcelar: '), sim.veredito),
      h('div', { class: 'talao-acoes nao-imprimir' },
        h('button', {
          type: 'button', class: 'acao-talao',
          onclick: () => {
            salvas = [{
              id: `sim-${Date.now().toString(36)}`,
              cidadeId: estado.cidadeId,
              impostoCentavos: sim.impostoCentavos, taxasCentavos: sim.taxasCentavos,
              descontoPct: sim.descontoPct, descontoSobre: sim.descontoSobre,
              parcelas: sim.parcelas, criadaEm: new Date().toISOString(),
            }, ...salvas].slice(0, 50);
            if (persistir()) { toast('Simulação salva neste aparelho.'); renderSalvas(); }
          },
        }, 'Salvar simulação'),
        h('button', { type: 'button', class: 'acao-talao acao-talao-clara', onclick: () => window.print() }, 'Imprimir / PDF'),
      ),
    );
  }

  selCidade.addEventListener('change', () => { estado.cidadeId = selCidade.value; preencherDaCidade(); atualizar(); });
  [campoImposto, campoTaxas, campoAliquota, campoDesconto, campoParcelas].forEach((c) => c.addEventListener('input', atualizar));
  selSobre.addEventListener('change', atualizar);

  const formulario = h('form', { class: 'folha-talao formulario-talao', onsubmit: (e) => e.preventDefault() },
    h('div', { class: 'talao-campo' }, h('label', { for: 'campo-cidade' }, 'Cidade do imóvel'), selCidade),
    infoEl,
    alternarEl,
    h('div', { class: 'talao-campo' }, refs.campoImpostoLabel, campoImposto,
      h('div', { class: 'talao-nota' }, 'Separe imposto e taxas como estão no carnê — é essa separação que revela o desconto efetivo.')),
    refs.campoAliquotaWrap,
    h('div', { class: 'talao-campo' }, h('label', { for: 'campo-taxas' }, 'Taxas do carnê (lixo, iluminação etc.) (R$)'), campoTaxas),
    h('div', { class: 'talao-campo' }, h('label', { for: 'campo-desconto' }, 'Desconto à vista (%)'), campoDesconto,
      h('div', { class: 'talao-nota' }, 'Pré-preenchido pela base confirmada quando a cidade consta dela; editável para testar cenários.')),
    h('div', { class: 'talao-campo' }, h('label', { for: 'campo-sobre' }, 'O desconto incide sobre'), selSobre),
    h('div', { class: 'talao-campo' }, h('label', { for: 'campo-parcelas' }, 'Parcelas (confira no carnê)'), campoParcelas,
      h('div', { class: 'talao-nota' }, 'A base conferida não traz o número de parcelas de nenhuma cidade — informe o do seu carnê.')),
  );

  preencherDaCidade();
  requestAnimationFrame(atualizar);

  return h('section', { class: 'talao-secao', id: 'simulador' },
    h('h2', {}, 'Simulador IPTU 2027'),
    h('p', { class: 'talao-intro' }, `Base conferida em ${DATA_CONFERENCIA}: ${CIDADES_CONFIRMADAS.length} cidades com desconto/prazo confirmados. Cidade fora da base entra como exemplo editável, fora da vitrine — aqui, projeção nunca vira regra real.`),
    h('div', { class: 'talao-grade' }, formulario, resultadoEl),
  );
}

function calendario() {
  const linhas = [...CIDADES_CONFIRMADAS]
    .sort((a, b) => a.dataCotaUnica.localeCompare(b.dataCotaUnica))
    .map((c) => h('tr', {},
      h('td', {}, h('strong', {}, c.nome), ` (${c.uf})`),
      h('td', {}, `${c.descontoVista}%`),
      h('td', {}, `${formatarData(c.dataCotaUnica)} (${rotuloPrazo(diasAtePrazo(c, hojeIso()))})`),
      h('td', {}, c.condicao),
    ));
  const linhasVerificar = CIDADES_A_VERIFICAR.map((c) => h('tr', {},
    h('td', {}, h('strong', {}, c.nome), c.uf ? ` (${c.uf})` : ''),
    h('td', {}, 'a verificar — não consta da base de 12/12/2026'),
  ));
  return h('section', { class: 'talao-secao', id: 'calendario' },
    h('h2', {}, 'Calendário IPTU 2027 — o que já está confirmado'),
    h('p', { class: 'talao-intro' }, `Até ${DATA_CONFERENCIA}, estas cidades tinham desconto/prazo coletados na análise de mercado (sinais até 11/12/2026). Ordenado pelo prazo: Pelotas vence ainda em dezembro de 2026.`),
    h('div', { class: 'folha-talao rolagem-talao', tabindex: '0', role: 'region', 'aria-label': 'Calendário IPTU 2027 (tabela rolável)' },
      h('table', {},
        h('thead', {}, h('tr', {},
          h('th', {}, 'Cidade'), h('th', {}, 'Desconto à vista'), h('th', {}, 'Prazo cota única'), h('th', {}, 'Condição'))),
        h('tbody', {}, linhas))),
    h('h3', { class: 'titulo-talao espaco-topo' }, 'Fora da vitrine: a verificar'),
    h('p', { class: 'talao-intro' }, 'Para estas cidades não inventamos desconto nem data: use o simulador como exemplo editável e confirme no site oficial da prefeitura.'),
    h('div', { class: 'folha-talao rolagem-talao', tabindex: '0', role: 'region', 'aria-label': 'Cidades a verificar (tabela rolável)' },
      h('table', {},
        h('thead', {}, h('tr', {}, h('th', {}, 'Cidade'), h('th', {}, 'Situação na base'))),
        h('tbody', {}, linhasVerificar))),
  );
}

function boletoFalso() {
  const area = h('textarea', {
    id: 'campo-mensagem', rows: '5',
    placeholder: 'Cole aqui o texto da mensagem que você recebeu (WhatsApp, SMS, e-mail)…',
  });
  const saida = h('div', { id: 'analise-saida', 'aria-live': 'polite' });
  const exemplo = 'URGENTE: segue o boleto do seu IPTU 2027 com 40% de desconto! Pague hoje pelo link bit.ly/iptu2027 e garanta seu QR Code Pix. Última chance!';
  return h('section', { class: 'talao-secao', id: 'boleto-falso' },
    h('h2', {}, 'Boleto falso: confira o recebedor antes de pagar'),
    h('p', { class: 'talao-intro' }, 'Prefeituras alertaram para boleto falso de IPTU por WhatsApp — inclusive aparecendo no DDA do banco. A regra é simples: ', h('strong', {}, 'nunca pague boleto de mensagem'), '. A guia nasce dentro do site oficial da prefeitura, e o recebedor tem que ser a prefeitura / secretaria de finanças.'),
    h('div', { class: 'talao-grade' },
      h('div', { class: 'folha-talao' },
        h('h3', { class: 'titulo-talao sem-topo' }, 'Analisar uma mensagem suspeita'),
        h('div', { class: 'talao-campo' }, h('label', { for: 'campo-mensagem' }, 'Texto da mensagem'), area,
          h('div', { class: 'talao-nota' }, 'A análise é local: o texto não sai do seu aparelho.')),
        h('div', { class: 'talao-acoes' },
          h('button', {
            type: 'button', class: 'acao-talao',
            onclick: () => {
              const r = analisarMensagem(area.value);
              saida.replaceChildren(
                h('div', { class: (r.nivel === 'nao-pague' ? 'alerta-golpe' : 'talao-veredito') + ' espaco-topo-pequeno' },
                  h('h3', {}, r.nivel === 'nao-pague' ? 'Não pague' : r.nivel === 'suspeito' ? 'Suspeito — não clique' : 'Sem sinal clássico'),
                  h('p', {}, r.veredito),
                  r.sinais.length
                    ? h('ul', {}, r.sinais.map((s) => h('li', {}, h('strong', {}, `${s.rotulo}: `), s.detalhe)))
                    : null,
                ),
              );
            },
          }, 'Analisar mensagem'),
          h('button', {
            type: 'button', class: 'acao-talao acao-talao-clara',
            onclick: () => { area.value = exemplo; },
          }, 'Usar exemplo de golpe'),
        ),
        saida,
      ),
      h('div', { class: 'folha-talao' },
        h('h3', { class: 'titulo-talao sem-topo' }, 'Como conferir a guia oficial'),
        h('ul', { class: 'conferencia-talao' }, CHECKLIST_GUIA_OFICIAL.map((item) => h('li', {}, item))),
      ),
    ),
  );
}

let salvasEl = null;
function renderSalvas() {
  if (!salvasEl) return;
  salvasEl.replaceChildren();
  if (salvas.length === 0) {
    salvasEl.append(h('p', { class: 'talao-intro' }, 'Nenhuma simulação salva ainda. Faça uma simulação e toque em "Salvar simulação" — fica só neste aparelho.'));
    return;
  }
  for (const s of salvas) {
    const cidade = buscarCidade(s.cidadeId);
    const nome = cidade ? (cidade.uf ? `${cidade.nome}/${cidade.uf}` : cidade.nome) : s.cidadeId;
    const sim = simular(s);
    salvasEl.append(h('div', { class: 'simulacao-salva' },
      h('div', {},
        h('strong', {}, nome),
        h('div', { class: 'talao-nota detalhe-salva' },
          sim
            ? `Cota única ${formatarBRL(sim.vistaCentavos)} (efetivo ${formatarPct(sim.descontoEfetivoPct)}) ou ${s.parcelas}x de ${formatarBRL(sim.parcelasCentavos[0])} — total ${formatarBRL(sim.totalCentavos)}`
            : `Imposto ${formatarBRL(s.impostoCentavos)}`),
      ),
      h('button', {
        type: 'button', class: 'acao-talao acao-talao-clara',
        onclick: () => { salvas = salvas.filter((x) => x.id !== s.id); persistir(); renderSalvas(); toast('Simulação removida.'); },
      }, 'Remover'),
    ));
  }
}

function secaoSalvas() {
  salvasEl = h('div', { id: 'lista-salvas' });
  const arquivo = h('input', { type: 'file', accept: 'application/json', class: 'oculto' });
  arquivo.addEventListener('change', async () => {
    const f = arquivo.files?.[0];
    if (!f) return;
    const importadas = importarJSON(await f.text());
    if (importadas.length === 0) { toast('Arquivo sem simulações válidas.'); return; }
    salvas = [...importadas, ...salvas].slice(0, 50);
    if (persistir()) { renderSalvas(); toast(`${importadas.length} simulação(ões) importada(s).`); }
  });
  const secao = h('section', { class: 'talao-secao', id: 'salvas' },
    h('h2', {}, 'Simulações salvas'),
    h('p', { class: 'talao-intro' }, 'Guardadas só no armazenamento local deste aparelho. Exporte em JSON para levar a outro aparelho.'),
    h('div', { class: 'folha-talao' },
      salvasEl,
      h('div', { class: 'talao-acoes espaco-topo-pequeno' },
        h('button', {
          type: 'button', class: 'acao-talao acao-talao-clara',
          onclick: () => {
            const blob = new Blob([exportarJSON(salvas)], { type: 'application/json' });
            const a = h('a', { href: URL.createObjectURL(blob), download: 'iptu-certo-simulacoes.json' });
            document.body.append(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          },
        }, 'Exportar JSON'),
        h('button', { type: 'button', class: 'acao-talao acao-talao-clara', onclick: () => arquivo.click() }, 'Importar JSON'),
        arquivo,
      ),
    ),
  );
  renderSalvas();
  return secao;
}

function fontes() {
  return h('section', { class: 'talao-secao', id: 'fontes' },
    h('h2', {}, 'Fontes, limites e honestidade dos dados'),
    h('div', { class: 'folha-talao' },
      h('p', {}, h('strong', {}, `Base conferida em ${DATA_CONFERENCIA}. `),
        'Descontos e prazos marcados como confirmados vêm da análise de mercado de 12/12/2026 (sinais publicados até 11/12/2026): Campo Grande 20% até 11/01/2027 sem débito em dívida ativa; Florianópolis 20% até 05/01/2027; Natal 16% até 08/01/2027 só sobre o imposto, com taxa de lixo integral; Pelotas 10% até 21/12/2026. Na mesma análise: prefeituras alertam para boleto falso de IPTU por WhatsApp, inclusive aparecendo no DDA.'),
      h('p', {}, h('strong', {}, 'Limites: '),
        'isto é uma simulação informativa, sem vínculo com nenhuma prefeitura. A base não traz número de parcelas, alíquota nem composição de taxas de nenhuma cidade — esses campos são seus, editáveis, e só o carnê oficial confirma. Cidade marcada "a verificar" não consta da base; os números dela aqui são exemplo editável, nunca regra real. Datas de parcelas são estimadas pelo mesmo dia do mês a partir da cota única; feriado municipal pode deslocar.'),
      h('p', {}, 'Nenhum dado sai do aparelho: sem cadastro, sem servidor, sem rastreamento. Funciona offline depois da primeira visita e pode ser instalado como aplicativo (PWA).'),
    ),
  );
}

app.replaceChildren(hero(), simulador(), calendario(), boletoFalso(), secaoSalvas(), fontes());

function atualizarSelo() {
  const selo = document.getElementById('selo-rede');
  if (selo) selo.textContent = navigator.onLine ? 'Offline pronto' : 'Você está offline';
}
window.addEventListener('online', atualizarSelo);
window.addEventListener('offline', atualizarSelo);
atualizarSelo();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {
    const selo = document.getElementById('selo-rede');
    if (selo) selo.textContent = 'Online';
  });
}
