/**
 * Regressão CLS (AUD-04, 21/12/2026): CLS local 0,058/0,445/0,134 porque
 * o main nascia vazio e o rodapé/cabeçalho saltavam quando o módulo
 * montava o app. Correção: hero pré-renderizado no HTML, main com altura
 * mínima de viewport e scrollbar-gutter estável.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

describe('CLS: estado inicial pré-renderizado', () => {
  it('hero já nasce no HTML, antes do módulo', () => {
    expect(html).toContain('class="capa-talao"');
    expect(html).toContain('IPTU 2027 sem susto');
    expect(html.indexOf('capa-talao')).toBeLessThan(html.indexOf('src/main.js'));
  });

  it('main reserva a viewport e a barra de rolagem não desloca o topo', () => {
    expect(css).toContain('min-height: 100dvh');
    expect(css).toContain('scrollbar-gutter: stable');
  });

  // AUD-04 23/12/2026: CLS 0,107 em 320px. O selo de rede trocava de
  // texto depois da pintura (Offline pronto para Online quando o
  // service worker não registra, ou para Você está offline) e, sem
  // largura reservada, o cabeçalho se rearranjava e deslocava a
  // navegação e o main. A caixa do selo reserva a largura do texto
  // mais longo, com o texto centrado.
  it('selo de rede reserva a largura do texto mais longo', () => {
    const bloco = css.match(/\.selo-talao-offline \{[^}]*\}/)?.[0] ?? '';
    expect(bloco).toContain('min-width: 10.25rem');
    expect(bloco).toContain('text-align: center');
    expect(bloco).toContain('white-space: nowrap');
    expect(html).toContain('id="selo-rede"');
    expect(html).toContain('Offline pronto');
  });
});
