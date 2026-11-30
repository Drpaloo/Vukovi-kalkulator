// Testovi preporuke builda (calc.js): getBP, getCap, poolAuto, bestBuild, bestDay, tuneQ.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const B70 = { s: ["3", "2", "light", "steak", "yes"], dmg: 604830.5401199032, net: 8.95714059524903 };
const B0 = { s: ["3", "2", "light", "steak", "yes"], dmg: 355782.6706587664, net: 8.95714059524903 };
const BCT = { s: ["0", "3", "none", "steak", "yes"], dmg: 649354.9653322541, net: 2.3550606504258553 };
const DAY = { fits: true, sB: ["1", "3", "light", "steak"], sR: ["0", "2", "none", "bread"], dmg: 604714.394745409, net: 0.618864828100925 };
const TUNE = { weapon: 0.5, helmet: 0.5, chest: 0.5, pants: 0.5, boots: 0.5, gloves: 0.5 };

const bliski = (a, b) => assert.ok(Math.abs(a - b) <= 1e-6, `${a} != ${b}`);

test("getCap prazno je beskonačno", () => {
  const ctx = napravi();
  izracunaj(ctx, "ctCap.value=''");
  assert.equal(izracunaj(ctx, "getCap()"), Infinity);
});

test("getCap sa 2 je 2000", () => {
  const ctx = napravi();
  izracunaj(ctx, "ctCap.value='2'");
  assert.equal(izracunaj(ctx, "getCap()"), 2000);
});

test("getBP prihvata zarez", () => {
  const ctx = napravi();
  izracunaj(ctx, "bp.value='0,05'");
  assert.equal(izracunaj(ctx, "getBP()"), 0.05);
});

test("poolAuto bez podataka", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "POOLD", null);
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), week: {} });
  assert.equal(izracunaj(ctx, "poolAuto(1000)"), 76);
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), week: { poolPerDay: 50 } });
  assert.equal(izracunaj(ctx, "poolAuto(1000)"), 50);
});

test("poolAuto sa uzorkom", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "POOLD", { updated: "t", rounds: [{ w: [[1000, "knife", null], [100, "gun", null]] }] });
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), week: { itemsPerDay: 2 } });
  assert.equal(izracunaj(ctx, "poolAuto(1000)"), 8.928);
});

test("bestBuild(70) sa FALLBACK", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const o = izracunaj(ctx, "(()=>{const x=bestBuild(70);return{s:x.s,dmg:x.r.dmg,net:x.r.net}})()");
  assert.deepEqual([o.s.weap, o.s.armor, o.s.ammo, o.s.food, o.s.pill], B70.s);
  bliski(o.dmg, B70.dmg);
  bliski(o.net, B70.net);
});

test("bestBuild(0) sa FALLBACK", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const o = izracunaj(ctx, "(()=>{const x=bestBuild(0);return{s:x.s,dmg:x.r.dmg,net:x.r.net}})()");
  assert.deepEqual([o.s.weap, o.s.armor, o.s.ammo, o.s.food, o.s.pill], B0.s);
  bliski(o.dmg, B0.dmg);
  bliski(o.net, B0.net);
});

test("bestBuild sa kontraktom", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  izracunaj(ctx, "ct.value='0.1'; ctCap.value='2'; bp.value='0.05'");
  const o = izracunaj(ctx, "(()=>{const x=bestBuild(70);return{s:x.s,dmg:x.r.dmg,net:x.r.net}})()");
  assert.deepEqual([o.s.weap, o.s.armor, o.s.ammo, o.s.food, o.s.pill], BCT.s);
  bliski(o.dmg, BCT.dmg);
  bliski(o.net, BCT.net);
});

test("bestBuild bez plusa vraća null", () => {
  const ctx = napravi();
  postavi(ctx, "NETMIN", 1e9);
  assert.equal(izracunaj(ctx, "bestBuild(70)"), null);
});

test("keš: isti ulaz vraća isti objekat, promena BASE novi rezultat", () => {
  const ctx = napravi();
  const a = izracunaj(ctx, "bestBuild(70)"), b = izracunaj(ctx, "bestBuild(70)");
  assert.equal(a, b);
  postavi(ctx, "BASE", izracunaj(ctx, "({...BASE,attack:BASE.attack+100})"));
  postavi(ctx, "RECK", "");
  const c = izracunaj(ctx, "bestBuild(70)");
  assert.ok(c.r.dmg > a.r.dmg);
});

test("bestDay(70) sa FALLBACK", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const o = izracunaj(ctx, "(()=>{const x=bestDay(70);return{fits:x.fits,sB:x.sB,sR:x.sR,dmg:x.r.dmg,net:x.r.net}})()");
  assert.equal(o.fits, DAY.fits);
  assert.deepEqual([o.sB.weap, o.sB.armor, o.sB.ammo, o.sB.food], DAY.sB);
  assert.deepEqual([o.sR.weap, o.sR.armor, o.sR.ammo, o.sR.food], DAY.sR);
  bliski(o.dmg, DAY.dmg);
  bliski(o.net, DAY.net);
});

test("tuneQ po komadu", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const o = izracunaj(ctx, "tuneQ({...REC,...NO2,bonus:70,bp:0,ct:0,cap:Infinity,pill:'yes',mine:'yes',q1:50}).qs1");
  assert.deepEqual(JSON.parse(JSON.stringify(o)), TUNE);
});
