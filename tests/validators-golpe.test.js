import { describe, expect, it } from 'vitest';
import { analisarMensagem, CHECKLIST_GUIA_OFICIAL } from '../src/lib/golpe.js';
import {
  parseParcelas, parsePercentual, parseValor, saneamentoInscricao, textoSeguro,
} from '../src/lib/validators.js';

describe('parseValor', () => {
  it('pt-BR com milhar e decimal', () => {
    expect(parseValor('3.000')).toBe(3000);
    expect(parseValor('3.000,50')).toBe(3000.5);
    expect(parseValor('R$ 480')).toBe(480);
    expect(parseValor('1940.5')).toBe(1940.5);
  });
  it('zero so quando permitido (taxas)', () => {
    expect(parseValor('0')).toBeNull();
    expect(parseValor('0', { permitirZero: true })).toBe(0);
  });
  it('rejeita lixo, negativo e teto', () => {
    expect(parseValor('abc')).toBeNull();
    expect(parseValor('-10')).toBeNull();
    expect(parseValor('')).toBeNull();
    expect(parseValor(null)).toBeNull();
    expect(parseValor('999.999.999')).toBeNull();
    expect(parseValor('<script>')).toBeNull();
  });
});

describe('parsePercentual e parseParcelas', () => {
  it('percentual', () => {
    expect(parsePercentual('20')).toBe(20);
    expect(parsePercentual('16,5%')).toBe(16.5);
    expect(parsePercentual('91')).toBeNull();
    expect(parsePercentual('x')).toBeNull();
  });
  it('parcelas 1..24', () => {
    expect(parseParcelas('10')).toBe(10);
    expect(parseParcelas(1)).toBe(1);
    expect(parseParcelas('0')).toBeNull();
    expect(parseParcelas('25')).toBeNull();
    expect(parseParcelas('x')).toBeNull();
  });
});

describe('saneamento', () => {
  it('inscricao remove markup e corta', () => {
    expect(saneamentoInscricao('<b>123</b>')).not.toContain('<');
    expect(saneamentoInscricao('x'.repeat(100))).toHaveLength(40);
    expect(saneamentoInscricao(null)).toBe('');
  });
  it('textoSeguro remove controles', () => {
    expect(textoSeguro('a\u0000b')).toBe('ab');
    expect(textoSeguro(42)).toBe('');
  });
});

describe('analisarMensagem — boleto falso IPTU', () => {
  it('exemplo classico de golpe: nao pague', () => {
    const r = analisarMensagem('URGENTE: segue o boleto do seu IPTU 2027 com 40% de desconto! Pague hoje pelo link bit.ly/iptu2027 e garanta seu QR Code Pix. Última chance!');
    expect(r.nivel).toBe('nao-pague');
    expect(r.risco).toBeGreaterThanOrEqual(50);
    expect(r.sinais.map((s) => s.id)).toContain('encurtador');
    expect(r.sinais.map((s) => s.id)).toContain('desconto-absurdo');
  });
  it('desconto de 20% nao e sinal absurdo', () => {
    const r = analisarMensagem('IPTU com 20% de desconto na cota unica, confira no site da prefeitura.');
    expect(r.sinais.map((s) => s.id)).not.toContain('desconto-absurdo');
  });
  it('vazio e texto limpo', () => {
    expect(analisarMensagem('').nivel).toBe('vazio');
    expect(analisarMensagem(null).nivel).toBe('vazio');
    expect(analisarMensagem('Lembrete: o carne chega em janeiro.').nivel).toBe('sem-sinal');
  });
  it('risco limitado a 100 e mensagem gigante cortada', () => {
    const r = analisarMensagem('urgente link https://x.y bit.ly/a 90% de desconto chave pix senha '.repeat(500));
    expect(r.risco).toBeLessThanOrEqual(100);
  });
  it('checklist fala de recebedor e DDA', () => {
    const texto = CHECKLIST_GUIA_OFICIAL.join(' ');
    expect(texto).toContain('RECEBEDOR');
    expect(texto).toContain('DDA');
    expect(texto).toContain('prefeitura');
  });
});
