import { describe, expect, it } from 'vitest';
import {
  calcularIptu, datasParcelas, dividirParcelas, formatarBRL, formatarData,
  formatarPct, paraCentavos, simular, taxaEquivalenteMensal,
} from '../src/lib/calculo.js';

describe('formatacao', () => {
  it('formata BRL com milhar e centavos', () => {
    expect(formatarBRL(270000)).toBe('R$ 2.700,00');
    expect(formatarBRL(123456)).toBe('R$ 1.234,56');
    expect(formatarBRL(5)).toBe('R$ 0,05');
  });
  it('formata negativo e invalido', () => {
    expect(formatarBRL(-100)).toBe('-R$ 1,00');
    expect(formatarBRL(NaN)).toBe('-');
  });
  it('formata data ISO e rejeita lixo', () => {
    expect(formatarData('2027-01-11')).toBe('11/01/2027');
    expect(formatarData('11/01/2027')).toBe('-');
    expect(formatarData(null)).toBe('-');
  });
  it('formata percentual pt-BR', () => {
    expect(formatarPct(18.1818)).toBe('18,18%');
    expect(formatarPct(20, 0)).toBe('20%');
    expect(formatarPct(NaN)).toBe('-');
  });
  it('paraCentavos arredonda e rejeita negativo', () => {
    expect(paraCentavos(10.005)).toBe(1001);
    expect(paraCentavos(-1)).toBeNull();
    expect(paraCentavos('10')).toBeNull();
  });
});

describe('calcularIptu', () => {
  it('valor venal x aliquota', () => {
    expect(calcularIptu(300000, 1)).toBe(300000);
    expect(calcularIptu(200000, 0.5)).toBe(100000);
  });
  it('rejeita fora da faixa', () => {
    expect(calcularIptu(0, 1)).toBeNull();
    expect(calcularIptu(100000, 11)).toBeNull();
    expect(calcularIptu(NaN, 1)).toBeNull();
  });
});

describe('dividirParcelas', () => {
  it('soma exata com resto na ultima', () => {
    const p = dividirParcelas(100001, 3);
    expect(p.reduce((s, x) => s + x, 0)).toBe(100001);
    expect(p[2]).toBeGreaterThan(p[0]);
  });
  it('rejeita n invalido', () => {
    expect(dividirParcelas(1000, 0)).toBeNull();
    expect(dividirParcelas(1000, 25)).toBeNull();
    expect(dividirParcelas(-5, 3)).toBeNull();
  });
});

describe('simular — desconto efetivo com taxas', () => {
  it('Campo Grande: 20% sobre imposto, taxas integrais diluem', () => {
    const s = simular({ impostoCentavos: 300000, taxasCentavos: 30000, descontoPct: 20, descontoSobre: 'imposto', parcelas: 10 });
    expect(s.totalCentavos).toBe(330000);
    expect(s.economiaCentavos).toBe(60000);
    expect(s.vistaCentavos).toBe(270000);
    expect(s.descontoEfetivoPct).toBeCloseTo(18.18, 2);
  });
  it('Natal: 16% so sobre imposto, taxa de lixo integral', () => {
    const s = simular({ impostoCentavos: 200000, taxasCentavos: 50000, descontoPct: 16, descontoSobre: 'imposto', parcelas: 10 });
    expect(s.economiaCentavos).toBe(32000);
    expect(s.vistaCentavos).toBe(218000);
    expect(s.descontoEfetivoPct).toBeCloseTo(12.8, 5);
    expect(s.veredito).toContain('desconto efetivo');
  });
  it('desconto sobre total nao dilui', () => {
    const s = simular({ impostoCentavos: 200000, taxasCentavos: 50000, descontoPct: 16, descontoSobre: 'total', parcelas: 10 });
    expect(s.economiaCentavos).toBe(40000);
    expect(s.descontoEfetivoPct).toBeCloseTo(16, 5);
  });
  it('sem taxas, efetivo = anunciado', () => {
    const s = simular({ impostoCentavos: 300000, taxasCentavos: 0, descontoPct: 20, parcelas: 5 });
    expect(s.descontoEfetivoPct).toBeCloseTo(20, 5);
    expect(s.vistaCentavos).toBe(240000);
  });
  it('parcelas somam o total do carne', () => {
    const s = simular({ impostoCentavos: 123456, taxasCentavos: 789, descontoPct: 10, parcelas: 7 });
    expect(s.parcelasCentavos.reduce((a, b) => a + b, 0)).toBe(s.totalCentavos);
  });
  it('sem desconto: taxa equivalente zero e veredito proprio', () => {
    const s = simular({ impostoCentavos: 100000, descontoPct: 0, parcelas: 10 });
    expect(s.taxaEquivalentePctMes).toBe(0);
    expect(s.veredito).toContain('Sem desconto');
  });
  it('cota unica sem parcelamento', () => {
    const s = simular({ impostoCentavos: 100000, descontoPct: 10, parcelas: 1 });
    expect(s.veredito).toContain('cota única');
  });
  it('clampa desconto e parcelas absurdos', () => {
    const s = simular({ impostoCentavos: 100000, descontoPct: 500, parcelas: 99 });
    expect(s.descontoPct).toBe(90);
    expect(s.parcelas).toBe(24);
  });
  it('rejeita imposto invalido', () => {
    expect(simular({ impostoCentavos: 0, descontoPct: 10, parcelas: 5 })).toBeNull();
    expect(simular({ impostoCentavos: 100.5, descontoPct: 10, parcelas: 5 })).toBeNull();
    expect(simular()).toBeNull();
    expect(simular({ impostoCentavos: 100000, taxasCentavos: -1 })).toBeNull();
  });
});

describe('taxaEquivalenteMensal', () => {
  it('positiva quando parcelar abre mao do desconto', () => {
    const t = taxaEquivalenteMensal(240000, dividirParcelas(300000, 10));
    expect(t).toBeGreaterThan(1);
    expect(t).toBeLessThan(10);
  });
  it('zero quando total <= vista', () => {
    expect(taxaEquivalenteMensal(300000, dividirParcelas(300000, 10))).toBe(0);
  });
  it('null com entrada invalida', () => {
    expect(taxaEquivalenteMensal(0, [1, 2])).toBeNull();
    expect(taxaEquivalenteMensal(100, [100])).toBeNull();
    expect(taxaEquivalenteMensal(100, 'x')).toBeNull();
  });
});

describe('datasParcelas', () => {
  it('mensais a partir da cota unica, pula fim de semana', () => {
    const d = datasParcelas('2027-01-11', 3);
    expect(d[0]).toBe('2027-01-11');
    expect(d).toHaveLength(3);
    for (const iso of d) {
      const dia = new Date(`${iso}T00:00:00Z`).getUTCDay();
      expect(dia).not.toBe(0);
      expect(dia).not.toBe(6);
    }
  });
  it('ajusta dia 31 em mes curto', () => {
    const d = datasParcelas('2027-01-31', 2);
    expect(d[1].startsWith('2027-03')).toBe(true);
  });
  it('lixo retorna vazio', () => {
    expect(datasParcelas('x', 3)).toEqual([]);
    expect(datasParcelas('2027-01-11', 0)).toEqual([]);
  });
});
