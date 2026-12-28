// ESP-14 QA (A187, 28/12/2026): teste baseado em lista de verificação,
// ISTQB CTFL v4.0, seção 4.4.3. Regra central: desconto efetivo do IPTU.
// Lista: desconto só sobre o imposto; taxas integrais diluem o percentual;
// economia em centavos; cota única igual ao total menos a economia;
// soma das parcelas igual ao total; entrada inválida recusada.
// Cobertura declarada: 6 itens da lista, todos exercitados abaixo.
import { describe, expect, it } from 'vitest';
import { simular } from '../src/lib/calculo.js';

describe('lista de verificação do desconto efetivo', () => {
  const s = simular({ impostoCentavos: 300000, taxasCentavos: 30000, descontoPct: 20, descontoSobre: 'imposto', parcelas: 10 });
  it('economia incide só sobre o imposto', () => expect(s.economiaCentavos).toBe(60000));
  it('taxas integrais diluem o desconto efetivo', () => expect(s.descontoEfetivoPct).toBeCloseTo(18.18, 2));
  it('cota única fecha com total e economia', () => expect(s.vistaCentavos).toBe(s.totalCentavos - s.economiaCentavos));
  it('parcelas somam o total sem perda de centavo', () => {
    expect(s.parcelasCentavos.reduce((a, b) => a + b, 0)).toBe(s.totalCentavos);
  });
  it('sem desconto a cota única iguala o total', () => {
    const z = simular({ impostoCentavos: 100000, taxasCentavos: 10000, descontoPct: 0, descontoSobre: 'imposto', parcelas: 4 });
    expect(z.vistaCentavos).toBe(z.totalCentavos);
  });
  it('entrada inválida é recusada', () => expect(simular({ impostoCentavos: 0, parcelas: 3 })).toBeNull());
});
