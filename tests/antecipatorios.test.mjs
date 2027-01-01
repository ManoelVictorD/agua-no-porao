import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, EXEMPLOS, minutosAteLimiar } from "../src/lib/nucleo.js";

// Metamorfico: subir o nivel, mantendo o resto, nunca melhora a nota.
test("metamorfico: nivel maior nunca melhora a nota", () => {
  let anterior = Infinity;
  for (const nivelCm of [0, 2, 4, 5.6, 7, 8, 12]) {
    const r = analisar({ ...EXEMPLOS.seguro, nivelCm });
    assert.ok(r.nota <= anterior, `nivel ${nivelCm} melhorou a nota`);
    anterior = r.nota;
  }
});
// Golden: codigos do exemplo de risco congelados; mudanca de regra
// que altere o conjunto reprova aqui e exige revisao nomeada.
test("golden: achados do exemplo de risco", () => {
  const codigos = analisar(EXEMPLOS.risco).achados.map((a) => a.codigo);
  assert.deepEqual(codigos, ["A02", "A03", "A06", "A07", "A09", "A10", "A11"]);
  assert.deepEqual(analisar(EXEMPLOS.seguro).achados, []);
});
// Diferencial: minutosAteLimiar confere com a conta manual.
test("diferencial: tempo ate o limiar", () => {
  assert.equal(minutosAteLimiar(7, 8, 3), 20);
  assert.equal(minutosAteLimiar(8, 8, 3), 0);
  assert.equal(minutosAteLimiar(0, 8, 0), null);
});
