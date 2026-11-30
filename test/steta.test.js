// Testovi štete u bitci (calc.js): Dn, incBC, stats, sess.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const blizu = (x, ocek, naziv) =>
  assert.ok(Math.abs(x - ocek) < 1e-6, `${naziv}: dobijeno ${x}, očekivano ${ocek}`);

test("Dn(40) je 0,5", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "Dn(40)"), 0.5, "Dn(40)");
});

test("Dn(0) je 0", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "Dn(0)"), 0, "Dn(0)");
});

test("incBC bez kontrakta", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{bp:0.05})"), 0.25, "incBC");
});

test("incBC kontrakt ispod capa", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{ct:0.1,cap:10000,bp:0.05})"), 0.5, "incBC");
});

test("incBC kontrakt iznad capa", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  blizu(izracunaj(ctx, "incBC(5000,{ct:0.1,cap:2000,bp:0.05})"), 0.35, "incBC");
});

test("preciznost preko 100 prelazi u napad", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "BASE", { ...izracunaj(ctx, "BASE"), precision: 100 });
  // oružje 0, sva oprema boje 5 (rukavice daju 51–60 preciznosti), kvalitet 0,5, bez sopstvene opreme
  const st = izracunaj(ctx, "stats(0,5,0.5,false)");
  const B = izracunaj(ctx, "BASE");
  const visak = B.precision + st.P.gloves.v - 100;
  assert.equal(st.prec, 100);
  blizu(visak, 55.5, "višak preciznosti");
  blizu(st.atk, B.attack + st.P.weapon.atk + visak * 4, "atk");
  blizu(st.atk, 577.5, "atk zaključano");
});

test("crit chance preko 100 prelazi u crit damage", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "BASE", { ...izracunaj(ctx, "BASE"), cc: 100 });
  // najjače oružje (boja 5), sva oprema boje 5 (šlem daje crit damage), kvalitet 0,5, bez sopstvene opreme
  const st = izracunaj(ctx, "stats(5,5,0.5,false)");
  const B = izracunaj(ctx, "BASE");
  const visak = B.cc + st.P.weapon.cc - 100;
  assert.equal(st.cc, 100);
  blizu(visak, 45.5, "višak crit chancea");
  blizu(st.cd, B.cd + st.P.helmet.v + visak * 4, "cd");
  blizu(st.cd, 557.5, "cd zaključano");
});

test("sess karakterizacija", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  const r = izracunaj(ctx, 'sess({bonus:0,food:"bread",mine:"no"},2,2,"ammo",1,120,6,0.5)');
  const ocek = { dmg: 102570.225323283, h: 73, Y: 1405.071579771, hpHit: 2.6301369863013697, weapon: 14.3737, armor: 35.808, ammo: 61.32 };
  for (const k of Object.keys(ocek)) blizu(r[k], ocek[k], k);
});
