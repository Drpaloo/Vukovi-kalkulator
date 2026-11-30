// Testovi skilova (calc.js): ecoVal, skVal, skLv i SKD/SKK.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

// provereno: IZVORI.md (API gameConfig, 25-26. 11. 2026)
test("energy na nivou 5 je 150", () => {
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "ecoVal('energy',5)"), 150);
});

test("production na nivou 5 je 45", () => { // provereno: IZVORI.md (API gameConfig, 25-26. 11. 2026)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "ecoVal('production',5)"), 45);
});

test("management na nivou 5 je 6", () => { // provereno: IZVORI.md (API gameConfig, 25-26. 11. 2026)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "ecoVal('management',5)"), 6);
});

test("companies na nivou 5 je 7", () => { // provereno: IZVORI.md (API gameConfig, 25-26. 11. 2026)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "ecoVal('companies',5)"), 7);
});

test("eko skilovi na nivou 0", () => { // provereno: IZVORI.md (API gameConfig, 25-26. 11. 2026)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "ecoVal('energy',0)"), 100);
  assert.equal(izracunaj(ctx, "ecoVal('production',0)"), 30);
  assert.equal(izracunaj(ctx, "ecoVal('management',0)"), 1);
  assert.equal(izracunaj(ctx, "ecoVal('companies',0)"), 2);
});

test("skVal attack nivo 4 je 200", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "skVal('attack',4)"), 200);
});

test("skVal precision nivo 0 je 50", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "skVal('precision',0)"), 50);
});

test("skVal sa prestižnim pomakom SKOFF", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "SKOFF", { attack: 10 });
  assert.equal(izracunaj(ctx, "skVal('attack',4)"), 210);
});

test("skLv iz BASE kad nema SKL", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "skLv('attack')"), 9);
});
