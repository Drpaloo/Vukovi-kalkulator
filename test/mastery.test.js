// Testovi Mastery nivoa i XP (calc.js): masteryXp, masteryLevel, masteryRange.
// Izvor: zvanični članak v0.28.6-beta (nivo 51 = 10.000 XP, +20% po nivou, max 70, primeri) i unikhorne.dev/mastery (zajednica), 6. 12. 2026.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, izracunaj } = require("./okruzenje.js");

test("nivo 51 traži 10.000 XP, svaki sledeći 20% više", () => { // provereno: zvanični članak v0.28.6-beta, 5. 12. 2026
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryXp(1)"), 10000);
  assert.equal(izracunaj(ctx, "masteryXp(2)"), 12000);
  assert.equal(izracunaj(ctx, "masteryXp(3)"), 14400);
});

test("ukupno XP do nivoa 70", () => { // zaključano 6. 12. 2026, nije nezavisno provereno (vrednost sa unikhorne.dev/mastery)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryTotal(20)"), 1866879);
  assert.equal(izracunaj(ctx, "masteryTotal(5)"), 74416);
});

test("nikad prestižiran, nivo 50 sa 62.850 sačuvanog XP daje nivo 54 i 4 poena", () => { // provereno: primer iz zvaničnog članka v0.28.6-beta
  const ctx = napravi();
  const r = izracunaj(ctx, "masteryLevel(62850,0)");
  assert.equal(r.level, 54);
  assert.equal(r.points, 4);
});

test("nivo je ograničen na 70", () => { // provereno: zvanični članak v0.28.6-beta (max nivo 70)
  const ctx = napravi();
  const r = izracunaj(ctx, "masteryLevel(99999999,0)");
  assert.equal(r.level, 70);
  assert.equal(r.next, null);
});

test("poeni nikad nisu manji od prestiž poena", () => { // provereno: zvanični članak (prestiž poeni postaju mastery poeni, nikom manje)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryLevel(0,2)").points, 2);
});

test("prestižiran na dan 0 i 104 daje nivo 56 i 6 poena", () => { // nivo i poeni su iz zvaničnog članka; ulazi (osnovni i bonus XP) su izvedeni iz primera, nisu nezavisno provereni
  const ctx = napravi();
  // prvi uspon 65.000 XP sa bonusom 50%, drugi 30.000 XP sa bonusom 60%
  const r = izracunaj(ctx, "masteryFromParts(65000/1.5+30000/1.6, 65000*0.5/1.5+30000*0.6/1.6, 2)");
  assert.equal(r.level, 56);
  assert.equal(r.points, 6);
});

test("raspon za igrača nivo 28 sa jednim prestižem i 94.310 ukupnog XP-a", () => { // zaključano 6. 12. 2026, nije nezavisno provereno (isti brojevi kao unikhorne.dev/api/mastery)
  const ctx = napravi();
  const r = izracunaj(ctx, "masteryRange(94310,1)");
  assert.equal(r.low.level, 50);
  assert.equal(r.low.points, 1);
  assert.equal(r.low.xpOver50, 7710);
  assert.equal(r.high.xpOver50, 8995); // 5140 + 1,5 × 2570, zaokruženo
  assert.equal(r.low.next.xpRemaining, 2290);
  assert.equal(r.high.next.xpRemaining, 1005);
});

test("igrač ispod 50. nivoa bez prestiža nema Mastery procenu", () => { // zaključano 6. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = izracunaj(ctx, "masteryRange(50000,0)");
  assert.equal(r.low.level, 50);
  assert.equal(r.low.xpOver50, 0);
  assert.equal(r.high.xpOver50, 0);
});

test("početak nivoa iz profila: nivo 51 počinje na 96.600 XP", () => { // provereno: API user.getUserById Drpalo 6. 12. 2026 (leveling.level 51, leveling.xp 96600) uz zvanični članak (nivo 51 = 10.000 XP posle 86.600)
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryStartXp(1)"), 96600);
  assert.equal(izracunaj(ctx, "masteryStartXp(2)"), 108600);
});

test("masteryFromApi uzima nivo iz profila, ne iz procene", () => { // provereno: profil Drpalo 6. 12. 2026 (nivo 51, 1 prestiž)
  const ctx = napravi();
  const r = izracunaj(ctx, "masteryFromApi(51,96600,1)");
  assert.equal(r.level, 51);
  assert.equal(r.points, 1);
  assert.equal(r.startXp, 96600);
  assert.equal(r.nextXp, 108600);
  assert.equal(r.matches, true);
});

test("masteryFromApi javlja neslaganje praga i ne vraća ništa ispod 51", () => { // zaključano 6. 12. 2026, nije nezavisno provereno
  const ctx = napravi();
  assert.equal(izracunaj(ctx, "masteryFromApi(51,90000,0).matches"), false);
  assert.equal(izracunaj(ctx, "masteryFromApi(50,86600,0)"), null);
  assert.equal(izracunaj(ctx, "masteryFromApi(70,0,0).nextXp"), null);
});
