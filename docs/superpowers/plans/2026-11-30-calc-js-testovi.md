# Formule u calc.js + testovi — plan izvršenja

> **Za agente:** OBAVEZNA POD-VEŠTINA: superpowers:subagent-driven-development (preporučeno) ili superpowers:executing-plans, zadatak po zadatak. Koraci koriste `- [ ]` za praćenje.

**Cilj:** Formule kalkulatora prelaze doslovno u `calc.js`, pokrivene Node testovima koji se pokreću na GitHubu, a `CLAUDE.md` propisuje postupak rada.

**Arhitektura:** `calc.js` je klasičan skript (ne modul) koji `index.html` učitava pre glavnog `<script>`; deli globalni opseg sa stranicom. Testovi učitavaju `calc.js` u `node:vm` kontekst sa lažnim DOM elementima i čitaju/postavljaju globalno stanje (`D`, `ASK`, `BASE`) kroz pomoćne funkcije.

**Tehnologije:** čist JavaScript, Node 22 (`node --test`, `node:vm`, `node:assert/strict`), GitHub Actions. Bez npm paketa.

**Dizajn:** `docs/superpowers/specs/2026-11-30-calc-js-testovi-design.md`

## Globalna ograničenja
- Brojevi linija u planu odnose se na originalni `index.html` (c69a204); posle premeštanja blokove traži po tekstu.
- Nijedan znak formule se ne menja pri premeštanju; jedini izuzetak je nova funkcija `firmDay` (Zadatak 3).
- Bez build koraka, bez `npm install`, bez biblioteka trećih strana; jedini spoljni zahtevi ostaju na `api2.warera.io`.
- `calc.js` na nivou fajla samo deklariše (const/let/function); ništa ne poziva i ne čita DOM pri učitavanju.
- Nijedna promenljiva ne sme biti deklarisana i u `calc.js` i u `index.html` (dupla deklaracija ruši stranicu).
- Blokovi u `calc.js` stoje istim redom kao u originalnom `index.html`.
- Jezik: srpski, latinica — komentari, imena testova, commit poruke, dokumenti.
- Rad na grani `calc-js-testovi` od `main` (c69a204), predaja kroz PR; `main` se ne dira.
- „Provereno” smeju da tvrde samo testovi energy/production/management/companies i motor 24×nivo; svi ostali nose komentar `// zaključano 30. 11. 2026, nije nezavisno provereno`.

## Fokus pregleda
1. Stranica otvorena preko GitHub Pages i direktno iz fajla (`file://`) mora da učita `calc.js` (relativna putanja, tačno malim slovima) i radi bez greške u konzoli.
2. Igrač bez API ključa i bez firmi: `calc()` mora vratiti broj (ne `NaN`) za `net`, a `firmDay` sa `h=null` daje `wPP=null`, `wage=null`.
3. Roster sa `wageCost` ali bez `production` (`h.production==null`): `wPP=null`, `workGross=0`, plata se i dalje oduzima.
4. Prec ili crit chance preko 100 (jaka oprema) prelivaju se u napad/crit damage ×4 — test u Zadatku 2.
5. Kontrakt sa capom manjim od štete (`incBC`): iznad capa važi bounty po 1k, ne kontrakt — test u Zadatku 2.

---

### Task 1 (Zadatak 1): Grana, pravila rada i dizajn u repou

**Fajlovi:**
- Napravi: `CLAUDE.md`
- Već postoje (necommitovani): `docs/superpowers/specs/2026-11-30-calc-js-testovi-design.md`, ovaj plan

**Interfejsi:** nema.

- [ ] **Korak 1:** `git switch -c calc-js-testovi`
- [ ] **Korak 2: Napiši `CLAUDE.md`** sa odeljcima: „Jezik” (srpski, latinica, i za commit poruke), „Postupak rada” (redom: brainstorming → writing-plans → executing-plans uz test-driven-development → systematic-debugging za svaku grešku → requesting-code-review preko posebnog agenta → receiving-code-review → verification-before-completion), „Formule i testovi” (formule žive u `calc.js`; svaka izmena formule počinje testom koji pada; izvor vrednosti ide u `IZVORI.md`; pre tvrdnje „gotovo” pokreni `node --test "test/*.test.js"` i proveri stranicu u browseru bez grešaka u konzoli), „Ograničenja” (iz Globalnih ograničenja: bez build koraka i biblioteka, jedini API `api2.warera.io`, nema dupliranih deklaracija između `calc.js` i `index.html`), „Git” (grana + PR, bez direktnih izmena `main`).
- [ ] **Korak 3: Provera:** `grep -c "verification-before-completion\|node --test\|api2.warera.io" CLAUDE.md` → najmanje 3.
- [ ] **Korak 4: Commit:** `git add CLAUDE.md docs/ && git commit -m "Pravila rada (CLAUDE.md), dizajn i plan za calc.js i testove"`

### Task 2 (Zadatak 2): Testno okruženje, calc.js, GitHub Actions i šteta u bitci

**Fajlovi:**
- Napravi: `calc.js`, `test/okruzenje.js`, `.github/workflows/testovi.yml`
- Izmeni: `index.html` — dodaj `<script src="calc.js"></script>` neposredno pre `<script>` na liniji 596; premesti linije 597–728 (od `const FALLBACK` zaključno sa `const armOf`) i liniju 777 (`function incBC`).
- Napravi: `test/steta.test.js`

**Interfejsi:**
- Proizvodi (`test/okruzenje.js`, CommonJS):
  - `napravi(): vm.Context` — svež kontekst; pre učitavanja `calc.js` definiše lažne elemente `firmMan`, `woodIn`, `poolIn`, `bp`, `ct`, `ctCap` kao `{value:""}`, `mine` kao `{checked:true}`, `document={getElementById:()=>null,querySelector:()=>null}`, `performance={now:()=>0}`, `fmt=(x)=>String(x)`; zatim izvrši `calc.js` u kontekstu.
  - `postavi(ctx, ime: string, vrednost: any): void` — dodeljuje vrednost globalnoj promenljivoj iz `calc.js` (radi i za top-level `let`, koji nije svojstvo `ctx`), npr. preko `ctx.__v=vrednost; vm.runInContext(ime+"=__v",ctx)`.
  - `izracunaj(ctx, izraz: string, ulazi?: object): any` — postavi `ulazi` kao globalne `__a, __b…` po imenu ključa i vrati `vm.runInContext(izraz, ctx)`; primer `izracunaj(ctx,"ecoVal('energy',5)")`.

- Proizvodi (premešteno, bez izmena): `stats(w,a,q,mine)`, `sess(s,w,a,ammo,pmult,health,meals,q)`, `incBC(dmg,s)`, `Dn(x)`, `prices()`, `itemCost`, `armOf(s)`, tabele `FALLBACK`, `BASE`, `SLOTS`, `AMMOM`, `FOODHP`, `REC`, `WCODE`, `CRAFT` i ostale iz bloka; `let D`, `let ASK`, `let _PC`, `let OVR` sada su u `calc.js`.

- [ ] **Korak 1: Testovi koji padaju** `test/steta.test.js` (svi zaključani):
  - `Dn(40) je 0,5`, `Dn(0) je 0`
  - `incBC bez kontrakta` → `incBC(5000,{bp:0.05})` = `0.25`
  - `incBC kontrakt ispod capa` → `incBC(5000,{ct:0.1,cap:10000,bp:0.05})` = `0.5`
  - `incBC kontrakt iznad capa` → `incBC(5000,{ct:0.1,cap:2000,bp:0.05})` = `0.35`
  - `preciznost preko 100 prelazi u napad` → uz `postavi(ctx,"BASE",{...BASE,precision:100})` i rukavice koje daju preciznost: `stats(...).prec === 100` i `atk` veći od osnovnog za `(višak)*4`; tačne vrednosti uzmi iz jednog poziva i zaključaj
  - `sess karakterizacija` → za `s={bonus:0,food:"bread",mine:"no"}` (dopuni poljima koje `sess` traži), `sess(s,2,2,"ammo",1,120,6,0.5)`: zaključaj `dmg`, `h`, `Y`, `hpHit`, `weapon`, `armor`, `ammo` na 6 decimala (`assert.ok(Math.abs(x-oček)<1e-6)`)
- [ ] **Korak 2:** `node --test "test/*.test.js"` → PAD (nema `calc.js`).
- [ ] **Korak 3:** Napravi `calc.js` sa zaglavnim komentarom (šta je fajl, da ga učitava `index.html`, da se pri učitavanju ništa ne izvršava), **iseci** blokove bez izmene, dodaj `<script src="calc.js">` i napiši `test/okruzenje.js` po interfejsu. `calc` (729–743) i dalje ostaje u `index.html` do Zadatka 5 — proveri da `index.html` i dalje radi jer je `calc` definisan posle blokova koje koristi.
- [ ] **Korak 4:** `node --test "test/*.test.js"` → svi prolaze.
- [ ] **Korak 5:** `.github/workflows/testovi.yml`: na `push` i `pull_request`, `ubuntu-latest`, `actions/checkout@v4`, `actions/setup-node@v4` sa `node-version: 22`, korak `node --test "test/*.test.js"`.
- [ ] **Korak 6: Provera stranice:** `python3 -m http.server` u repou, otvori `http://localhost:8000/`; tab Danas i Preporuka za „Drpalo”, konzola bez grešaka, preporučeni build i šteta isti kao na živom sajtu.
- [ ] **Korak 7: Commit:** `git add -A && git commit -m "calc.js i testovi: šteta u bitci; GitHub Actions"`

### Task 3 (Zadatak 3): Skilovi

**Fajlovi:**
- Izmeni: `calc.js` (posle `incBC`), `index.html` — premesti linije 1307–1313 originala (od `const SKD=` zaključno sa linijom `const SKK=…skCost=…`) i 1511–1512 (`const ECOD`, `const ecoVal`).
- Napravi: `test/skilovi.test.js`

**Interfejsi:**
- Troši: `napravi`, `postavi`, `izracunaj` i `BASE` (Zadatak 2).
- Proizvodi: `ecoVal(k,l)`, `skVal(k,l)`, `skLv(k)`, `SKD`, `SKK`, `let SKL`, `let SKOFF` (premešteno, bez izmena).

- [ ] **Korak 1: Napiši test koji pada** `test/skilovi.test.js`:
  - `energy na nivou 5 je 150` → `ecoVal('energy',5) === 150` (provereno: IZVORI.md, gameConfig)
  - `production 5 je 45`, `management 5 je 6`, `companies 5 je 7`, i za nivo 0: 100, 30, 1, 2 (provereno)
  - `skVal attack nivo 4` → `200`; `skVal precision nivo 0` → `50`; uz `postavi(ctx,"SKOFF",{attack:10})` → `skVal('attack',4) === 210` (zaključano)
  - `skLv iz BASE kad nema SKL` → uz podrazumevani `BASE` (attack 325): `skLv('attack') === 9` (zaključano)
- [ ] **Korak 2:** `node --test test/skilovi.test.js` → PAD (`ecoVal` nije definisan).
- [ ] **Korak 3:** Iseci pomenute linije iz `index.html` u `calc.js` bez izmene.
- [ ] **Korak 4:** `node --test "test/*.test.js"` → svi prolaze.
- [ ] **Korak 5: Provera stranice:** tab Skilovi; konzola bez grešaka, vrednosti skilova iste kao na `drpaloo.github.io/Vukovi-kalkulator`.
- [ ] **Korak 6: Commit:** `git add -A && git commit -m "calc.js: skilovi"`

### Task 4 (Zadatak 4): Firme i plate (+ firmDay)

**Fajlovi:**
- Izmeni: `calc.js`, `index.html` — premesti linije 1513–1526 originala (od `// ---- Ekonomija` zaključno sa `function ecVpp`); `const ITN` i `ecRun.addEventListener` ostaju u `index.html`. U `loadUser` (linije ~1763–1765 originala; posle ranijih premeštanja traži po tekstu) zameni računanje `wPP`, `wage`, `mot`, `motorDay`, `workGross`, `net` pozivom `firmDay`.
- Napravi: `test/firme.test.js`

**Interfejsi:**
- Troši: `napravi`, `postavi`, `izracunaj` (Zadatak 2), `D` (Zadatak 2).
- Proizvodi: `firmDay(lvl: number, h: {production?:number, wageCost?:number, managerCost?:number}|null, v: number): {mot, wPP, wage, motorDay, workGross, net}` — telo čine isti izrazi iz `loadUser`, znak po znak: `wPP=h&&h.production!=null?24*h.production:null`, `wage=h&&h.wageCost!=null?24*((h.wageCost||0)+(h.managerCost||0)):null`, `mot=24*lvl`, `motorDay=mot*v`, `workGross=wPP!=null?wPP*v:0`, `net=motorDay+workGross-(wage||0)`. U `loadUser`: `const {wPP,wage,mot,motorDay,workGross,net}=firmDay(lvl,h,v);` (ostatak, uključujući `sp` i `firms.push`, nepromenjen).

- [ ] **Korak 1: Testovi koji padaju** `test/firme.test.js`:
  - `motor nivoa 7 daje 168 PP dnevno` → `firmDay(7,null,1).mot === 168` (provereno u igri)
  - `bez radnika` → `firmDay(3,null,0.5)` daje `{mot:72, wPP:null, wage:null, motorDay:36, workGross:0, net:36}`
  - `sa radnicima` → `firmDay(2,{production:10,wageCost:1.5,managerCost:0.5},0.2)` daje `wPP:240, wage:48, motorDay:9.6, workGross:48, net:9.6` (zaključano)
  - `plata bez production-a` → `firmDay(1,{wageCost:1},1)` daje `wPP:null, workGross:0, wage:24, net:0`
  - `ecVpp` → uz `E={items:{bread:{needs:{grain:2},pp:5}},prices:{bread:10,grain:1},book:{}}`: `ecVpp(E,'bread') === 1.6`; sa `book:{bread:{bid:12},grain:{ask:1.5}}` → `1.8`; nepoznat proizvod → `0` (zaključano)
  - `selfInc i jobInc bez podataka` → `D.econ` nepostavljen: oba `0`; `radInc() === 0`
  - `selfInc sa firmom` → `D.econ={sk:{entR:10,prod:30},items:{bread:{needs:{},pp:1}},prices:{bread:2},book:{}}`, `D.firms=[{item:'bread',bonus:0}]` → `selfInc() === 1440`; `jobInc` sa `sk:{enR:10,prod:30}`, `jobW:0.1` → `72` (zaključano)
- [ ] **Korak 2:** `node --test test/firme.test.js` → PAD.
- [ ] **Korak 3:** Premesti blok i napravi `firmDay` po interfejsu; izmeni `loadUser`.
- [ ] **Korak 4:** `node --test "test/*.test.js"` → svi prolaze.
- [ ] **Korak 5: Provera stranice:** učitaj „Drpalo”, tab sa firmama; konzola bez grešaka, brojevi firmi isti kao na živom sajtu.
- [ ] **Korak 6: Commit:** `git commit -am "calc.js: firme i plate, firmDay"` (uz `git add test/firme.test.js`).

### Task 5 (Zadatak 5): Dnevni obračun

**Fajlovi:**
- Izmeni: `calc.js` (odmah posle `armOf`), `index.html` — premesti `function calc` (linije 729–743 originala), na mesto odmah posle `armOf`.
- Napravi: `test/dnevni.test.js`

**Interfejsi:**
- Troši: Zadaci 2–4. `calc(s)` čita lažne elemente `firmMan`, `woodIn`, `poolIn` iz okruženja.
- Proizvodi: `calc(s)` bez izmena → `{h,meals,dmg,inc,out,I,O,net,…}`.

- [ ] **Korak 1: Testovi koji padaju** `test/dnevni.test.js` (zaključani), uvek sa `woodIn.value="0"` i `poolIn.value="0"` (da `poolAuto`, koji ostaje na stranici, ne bude pozvan):
  - `net je I minus O` → za `s={...REC,bonus:0,bp:0.05,pill:"no",weap:"2",armor:"2",ammo:"ammo",food:"bread",q1:50,mine:"no"}`: `r.net === r.I - r.O`, `Number.isFinite(r.net)`
  - `firme iz D kad je polje prazno` → `firmMan.value=""`, `D.firmsTotal=12` → `r.inc.firms === 12`; `firmMan.value="5"` → `5`
  - `burst nema dnevnih prihoda` → isti `s` sa `burst:true`: `inc.firms`, `inc.rad`, `inc.wooden` su `0`, a `out.pill === prices().pill`
  - `karakterizacija` → za gornji `s` zaključaj `dmg`, `I`, `O`, `net` na 6 decimala
- [ ] **Korak 2:** `node --test test/dnevni.test.js` → PAD.
- [ ] **Korak 3:** Premesti `calc`.
- [ ] **Korak 4:** `node --test "test/*.test.js"` → svi prolaze.
- [ ] **Korak 5: Commit:** `git commit -am "calc.js: dnevni obračun"` (uz novi test).

### Task 6 (Zadatak 6): Dokaz „isti kod”, završna provera i PR

**Fajlovi:** nijedan trajni (skripta za proveru živi van repoa, npr. `/tmp/isti_kod.py`).

- [ ] **Korak 1: Provera „isti kod”:** skripta uzme `git show c69a204:index.html` i za svaki red `calc.js` (osim zaglavnog komentara, praznih redova i tela `firmDay`) potvrdi da postoji u originalu; zatim potvrdi da su svi redovi originala prisutni u novom `index.html` ili `calc.js`, osim tri reda iz `loadUser` zamenjena pozivom `firmDay`. Očekivano: nula neobjašnjenih razlika.
- [ ] **Korak 2:** `grep -n "^\(const\|let\|function\) " calc.js` i za svako ime proveri da nije deklarisano i u `index.html` → nula duplikata.
- [ ] **Korak 3:** `node --test "test/*.test.js"` → svi prolaze; stranica otvorena i preko servera i kao `file://`, konzola bez grešaka, „Drpalo” bez ključa: tabovi Danas, Preporuka, Skilovi, Firme isti kao na živom sajtu.
- [ ] **Korak 4:** Dopuni `README.md` (odeljak „Testovi”: `node --test "test/*.test.js"`, Node 22) i `IZVORI.md` (napomena da formula plate nije u kodu jer plata dolazi iz API-ja); commit.
- [ ] **Korak 5:** Pregled cele grane (posebni agent, superpowers:requesting-code-review), ispravke po superpowers:receiving-code-review.
- [ ] **Korak 6:** `git push -u origin calc-js-testovi`, PR prema `main`; GitHub Actions zelen.
