import { describe, expect, it } from 'vitest';
import {
  CIDADES_A_VERIFICAR, CIDADES_CONFIRMADAS, DATA_CONFERENCIA,
  buscarCidade, dataCotaUnica, diasAtePrazo, rotuloPrazo,
} from '../src/lib/dados.js';

describe('base confirmada (12/12/2026)', () => {
  it('tem exatamente as 4 cidades da analise', () => {
    expect(CIDADES_CONFIRMADAS.map((c) => c.id).sort()).toEqual([
      'campo-grande-ms', 'florianopolis-sc', 'natal-rn', 'pelotas-rs',
    ]);
  });
  it('Campo Grande 20% ate 11/01/2027 sem divida ativa', () => {
    const c = buscarCidade('campo-grande-ms');
    expect(c.descontoVista).toBe(20);
    expect(c.dataCotaUnica).toBe('2027-01-11');
    expect(c.condicao).toContain('dívida ativa');
  });
  it('Florianopolis 20% ate 05/01/2027', () => {
    const c = buscarCidade('florianopolis-sc');
    expect(c.descontoVista).toBe(20);
    expect(c.dataCotaUnica).toBe('2027-01-05');
  });
  it('Natal 16% ate 08/01/2027 so sobre imposto', () => {
    const c = buscarCidade('natal-rn');
    expect(c.descontoVista).toBe(16);
    expect(c.dataCotaUnica).toBe('2027-01-08');
    expect(c.descontoSobre).toBe('imposto');
    expect(c.condicao).toContain('taxa de lixo');
  });
  it('Pelotas 10% ate 21/12/2026', () => {
    const c = buscarCidade('pelotas-rs');
    expect(c.descontoVista).toBe(10);
    expect(c.dataCotaUnica).toBe('2026-12-21');
  });
  it('toda confirmada tem fonte, recebedor e canal', () => {
    for (const c of CIDADES_CONFIRMADAS) {
      expect(c.fonte).toContain('12/12/2026');
      expect(c.recebedorEsperado).toContain('Prefeitura');
      expect(c.canalOficial).toContain('.gov.br');
      expect(c.confirmado).toBe(true);
    }
    expect(DATA_CONFERENCIA).toBe('12/12/2026');
  });
  it('nenhuma confirmada inventa numero de parcelas', () => {
    for (const c of CIDADES_CONFIRMADAS) expect(c.parcelasMax).toBeUndefined();
  });
});

describe('a verificar — fora da vitrine, sem inventar', () => {
  it('cidade a verificar nao tem desconto nem data', () => {
    for (const c of CIDADES_A_VERIFICAR) {
      const b = buscarCidade(c.id);
      expect(b.confirmado).toBe(false);
      expect(b.descontoVista).toBeUndefined();
      expect(dataCotaUnica(b)).toBeNull();
      expect(diasAtePrazo(b, '2026-12-14')).toBeNull();
    }
  });
  it('buscarCidade rejeita lixo', () => {
    expect(buscarCidade('')).toBeNull();
    expect(buscarCidade(null)).toBeNull();
    expect(buscarCidade('<script>')).toBeNull();
  });
  it('ids unicos entre confirmadas e a verificar', () => {
    const ids = [...CIDADES_CONFIRMADAS, ...CIDADES_A_VERIFICAR].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('prazo', () => {
  it('dias ate o prazo de Pelotas', () => {
    const c = buscarCidade('pelotas-rs');
    expect(diasAtePrazo(c, '2026-12-14')).toBe(7);
    expect(diasAtePrazo(c, '2026-12-21')).toBe(0);
    expect(diasAtePrazo(c, '2026-12-22')).toBe(-1);
  });
  it('rotulos', () => {
    expect(rotuloPrazo(0)).toBe('vence hoje');
    expect(rotuloPrazo(1)).toBe('vence amanhã');
    expect(rotuloPrazo(7)).toBe('faltam 7 dias');
    expect(rotuloPrazo(-2)).toContain('vencido');
    expect(rotuloPrazo(null)).toContain('a verificar');
  });
  it('referencia invalida retorna null', () => {
    expect(diasAtePrazo(buscarCidade('natal-rn'), 'x')).toBeNull();
  });
});
