// Testovi Mastery poena u skilovima (calc.js): cena bonus nivoa, vrednost skila sa Mastery nivoom, poeni po nivou posle 50.
// Izvor: zvanični članak v0.28.6-beta (Mastery poen se troši kao prestiž poen: 1, 2, 4, 8 po bonus nivou; nivoi 51-70 daju po 1 mastery poen, ne skill poene)
// i Drpalo (6. 12. 2026, igra): Mastery poen dodaje jedan nivo na skil i može iznad 10.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

test("cena bonus nivoa 1, 2, 4, 8 (ukupno 1, 3, 7, 15)", () => { // zaključano 6. 12. 2026, nije nezavisno provereno (članak ne navodi iznad 8)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryBonusCost(1)"), 1);
  assert.equal(izracunaj(ctx, "masteryBonusCost(2)"), 2);
  assert.equal(izracunaj(ctx, "masteryBonusCost(3)"), 4);
  assert.equal(izracunaj(ctx, "masteryBonusCost(4)"), 8);
  assert.equal(izracunaj(ctx, "masteryBonusTotal(3)"), 7);
  assert.equal(izracunaj(ctx, "masteryBonusTotal(0)"), 0);
});

test("Mastery nivo dodaje jedan nivo skila preko 10", () => { // Drpalo, igra, 6. 12. 2026
  const ctx = napravi();
  postavi(ctx, "MAST", { loot: 1, armor: 2 });
  assert.equal(izracunaj(ctx, "skVal('loot',10)"), 5 + 11 * 2);
  assert.equal(izracunaj(ctx, "skVal('armor',10)"), 12 * 6);
  assert.equal(izracunaj(ctx, "skVal('attack',10)"), 100 + 10 * 25);
});

test("Mastery nivo na eko skilu", () => { // Drpalo, igra, 6. 12. 2026
  const ctx = napravi();
  postavi(ctx, "MAST", { production: 1 });
  assert.equal(izracunaj(ctx, "ecoVal('production',10)"), 30 + 3 * 11);
  assert.equal(izracunaj(ctx, "ecoVal('management',10)"), 11);
});

test("posle 50. nivoa nema skill poena, nego po 1 mastery poen", () => { // zvanični članak v0.28.6-beta
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "planPts(48,50)"), 8);
  assert.equal(izracunaj(ctx, "planPts(48,53)"), 8);
  assert.equal(izracunaj(ctx, "planPts(51,55)"), 0);
  assert.equal(izracunaj(ctx, "planMast(48,53)"), 3);
  assert.equal(izracunaj(ctx, "planMast(51,55)"), 4);
  assert.equal(izracunaj(ctx, "planMast(30,50)"), 0);
});

test("najveći broj Mastery nivoa koji staje u poene", () => { // zaključano 6. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryBonusMax(0)"), 0);
  assert.equal(izracunaj(ctx, "masteryBonusMax(1)"), 1);
  assert.equal(izracunaj(ctx, "masteryBonusMax(6)"), 2);
  assert.equal(izracunaj(ctx, "masteryBonusMax(7)"), 3);
});
