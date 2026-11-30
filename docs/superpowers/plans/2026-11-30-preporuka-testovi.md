# Preporuka builda u calc.js + testovi — plan izvršenja

> **Za agente:** OBAVEZNA POD-VEŠTINA: superpowers:subagent-driven-development (preporučeno) ili superpowers:executing-plans. Koraci koriste `- [ ]`.

**Cilj:** Funkcije preporuke builda prelaze doslovno u `calc.js` i dobijaju karakterizacione testove.

**Arhitektura:** Isti obrazac kao `2026-11-30-calc-js-testovi`: klasičan skript `calc.js` deli globalni opseg sa `index.html`; testovi u `node:vm` kontekstu iz `test/okruzenje.js` (`napravi`, `postavi`, `izracunaj`, lažna polja `bp`, `ct`, `ctCap`, `mine`, `firmMan`, `woodIn`, `poolIn`).

**Tehnologije:** čist JS, Node 22 (`node --test "test/*.test.js"`).

**Dizajn:** `docs/superpowers/specs/2026-11-30-preporuka-testovi-design.md`

## Globalna ograničenja
- Nijedan znak premeštenog koda se ne menja; referenca je `git show 017e228:index.html` (main posle PR #34).
- Blokovi u `calc.js` idu istim redom kao u `index.html`, posle postojećeg sadržaja (pre `firmDay` nije bitno — dodaju se na kraj).
- Nijedna promenljiva ne sme biti deklarisana i u `calc.js` i u `index.html`.
- `calc.js` pri učitavanju samo deklariše.
- Zaključani testovi nose `// zaključano 30. 11. 2026, nije nezavisno provereno`.
- Srpski (latinica) za komentare, testove, commit poruke. Grana `preporuka-testovi`.
- Pri svakoj izmeni `calc.js` u istom PR-u: `calc.js?v=1` → `calc.js?v=2` (jednom).

## Fokus pregleda
1. `bestBuild` sa `NETMIN` većim od svakog salda vraća `null` (ne baca) — test u Zadatku 1.
2. Keš: drugi poziv sa istim ulazom vraća isti objekat; promena `BASE` daje novi rezultat — test u Zadatku 1.
3. `poolAuto` bez `POOLD` i bez `D.week.poolPerDay` vraća 76 — test u Zadatku 1.
4. `getCap()` sa praznim poljem je `Infinity`, sa „2” je 2000; `getBP()` sa „0,05” (zarez) je 0.05 — test u Zadatku 1.
5. Stranica i dalje radi: dugme „Nađi najbolje” i kartice preporuke bez JS grešaka — provera stranice u Zadatku 1.

---

### Task 1 (Zadatak 1): Premeštanje i testovi preporuke

**Fajlovi:**
- Izmeni: `index.html` — iseci tačno ove redove/deklaracije (traži po tekstu): `const QDEF=50;`, `const NO2=…;`, `function getBP…`, `function numF…`, `function getCT…`, `function getCap…`, red `let RECB=null,RECK="";`, red `let NETMIN=0;`, `const hasFit=…`, `function bestBuild(`, `function bestBuild0(…){…}` (ceo), `let DAYK="",DAYB=null;`, `function bestDay(…){…}` (ceo), `const QSTEP=…,QSL=…;`, `function tuneQ(…){…}` (ceo), `function firmKey…`, red `let WSRV=null,DSRV=null,POOLD=null,_pk="",_pr=null;`, `function poolRounds…`, `function poolAt…`, `function poolAuto…` (sa komentarima neposredno iznad svakog bloka). Red `let _ty=0,_lock=false;const yld=…` OSTAJE. `<script src="calc.js?v=1">` → `?v=2`.
- Izmeni: `calc.js` — dodaj blokove na kraj, redom kao u `index.html`.
- Napravi: `test/preporuka.test.js`
- Izmeni (po potrebi): `test/okruzenje.js` — samo ako `bestBuild`/`bestDay` traže još lažnih globala (npr. `bonus` polje); dodaj ih uz komentar.

**Interfejsi:** troši `napravi`, `postavi`, `izracunaj`; proizvodi (premešteno, bez izmena) `bestBuild(bonus,bpo)`, `bestDay(bonus)`, `tuneQ(st,extra)`, `poolAuto(dmg)`, `getBP()`, `getCT()`, `getCap()`.

- [ ] **Korak 1: Testovi koji padaju** `test/preporuka.test.js` (osim strukturnih, svi zaključani; vrednosti dobij jednim pokretanjem posle premeštanja):
  - `getCap prazno je beskonačno` → `ctCap.value=""` → `Infinity`; `"2"` → `2000`; `getBP` sa `bp.value="0,05"` → `0.05` (strukturni, ručno proverljivo)
  - `poolAuto bez podataka` → `POOLD=null`, `D.week={}` → `76`; `D.week={poolPerDay:50}` → `50`
  - `poolAuto sa uzorkom` → `POOLD={updated:"t",rounds:[{w:[[1000,"knife",null],[100,"gun",null]]}]}`, `D.week={itemsPerDay:2}`, `poolAuto(1000)` → zaključan broj
  - `bestBuild(70) sa FALLBACK` → zaključaj `s.weap`, `s.armor`, `s.ammo`, `s.food`, `s.pill`, i `r.dmg`, `r.net` (1e-6)
  - `bestBuild(0)` → isto
  - `bestBuild sa kontraktom` → `ct.value="0.1"`, `ctCap.value="2"`, `bp.value="0.05"`, `bestBuild(70)` → zaključano
  - `bestBuild bez plusa vraća null` → `postavi NETMIN=1e9` → `bestBuild(70) === null`
  - `keš` → dva poziva `bestBuild(70)` vraćaju isti objekat (`===`); posle `postavi("BASE",{...BASE,attack:BASE.attack+100})` i `postavi("RECK","")` rezultat ima veći `r.dmg`
  - `bestDay(70)` → zaključaj `fits`, `sB.weap/armor/ammo/food`, `sR.weap/armor/ammo/food`, `r.dmg`, `r.net`
  - `tuneQ` → za `{...REC,...NO2,bonus:70,bp:0,ct:0,cap:Infinity,pill:"yes",mine:"yes",q1:50}` zaključaj `qs1` objekat (deepEqual)
- [ ] **Korak 2:** `node --test test/preporuka.test.js` → PAD (`bestBuild is not defined`).
- [ ] **Korak 3:** Iseci blokove u `calc.js` bez izmene; promeni `?v=2`.
- [ ] **Korak 4:** `node --test "test/*.test.js"` → svi prolaze (29 starih + novi).
- [ ] **Korak 5: Provera „isti kod”:** svaki neprazan red `calc.js` osim zaglavlja i `firmDay` bloka postoji u `git show c69a204:index.html`; multiskup redova (`017e228:index.html` + `017e228:calc.js`) = (novi `index.html` + novi `calc.js`) osim promene `?v=1`→`?v=2`.
- [ ] **Korak 6: Provera stranice:** headless Chrome (`/usr/bin/google-chrome`, playwright) — original sa `017e228` i nova verzija, bez API-ja: isti tekst na svim tabovima i iste JS greške; zatim u obe pozovi `bestBuild(70)` i `bestDay(70)` i uporedi `JSON.stringify` rezultata → isto.
- [ ] **Korak 7: Commit:** `calc.js: preporuka builda (bestBuild, bestDay, tuneQ, poolAuto) i testovi`

### Task 2 (Zadatak 2): Dokumentacija

**Fajlovi:** `CLAUDE.md`, `README.md`, `docs/superpowers/specs/2026-11-30-calc-js-testovi-design.md` (odeljak „Odloženo”).

- [ ] **Korak 1:** U CLAUDE.md i README ukloni `bestBuild`/`bestBuild0`, `bestDay`, `tuneQ`, `poolAuto`/`poolAt`/`poolRounds` sa spiska „još u index.html”; napomena da `calc()` zove `poolAuto` iz `index.html` više ne važi — ukloni je. Ostaje `planEval`/`metaFor` sa `XPL`/`META`.
- [ ] **Korak 2:** U „Odloženo” dodaj: „Urađeno 30. 11. 2026 u `2026-11-30-preporuka-testovi`”.
- [ ] **Korak 3:** `grep -n "bestDay\|poolAuto" CLAUDE.md README.md` → nijedan pogodak u spisku „još u index.html”; `node --test "test/*.test.js"` zelen.
- [ ] **Korak 4: Commit:** `Dokumentacija: preporuka builda je u calc.js`
