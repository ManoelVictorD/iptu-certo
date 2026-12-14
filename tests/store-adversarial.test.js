import { describe, expect, it } from 'vitest';
import { simular } from '../src/lib/calculo.js';
import { exportarJSON, importarJSON, normalizarSimulacao } from '../src/lib/store.js';

const valida = {
  id: 'sim-1', cidadeId: 'natal-rn', impostoCentavos: 200000, taxasCentavos: 50000,
  descontoPct: 16, descontoSobre: 'imposto', parcelas: 10, criadaEm: '2026-12-14T00:00:00.000Z',
};

describe('normalizarSimulacao', () => {
  it('aceita valida e preserva campos', () => {
    expect(normalizarSimulacao(valida)).toEqual(valida);
  });
  it('rejeita lixo e injecao', () => {
    expect(normalizarSimulacao(null)).toBeNull();
    expect(normalizarSimulacao([])).toBeNull();
    expect(normalizarSimulacao({ ...valida, cidadeId: '<script>' })).toBeNull();
    expect(normalizarSimulacao({ ...valida, impostoCentavos: -5 })).toBeNull();
    expect(normalizarSimulacao({ ...valida, impostoCentavos: 1.5 })).toBeNull();
  });
  it('clampa desconto/parcelas e saneia sobre', () => {
    const n = normalizarSimulacao({ ...valida, descontoPct: 9999, parcelas: 999, descontoSobre: 'x' });
    expect(n.descontoPct).toBe(90);
    expect(n.parcelas).toBe(24);
    expect(n.descontoSobre).toBe('imposto');
  });
  it('descarta campo extra adulterado', () => {
    const n = normalizarSimulacao({ ...valida, __proto__: { admin: true }, extra: '<img>' });
    expect(n.extra).toBeUndefined();
    expect(Object.keys(n).sort()).toEqual([
      'cidadeId', 'criadaEm', 'descontoPct', 'descontoSobre', 'id',
      'impostoCentavos', 'parcelas', 'taxasCentavos',
    ]);
  });
});

describe('exportar/importar JSON', () => {
  it('round-trip', () => {
    const texto = exportarJSON([valida]);
    expect(JSON.parse(texto).app).toBe('iptu-certo');
    expect(importarJSON(texto)).toEqual([valida]);
  });
  it('importacao hostil nao quebra nem injeta', () => {
    expect(importarJSON('nao e json')).toEqual([]);
    expect(importarJSON('x'.repeat(200001))).toEqual([]);
    expect(importarJSON(JSON.stringify({ simulacoes: [{ cidadeId: '<svg>', impostoCentavos: 1 }] }))).toEqual([]);
    expect(importarJSON(null)).toEqual([]);
  });
  it('simulacao importada simula igual', () => {
    const [imp] = importarJSON(exportarJSON([valida]));
    const s = simular(imp);
    expect(s.vistaCentavos).toBe(218000);
  });
});

describe('auditoria 14/12 — teto e ids únicos', () => {
  it('imposto acima do teto é rejeitado na normalização', () => {
    expect(normalizarSimulacao({ ...valida, impostoCentavos: 100_000_001 * 100 })).toBeNull();
    const n = normalizarSimulacao({ ...valida, taxasCentavos: 100_000_001 * 100 });
    expect(n.taxasCentavos).toBe(0);
  });
  it('ids duplicados na importação são regenerados', () => {
    const lista = importarJSON(JSON.stringify([valida, valida, valida]));
    expect(lista).toHaveLength(3);
    expect(new Set(lista.map((s) => s.id)).size).toBe(3);
  });
});
