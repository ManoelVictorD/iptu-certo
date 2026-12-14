// fuzz.mjs — fuzzing das funções puras (baseline A46).
// 2000 iterações com seed fixo: entradas aleatórias e hostis contra
// valor, simulação, base de cidades, analisador de golpe e importação.
import { calcularIptu, datasParcelas, dividirParcelas, simular } from '../src/lib/calculo.js';
import { buscarCidade, dataCotaUnica, diasAtePrazo } from '../src/lib/dados.js';
import { analisarMensagem } from '../src/lib/golpe.js';
import { importarJSON, normalizarSimulacao } from '../src/lib/store.js';
import { parseParcelas, parsePercentual, parseValor } from '../src/lib/validators.js';

const ITERACOES = 2000;
let seed = 20261214;
function rand() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const ALFABETO = 'abcXYZ019 .-/()@<>"\'\u0000🏠áéç,%R$';
function lixo(max = 80) {
  const n = Math.floor(rand() * max);
  let s = '';
  for (let i = 0; i < n; i += 1) s += ALFABETO[Math.floor(rand() * ALFABETO.length)];
  return s;
}
function valorAleatorio() {
  const r = rand();
  if (r < 0.55) return lixo();
  if (r < 0.65) return Math.floor(rand() * 1e9) - 5e8;
  if (r < 0.75) return null;
  if (r < 0.85) return { cidadeId: lixo(4), impostoCentavos: rand() * 1e7 };
  return [lixo(10), lixo(10)];
}

let falhas = 0;
function check(nome, fn) {
  try { fn(); } catch (erro) {
    falhas += 1;
    console.error(`FUZZ FALHOU em ${nome}: ${erro.message}`);
  }
}

for (let i = 0; i < ITERACOES; i += 1) {
  const a = valorAleatorio();
  const b = valorAleatorio();
  check('validadores', () => {
    const valor = parseValor(a);
    if (valor !== null && !(valor > 0 && valor <= 100_000_000)) throw new Error('valor fora do teto');
    const pct = parsePercentual(b);
    if (pct !== null && !(pct >= 0 && pct <= 90)) throw new Error('percentual fora da faixa');
    const parc = parseParcelas(a);
    if (parc !== null && !(parc >= 1 && parc <= 24)) throw new Error('parcelas fora da faixa');
    // Superfície real de texto/identificador: o app não coleta inscrição
    // imobiliária (SECURITY.md/THREAT-MODEL.md) e textoSeguro/
    // saneamentoInscricao foram removidos como código morto (14/12).
    // O teto de texto hostil vive em analisarMensagem (corte em 5000,
    // veredito fixo) e importarJSON (lista limitada); o saneamento de
    // identificador, em normalizarSimulacao (cidadeId/id ^[\w-]{1,64}$).
    const analise = analisarMensagem(lixo(6000));
    if (!(analise.risco >= 0 && analise.risco <= 100)) throw new Error('risco fora da faixa');
    if (analise.veredito.length > 500) throw new Error('veredito estourou o teto');
    const importadas = importarJSON(a);
    if (!Array.isArray(importadas) || importadas.length > 50) {
      throw new Error('importação estourou o teto');
    }
    const norm = normalizarSimulacao({
      cidadeId: lixo(200), id: lixo(200), impostoCentavos: 100,
    });
    if (norm && (!/^[\w-]{1,64}$/.test(norm.cidadeId) || !/^[\w-]{1,64}$/.test(norm.id))) {
      throw new Error('identificador fora do saneamento');
    }
  });
  check('cálculo', () => {
    calcularIptu(rand() * 1e8, rand() * 15);
    const sim = simular({
      impostoCentavos: Math.floor(rand() * 1e7),
      taxasCentavos: Math.floor(rand() * 1e6),
      descontoPct: rand() * 120 - 10,
      descontoSobre: rand() > 0.5 ? 'total' : 'imposto',
      parcelas: Math.floor(rand() * 30),
    });
    if (sim) {
      const soma = sim.parcelasCentavos.reduce((s, p) => s + p, 0);
      if (soma !== sim.totalCentavos) throw new Error('parcelas não somam o total');
      if (sim.vistaCentavos > sim.totalCentavos) throw new Error('à vista maior que o total');
      if (sim.economiaCentavos < 0) throw new Error('economia negativa');
      if (sim.descontoEfetivoPct > sim.descontoPct + 0.01) throw new Error('efetivo maior que anunciado');
    }
    const partes = dividirParcelas(Math.floor(rand() * 1e6), 1 + Math.floor(rand() * 24));
    if (!partes || partes.some((p) => p < 0)) throw new Error('parcela negativa');
    datasParcelas(lixo(12), Math.floor(rand() * 30));
  });
  check('dados e golpe', () => {
    const c = buscarCidade(lixo(12));
    if (c && !c.confirmado && dataCotaUnica(c) !== null) {
      throw new Error('cidade a verificar retornou data (inventada!)');
    }
    if (c) diasAtePrazo(c, lixo(10));
    const r = analisarMensagem(lixo(400));
    if (!(r.risco >= 0 && r.risco <= 100)) throw new Error('risco fora da faixa');
  });
  check('importação', () => {
    importarJSON(lixo(300));
    normalizarSimulacao(a);
  });
}

if (falhas > 0) {
  console.error(`FUZZ: ${falhas} falha(s) em ${ITERACOES} iterações.`);
  process.exit(1);
}
console.log(`FUZZ OK: ${ITERACOES} iterações sem crash nem invariante quebrada.`);
