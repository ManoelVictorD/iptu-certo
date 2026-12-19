// @vitest-environment jsdom
/**
 * Estados de interface (A95): carregando (loading), vazio (empty) e
 * erro (error) exercitados na UI real (src/main.js montado no jsdom):
 * erro de validação com role=alert e recuperação ao corrigir o valor;
 * vazio das simulações salvas com próxima ação.
 */
import { beforeAll, describe, expect, it } from 'vitest';

beforeAll(async () => {
  document.body.innerHTML =
    '<span id="selo-rede"></span><main id="app"></main><div id="toast"></div>';
  await import('../src/main.js');
});

function digitar(id, valor) {
  const campo = document.getElementById(id);
  campo.value = valor;
  campo.dispatchEvent(new window.Event('input', { bubbles: true }));
  return campo;
}

describe('estados de interface', () => {
  it('erro: valor inválido mostra alerta e corrigir recupera o resultado', () => {
    digitar('campo-imposto', 'abc');
    const alerta = document.querySelector('[role="alert"].talao-erro');
    expect(alerta).not.toBeNull();
    expect(alerta.textContent).toMatch(/Confira os valores/);
    digitar('campo-imposto', '3.000');
    expect(document.querySelector('[role="alert"].talao-erro')).toBeNull();
    expect(document.body.textContent).toMatch(/Cota única/);
  });

  it('erro: alíquota fora da faixa no modo venal mostra alerta próprio', () => {
    const botaoVenal = document.querySelector('[data-modo="venal"]');
    botaoVenal.click();
    digitar('campo-aliquota', '99');
    const alerta = document.querySelector('[role="alert"].talao-erro');
    expect(alerta).not.toBeNull();
    expect(alerta.textContent).toMatch(/alíquota do município/);
    document.querySelector('[data-modo="carne"]').click();
  });

  it('vazio: nenhuma simulação salva orienta a próxima ação', () => {
    expect(document.body.textContent).toMatch(/Nenhuma simulação salva ainda/);
  });

  it('carregando: shell monta sem skeleton preso e com conteúdo real', () => {
    expect(document.querySelector('.loading-skeleton')).toBeNull();
    expect(document.getElementById('app').textContent.length).toBeGreaterThan(200);
  });
});
