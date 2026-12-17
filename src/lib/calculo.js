// calculo.js — matemática do simulador (funções puras, sem DOM).
// Dinheiro em centavos inteiros. O ponto central do IPTU: o desconto
// anunciado nem sempre incide sobre o total do carnê — em Natal, por
// exemplo, a taxa de lixo fica integral, então o desconto EFETIVO
// sobre o total é menor que o percentual anunciado.

export const LIMITE_VALOR = 100_000_000;

export function paraCentavos(reais) {
  if (!Number.isFinite(reais) || reais < 0) return null;
  return Math.round(reais * 100);
}

export function formatarBRL(centavos) {
  if (!Number.isFinite(centavos)) return '—';
  const negativo = centavos < 0;
  const abs = Math.abs(Math.round(centavos));
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  const reaisFmt = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}R$ ${reaisFmt},${String(cent).padStart(2, '0')}`;
}

export function formatarData(iso) {
  if (typeof iso !== 'string') return '—';
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return '—';
  return `${m[3]}/${m[2]}/${m[1]}`;
}

export function formatarPct(pct, casas = 2) {
  if (!Number.isFinite(pct)) return '—';
  return `${pct.toFixed(casas).replace('.', ',')}%`;
}

export function calcularIptu(valorVenalReais, aliquotaPct) {
  if (!Number.isFinite(valorVenalReais) || !Number.isFinite(aliquotaPct)) return null;
  if (valorVenalReais <= 0 || valorVenalReais > LIMITE_VALOR) return null;
  if (aliquotaPct < 0 || aliquotaPct > 10) return null;
  return paraCentavos((valorVenalReais * aliquotaPct) / 100);
}

export function dividirParcelas(totalCentavos, n) {
  if (!Number.isInteger(totalCentavos) || totalCentavos < 0) return null;
  if (!Number.isInteger(n) || n < 1 || n > 24) return null;
  const base = Math.floor(totalCentavos / n);
  const resto = totalCentavos - base * n;
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? base + resto : base));
}

export function taxaEquivalenteMensal(vistaCentavos, parcelasCentavos) {
  if (!Number.isFinite(vistaCentavos) || vistaCentavos <= 0) return null;
  if (!Array.isArray(parcelasCentavos) || parcelasCentavos.length < 2) return null;
  const total = parcelasCentavos.reduce((s, p) => s + p, 0);
  if (total <= vistaCentavos) return 0;
  const vp = (i) => parcelasCentavos.reduce((s, p, k) => s + p / (1 + i) ** k, 0);
  let lo = 0;
  let hi = 1;
  if (vp(hi) > vistaCentavos) return null;
  for (let iter = 0; iter < 80; iter += 1) {
    const meio = (lo + hi) / 2;
    if (vp(meio) > vistaCentavos) lo = meio;
    else hi = meio;
  }
  return ((lo + hi) / 2) * 100;
}

/**
 * Simula cota única × parcelado. descontoSobre: 'imposto' (taxas
 * integrais — caso Natal) ou 'total'.
 * @param {{impostoCentavos?: number, taxasCentavos?: number,
 *   descontoPct?: number, descontoSobre?: string, parcelas?: number}} [opcoes]
 */
export function simular({ impostoCentavos, taxasCentavos = 0, descontoPct, descontoSobre = 'imposto', parcelas } = {}) {
  if (!Number.isInteger(impostoCentavos) || impostoCentavos <= 0) return null;
  if (!Number.isInteger(taxasCentavos) || taxasCentavos < 0) return null;
  const totalCentavos = impostoCentavos + taxasCentavos;
  if (totalCentavos > LIMITE_VALOR * 100) return null;
  const desconto = Number.isFinite(descontoPct) ? Math.min(90, Math.max(0, descontoPct)) : 0;
  const n = Number.isInteger(parcelas) ? Math.min(24, Math.max(1, parcelas)) : 1;
  const sobreTotal = descontoSobre === 'total';
  const baseDesconto = sobreTotal ? totalCentavos : impostoCentavos;
  const economiaCentavos = Math.round((baseDesconto * desconto) / 100);
  const vistaCentavos = totalCentavos - economiaCentavos;
  const descontoEfetivoPct = totalCentavos > 0 ? (economiaCentavos / totalCentavos) * 100 : 0;
  const parcelasCentavos = dividirParcelas(totalCentavos, n);
  const taxa = taxaEquivalenteMensal(vistaCentavos, parcelasCentavos);
  return {
    impostoCentavos, taxasCentavos, totalCentavos,
    descontoPct: desconto,
    descontoSobre: sobreTotal ? 'total' : 'imposto',
    vistaCentavos, economiaCentavos, descontoEfetivoPct,
    parcelas: n, parcelasCentavos,
    taxaEquivalentePctMes: taxa,
    veredito: veredito(desconto, descontoEfetivoPct, taxa, n, taxasCentavos, sobreTotal),
  };
}

function veredito(descontoPct, efetivoPct, taxaPctMes, parcelas, taxasCentavos, sobreTotal) {
  const diluicao = !sobreTotal && taxasCentavos > 0 && descontoPct > 0
    ? ` Atenção: o desconto anunciado é ${formatarPct(descontoPct, descontoPct % 1 === 0 ? 0 : 2)}, mas como as taxas ficam integrais, o desconto efetivo sobre o total do carnê é ${formatarPct(efetivoPct)}.`
    : '';
  if (parcelas < 2) return `Sem parcelamento neste cenário: o pagamento é em cota única.${diluicao}`;
  if (descontoPct <= 0) {
    return `Sem desconto à vista, parcelar no carnê oficial não custa nada a mais — só não atrase, porque multa e juros de mora comem qualquer folga.${diluicao}`;
  }
  if (taxaPctMes === null) return `Compare o desconto efetivo com o rendimento do seu dinheiro antes de decidir.${diluicao}`;
  return `Abrir mão do desconto para parcelar equivale a pagar ${formatarPct(taxaPctMes)} ao mês. `
    + 'Se o dinheiro parado rende menos que isso (líquido de imposto), a cota única ganha. '
    + `Se pagar à vista esvazia sua reserva de emergência, parcelar sem juros pode ser o caminho prudente.${diluicao}`;
}

export function datasParcelas(primeiraIso, n) {
  if (typeof primeiraIso !== 'string' || !Number.isInteger(n) || n < 1 || n > 24) return [];
  const m = primeiraIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return [];
  const ano0 = Number(m[1]);
  const mes0 = Number(m[2]) - 1;
  const dia0 = Number(m[3]);
  const datas = [];
  for (let k = 0; k < n; k += 1) {
    const ultimoDia = new Date(Date.UTC(ano0, mes0 + k + 1, 0)).getUTCDate();
    const d = new Date(Date.UTC(ano0, mes0 + k, Math.min(dia0, ultimoDia)));
    while (d.getUTCDay() === 0 || d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 1);
    datas.push(d.toISOString().slice(0, 10));
  }
  return datas;
}
