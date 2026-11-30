// Testovi dnevnog obračuna (calc.js): calc(s).
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const S = "{...REC,bonus:0,bp:0.05,pill:'no',weap:'2',armor:'2',ammo:'ammo',food:'bread',q1:50,mine:'no'}";

function ctxBezDnevnih() {
  const ctx = napravi();
  izracunaj(ctx, "woodIn.value='0'; poolIn.value='0'");
  return ctx;
}

test("net je konačan broj", () => {
  const ctx = ctxBezDnevnih();
  const r = izracunaj(ctx, `calc(${S})`);
  assert.ok(Number.isFinite(r.net));
  assert.ok(Number.isFinite(r.I));
  assert.ok(Number.isFinite(r.O));
});

test("firme iz D kad je polje prazno", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = ctxBezDnevnih();
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), firmsTotal: 12 });
  izracunaj(ctx, "firmMan.value=''");
  assert.equal(izracunaj(ctx, `calc(${S})`).inc.firms, 12);
  izracunaj(ctx, "firmMan.value='5'");
  assert.equal(izracunaj(ctx, `calc(${S})`).inc.firms, 5);
});

test("burst nema dnevnih prihoda", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = ctxBezDnevnih();
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), firmsTotal: 12 });
  const r = izracunaj(ctx, `calc({...${S},burst:true})`);
  assert.equal(r.inc.firms, 0);
  assert.equal(r.inc.rad, 0);
  assert.equal(r.inc.wooden, 0);
  assert.equal(r.out.pill, 41.9); // rezervna cena ask_cocain, zaključano 30. 11. 2026, nije nezavisno provereno
});

test("karakterizacija", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = ctxBezDnevnih();
  const r = izracunaj(ctx, `calc(${S})`);
  const f = (x) => +x.toFixed(6);
  assert.deepEqual({ dmg: f(r.dmg), I: f(r.I), O: f(r.O), net: f(r.net) }, { dmg: 179497.894316, I: 109.450934, O: 214.927975, net: -105.477041 });
});
