// Testovi preporuke builda (calc.js): getBP, getCap, poolAuto, bestBuild, bestDay, tuneQ.
const test = require("node:test");
const assert = require("node:assert/strict");
const { napravi, postavi, izracunaj } = require("./okruzenje.js");

const B70 = { s: ["3", "2", "light", "steak", "yes"], dmg: 604830.5401199032, net: 8.95714059524903 };
const B0 = { s: ["3", "2", "light", "steak", "yes"], dmg: 355782.6706587664, net: 8.95714059524903 };
const BCT = { s: ["0", "3", "none", "steak", "yes"], dmg: 649354.9653322541, net: 2.3550606504258553 };
const DAY = { fits: true, sB: ["1", "3", "light", "steak"], sR: ["0", "2", "none", "bread"], dmg: 604714.394745409, net: 0.618864828100925 };
const TUNE = { weapon: 0.5, helmet: 0.5, chest: 0.5, pants: 0.5, boots: 0.5, gloves: 0.5 };

const json = (o) => JSON.parse(JSON.stringify(o));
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

test("poolAuto van raspona uzorka", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "POOLD", { updated: "t", rounds: [{ w: [[1000, "knife", null], [100, "gun", null]] }] });
  postavi(ctx, "D", { ...izracunaj(ctx, "D"), week: { itemsPerDay: 2 } });
  assert.equal(izracunaj(ctx, "poolAuto(10)"), 0); // šteta po rundi ispod najmanjeg unosa
  assert.equal(izracunaj(ctx, "poolAuto(100000)"), 3.2); // iznad najvećeg: prvi predmet
});

test("bestDay bez dostižnog NETMIN vraća fits:false", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "NETMIN", 1e9);
  const o = json(izracunaj(ctx, "(()=>{const x=bestDay(70);return{fits:x.fits,dmg:x.r.dmg,net:x.r.net,sB:[x.sB.weap,x.sB.armor,x.sB.ammo,x.sB.food],sR:[x.sR.weap,x.sR.armor,x.sR.ammo,x.sR.food]}})()"));
  assert.equal(o.fits, false);
  assert.deepEqual(o.sB, ["0", "1", "none", "bread"]);
  assert.deepEqual(o.sR, ["0", "1", "none", "bread"]);
  bliski(o.dmg, 243462.52366894082);
  bliski(o.net, 131.50929759651868);
});

test("bestBuild sa NETMIN=20", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "NETMIN", 20);
  const o = json(izracunaj(ctx, "(()=>{const x=bestBuild(70);return{s:x.s,dmg:x.r.dmg,net:x.r.net}})()"));
  assert.deepEqual([o.s.weap, o.s.armor, o.s.ammo, o.s.food, o.s.pill], ["2", "2", "light", "steak", "yes"]);
  bliski(o.dmg, 527467.383724983);
  bliski(o.net, 43.213120595248995);
});

test("bestDay sa NETMIN=20", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = napravi();
  postavi(ctx, "NETMIN", 20);
  const o = json(izracunaj(ctx, "(()=>{const x=bestDay(70);return{fits:x.fits,sB:x.sB,sR:x.sR,dmg:x.r.dmg,net:x.r.net}})()"));
  assert.equal(o.fits, true);
  assert.deepEqual([o.sB.weap, o.sB.armor, o.sB.ammo, o.sB.food], ["2", "3", "light", "bread"]);
  assert.deepEqual([o.sR.weap, o.sR.armor, o.sR.ammo, o.sR.food], ["0", "1", "none", "bread"]);
  bliski(o.dmg, 550806.0097130217);
  bliski(o.net, 21.498014359958916);
});

// oprema sa cenama po kvalitetu (a + b*q), pa hasFit() važi i kvalitet po komadu menja izbor
function sKvalitetom() {
  const ctx = napravi();
  postavi(ctx, "D", izracunaj(ctx, "(()=>{const e={};for(const [k,v] of Object.entries(FALLBACK.equipment))e[k]={...v,a:v.price,b:v.price*0.1};return {...D,equipment:e}})()"));
  return ctx;
}
const SVE1 = { weapon: 1, helmet: 1, chest: 1, pants: 1, boots: 1, gloves: 1 };

test("tuneQ sa cenama po kvalitetu pomera komade", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = sKvalitetom();
  const qs1 = json(izracunaj(ctx, "tuneQ({...REC,...NO2,weap:'2',armor:'2',ammo:'light',food:'steak',bonus:70,bp:0,ct:0,cap:Infinity,pill:'yes',mine:'yes',q1:50}).qs1"));
  assert.ok(Object.values(qs1).some((v) => v !== 0.5));
  assert.deepEqual(qs1, SVE1);
});

test("bestBuild(70) sa cenama po kvalitetu", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = sKvalitetom();
  const o = json(izracunaj(ctx, "(()=>{const x=bestBuild(70);return{s:x.s,dmg:x.r.dmg,net:x.r.net}})()"));
  assert.deepEqual([o.s.weap, o.s.armor, o.s.ammo, o.s.food, o.s.pill], ["2", "2", "light", "steak", "yes"]);
  assert.deepEqual(o.s.qs1, SVE1);
  bliski(o.dmg, 627540.4001790001);
  bliski(o.net, 34.37597446367542);
});

test("bestDay(70) sa cenama po kvalitetu", () => { // zaključano 30. 11. 2026, nije nezavisno provereno
  const ctx = sKvalitetom();
  const o = json(izracunaj(ctx, "(()=>{const x=bestDay(70);return{fits:x.fits,sB:x.sB,sR:x.sR,dmg:x.r.dmg,net:x.r.net}})()"));
  assert.equal(o.fits, true);
  assert.deepEqual([o.sB.weap, o.sB.armor, o.sB.ammo, o.sB.food], ["3", "2", "light", "fish"]);
  assert.deepEqual([o.sR.weap, o.sR.armor, o.sR.ammo, o.sR.food], ["0", "2", "none", "steak"]);
  assert.deepEqual(o.sB.qs1, SVE1);
  assert.deepEqual(o.sR.qs1, SVE1);
  bliski(o.dmg, 673373.604204);
  bliski(o.net, 0.4925812331004522);
});

// ---- režimi Farm / Sustain / Push (7. 12. 2026) ----
const PREGLED = "(()=>{const x=bestBuild(70);return x&&{s:x.s,dmg:x.r.dmg,net:x.r.net}})()";
const uRezimu = (ctx, mode, netmin = 0) => { postavi(ctx, "MODE", mode); postavi(ctx, "NETMIN", netmin); return json(izracunaj(ctx, PREGLED)); };

test("MODE je podrazumevano sustain", () => {
  assert.equal(izracunaj(napravi(), "MODE"), "sustain");
});

test("bestBuild push: šteta >= sustain, saldo <= sustain", () => {
  const ctx = napravi();
  const su = uRezimu(ctx, "sustain"), pu = uRezimu(ctx, "push");
  assert.ok(pu.dmg >= su.dmg - 1e-9, `${pu.dmg} < ${su.dmg}`);
  assert.ok(pu.net <= su.net + 1e-9, `${pu.net} > ${su.net}`);
});

test("bestBuild farm: saldo >= sustain saldo i >= svaki drugi režim", () => {
  const ctx = napravi();
  const su = uRezimu(ctx, "sustain"), pu = uRezimu(ctx, "push"), fa = uRezimu(ctx, "farm");
  assert.ok(fa.net >= su.net - 1e-9 && fa.net >= pu.net - 1e-9, `farm ${fa.net}, sustain ${su.net}, push ${pu.net}`);
});

test("bestBuild push sa NETMIN=1e9 nije null (push koristi PUSHMIN)", () => {
  assert.notEqual(uRezimu(napravi(), "push", 1e9), null);
});

test("bestBuild farm sa NETMIN=1e9 nije null", () => {
  assert.notEqual(uRezimu(napravi(), "farm", 1e9), null);
});

test("promena MODE menja keš", () => {
  const ctx = napravi();
  postavi(ctx, "MODE", "sustain");
  const a = izracunaj(ctx, "bestBuild(70)");
  postavi(ctx, "MODE", "push");
  const b = izracunaj(ctx, "bestBuild(70)");
  assert.notEqual(a, b);
});

test("režimi sa Mastery nivoom 11 na Attack daju konačne brojeve, push >= sustain", () => {
  const ctx = napravi();
  postavi(ctx, "BASE", izracunaj(ctx, "({...BASE,attack:SKD.attack[1]+11*SKD.attack[2]})"));
  const su = uRezimu(ctx, "sustain"), pu = uRezimu(ctx, "push"), fa = uRezimu(ctx, "farm");
  for (const o of [su, pu, fa]) assert.ok(Number.isFinite(o.dmg) && Number.isFinite(o.net));
  assert.ok(pu.dmg >= su.dmg - 1e-9);
});

const DAN = "(()=>{const x=bestDay(70);return x&&{fits:x.fits,dmg:x.r.dmg,net:x.r.net}})()";
const danU = (ctx, mode, netmin = 0) => { postavi(ctx, "MODE", mode); postavi(ctx, "NETMIN", netmin); return json(izracunaj(ctx, DAN)); };

test("bestDay push: šteta >= sustain, saldo <= sustain, fits", () => {
  const ctx = napravi();
  const su = danU(ctx, "sustain"), pu = danU(ctx, "push");
  assert.ok(pu.fits);
  assert.ok(pu.dmg >= su.dmg - 1e-9 && pu.net <= su.net + 1e-9, `${JSON.stringify([su, pu])}`);
});

test("bestDay farm: saldo >= sustain i push saldo, fits", () => {
  const ctx = napravi();
  const su = danU(ctx, "sustain"), pu = danU(ctx, "push"), fa = danU(ctx, "farm");
  assert.ok(fa.fits);
  assert.ok(fa.net >= su.net - 1e-9 && fa.net >= pu.net - 1e-9, `${JSON.stringify([su, pu, fa])}`);
});

test("bestDay farm i push sa NETMIN=1e9 imaju fits:true", () => {
  const ctx = napravi();
  assert.equal(danU(ctx, "farm", 1e9).fits, true);
  assert.equal(danU(ctx, "push", 1e9).fits, true);
});

test("bestDay: promena MODE menja keš", () => {
  const ctx = napravi();
  postavi(ctx, "MODE", "sustain");
  const a = izracunaj(ctx, "bestDay(70)");
  postavi(ctx, "MODE", "farm");
  assert.notEqual(a, izracunaj(ctx, "bestDay(70)"));
});

test("sa cenama po kvalitetu: farm saldo >= sustain, push šteta >= sustain (bestBuild i bestDay)", () => {
  const ctx = sKvalitetom();
  const b = (m) => uRezimu(ctx, m), d = (m) => danU(ctx, m);
  const bs = b("sustain"), bp = b("push"), bf = b("farm");
  assert.ok(bp.dmg >= bs.dmg - 1e-9 && bf.net >= bs.net - 1e-9, JSON.stringify([bs, bp, bf]));
  const ds = d("sustain"), dp = d("push"), df = d("farm");
  assert.ok(dp.dmg >= ds.dmg - 1e-9 && df.net >= ds.net - 1e-9, JSON.stringify([ds, dp, df]));
});

test("push poštuje PUSHMIN: saldo dana nije ispod −PUSHMIN", () => {
  const ctx = napravi();
  for (const lim of [0, 400, 5000]) {
    postavi(ctx, "PUSHMIN", lim);
    const b = uRezimu(ctx, "push"), d = danU(ctx, "push");
    assert.ok(b.net >= -lim - 1e-9, `bestBuild ${b.net} < −${lim}`);
    assert.ok(d.net >= -lim - 1e-9, `bestDay ${d.net} < −${lim}`);
  }
});

test("push sa PUSHMIN=0 je isti kao sustain sa NETMIN=0", () => {
  const ctx = napravi();
  postavi(ctx, "PUSHMIN", 0);
  const p = uRezimu(ctx, "push"), s = uRezimu(ctx, "sustain", 0);
  assert.deepEqual(p.s, s.s);
  bliski(p.dmg, s.dmg);
});

test("veći PUSHMIN ne daje manju štetu, a promena PUSHMIN menja keš", () => {
  const ctx = napravi();
  postavi(ctx, "PUSHMIN", 400);
  const a = uRezimu(ctx, "push"), ka = izracunaj(ctx, "bestBuild(70)");
  postavi(ctx, "PUSHMIN", 5000);
  const b = json(izracunaj(ctx, PREGLED)), kb = izracunaj(ctx, "bestBuild(70)");
  assert.ok(b.dmg >= a.dmg - 1e-9);
  assert.notEqual(ka, kb);
});

test("push sa nedostižnim limitom: bestBuild null, bestDay fits:false", () => {
  const ctx = napravi();
  postavi(ctx, "PUSHMIN", -1e9);
  assert.equal(uRezimu(ctx, "push"), null);
  assert.equal(danU(ctx, "push").fits, false);
});

test("farm saldo >= saldo svakog sustain izbora (NETMIN od −1e9 do 100)", () => {
  const ctx = napravi();
  const fa = uRezimu(ctx, "farm");
  for (const m of [-1e9, -100, 0, 20, 100]) {
    const su = uRezimu(ctx, "sustain", m);
    if (su) assert.ok(fa.net >= su.net - 1e-9, `farm ${fa.net} < sustain(${m}) ${su.net}`);
  }
});

test("tuneQ: farm ne smanjuje saldo, push ne traži minimum (cene po kvalitetu)", () => {
  const ctx = sKvalitetom();
  const st = "{...REC,...NO2,weap:'2',armor:'2',ammo:'light',food:'steak',bonus:70,bp:0,ct:0,cap:Infinity,pill:'yes',mine:'yes',q1:50}";
  const nad = (mode, netmin) => { postavi(ctx, "MODE", mode); postavi(ctx, "NETMIN", netmin); postavi(ctx, "PUSHMIN", 400);
    return json(izracunaj(ctx, `(()=>{const s0=${st},s=tuneQ(s0);return{n0:calc(s0).net,n:calc(s).net,d0:calc(s0).dmg,d:calc(s).dmg}})()`)); };
  const f = nad("farm", 0), p = nad("push", 1e9);
  assert.ok(f.n >= f.n0 - 1e-9, `farm ${f.n} < ${f.n0}`);
  assert.ok(p.d >= p.d0 - 1e-9 && p.n >= -400 - 1e-9, JSON.stringify(p));
});
