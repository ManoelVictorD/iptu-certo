// validators.js — entrada não confiável. Nada lança exceção com lixo.
import { LIMITE_VALOR } from './calculo.js';

export function parseValor(entrada, { permitirZero = false } = {}) {
  const minimoOk = (v) => (permitirZero ? v >= 0 : v > 0);
  if (typeof entrada === 'number') {
    return Number.isFinite(entrada) && minimoOk(entrada) && entrada <= LIMITE_VALOR ? entrada : null;
  }
  if (typeof entrada !== 'string') return null;
  let s = entrada.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (!s || /[^\d.,]/.test(s)) return null;
  if (s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
    if ((s.match(/\./g) ?? []).length > 1) return null;
  } else if ((s.match(/\./g) ?? []).length > 1) {
    s = s.replace(/\./g, '');
  } else if (/^\d+\.\d{3}$/.test(s)) {
    s = s.replace('.', '');
  }
  const valor = Number(s);
  if (!Number.isFinite(valor) || !minimoOk(valor) || valor > LIMITE_VALOR) return null;
  return valor;
}

export function parsePercentual(entrada) {
  if (typeof entrada === 'number') {
    return Number.isFinite(entrada) && entrada >= 0 && entrada <= 90 ? entrada : null;
  }
  if (typeof entrada !== 'string') return null;
  const s = entrada.trim().replace(/%$/, '').replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const valor = Number(s);
  return valor >= 0 && valor <= 90 ? valor : null;
}

export function parseParcelas(entrada) {
  const n = typeof entrada === 'string' ? Number.parseInt(entrada.trim(), 10) : entrada;
  return Number.isInteger(n) && n >= 1 && n <= 24 ? n : null;
}

export function saneamentoInscricao(entrada) {
  if (typeof entrada !== 'string') return '';
  return entrada.replace(/[^\w.\-/ ]/g, '').trim().slice(0, 40);
}

export function textoSeguro(entrada, teto = 500) {
  if (typeof entrada !== 'string') return '';
  return entrada.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').slice(0, teto);
}
