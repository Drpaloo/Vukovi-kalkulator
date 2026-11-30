// Testovi firmi i plata (calc.js): firmDay, ecVpp, selfInc, jobInc, radInc.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

function sa(ctx, econ, firms) {
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), econ, firms });
}

test("motor nivoa 7 daje 168 PP dnevno", () => { // provereno: IZVORI.md (potvrđeno u igri)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "firmDay(7,null,1).mot"), 168);
});

test("bez radnika", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.deepEqual({ ...izracunaj(ctx, "firmDay(3,null,0.5)") }, { mot: 72, wPP: null, wage: null, motorDay: 36, workGross: 0, net: 36 });
});

test("sa radnicima", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = izracunaj(ctx, "firmDay(2,{production:10,wageCost:1.5,managerCost:0.5},0.2)");
  assert.equal(r.wPP, 240);
  assert.equal(r.wage, 48);
  assert.ok(Math.abs(r.motorDay - 9.6) < 1e-9); // 48*0,2 u pokretnom zarezu daje 9.600000000000001
  assert.equal(r.workGross, 48);
  assert.ok(Math.abs(r.net - 9.6) < 1e-9);
});

test("plata bez production-a", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = izracunaj(ctx, "firmDay(1,{wageCost:1},1)");
  assert.equal(r.wPP, null);
  assert.equal(r.workGross, 0);
  assert.equal(r.wage, 24);
  assert.equal(r.net, 0);
});

test("ecVpp", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const E = { items: { bread: { needs: { grain: 2 }, pp: 5 } }, prices: { bread: 10, grain: 1 }, book: {} };
  assert.equal(izracunaj(ctx, "ecVpp(E,'bread')", { E }), 1.6);
  const E2 = { ...E, book: { bread: { bid: 12 }, grain: { ask: 1.5 } } };
  assert.equal(izracunaj(ctx, "ecVpp(E,'bread')", { E: E2 }), 1.8);
  assert.equal(izracunaj(ctx, "ecVpp(E,'nepoznat')", { E }), 0);
});

test("selfInc i jobInc bez podataka", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "selfInc()"), 0);
  assert.equal(izracunaj(ctx, "jobInc()"), 0);
  assert.equal(izracunaj(ctx, "radInc()"), 0);
});

test("selfInc sa firmom", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  sa(ctx, { sk: { entR: 10, prod: 30 }, items: { bread: { needs: {}, pp: 1 } }, prices: { bread: 2 }, book: {} }, [{ item: "bread", bonus: 0 }]);
  assert.equal(izracunaj(ctx, "selfInc()"), 1440);
});

test("jobInc sa platom", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  sa(ctx, { sk: { enR: 10, prod: 30 }, jobW: 0.1 }, []);
  assert.equal(izracunaj(ctx, "jobInc()"), 72);
});
