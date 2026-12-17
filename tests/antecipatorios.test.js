// Testes antecipatórios (A109): metamórfico + combinatorial.
import { describe, expect, it } from "vitest";
import { simular } from "../src/lib/calculo.js";

describe("antecipatorios: metamorfico do simulador", () => {
  it("dobrar imposto e taxas dobra a cota única (metamorfico)", () => {
    const a = simular({ impostoCentavos: 300000, taxasCentavos: 30000, descontoPct: 20, parcelas: 10 });
    const b = simular({ impostoCentavos: 600000, taxasCentavos: 60000, descontoPct: 20, parcelas: 10 });
    expect(b.vistaCentavos).toBe(a.vistaCentavos * 2);
  });
  it("desconto maior nunca aumenta a cota única (combinatorial)", () => {
    let anterior = Infinity;
    for (const descontoPct of [0, 5, 10, 20, 50, 90]) {
      const r = simular({ impostoCentavos: 300000, taxasCentavos: 30000, descontoPct, parcelas: 1 });
      expect(r.vistaCentavos).toBeLessThanOrEqual(anterior);
      anterior = r.vistaCentavos;
    }
  });
});
