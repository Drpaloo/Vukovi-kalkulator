# Režimi Farm / Sustain / Push — plan implementacije

> **Za izvršioce:** koristi superpowers:executing-plans (uz superpowers:test-driven-development). Koraci imaju polja `- [ ]`.

**Cilj:** prekidač režima Farm / Sustain / Push koji preračunava preporuku builda; Sustain ostaje današnje ponašanje.

**Arhitektura:** globalni `MODE` u `calc.js` pored `NETMIN`; `bestBuild`, `bestDay` i `tuneQ` menjaju samo izbor među već izračunatim kandidatima. Nema novih formula. UI prekidač je u Skilovi tabu.

**Tehnologije:** klasični skript `calc.js` + `index.html`, `node --test "test/*.test.js"` (Node 22, bez npm).

**Spec:** `docs/superpowers/specs/2026-12-07-rezimi-farm-sustain-push-design.md`

## Globalni uslovi
- Sve na srpskom, latinicom (komentari, poruke, commit).
- Formule samo u `calc.js`, bez dupliranja; nema novih globalnih imena koja postoje u `index.html`.
- Podrazumevani `MODE="sustain"`: svi postojeći testovi moraju da prođu NEPROMENJENI.
- Podići `?v=` u `<script src="calc.js?v=N">` i `const VKV` u `index.html`.
- Bez push-a i PR-a bez Drpalovog izričitog „može”; predlog ide i kao patch u `warera/predlog/`.
- Karakterizacioni testovi nose komentar `// zaključano <datum>, nije nezavisno provereno`.

## Nivoi iznad 50 (Mastery)
Drpalo: režimi moraju da rade i iznad nivoa 50. `bestBuild`/`bestDay` rade nad `BASE` (stvarne vrednosti skilova), pa nivo nije ulaz; važi i za skil sa Mastery nivoom 11+. Mastery poeni u optimizatoru skilova su u zasebnom, još nespojenom predlogu (`warera/predlog/mastery-vukovi-kalkulator.patch`). Ovaj plan se pravi na `main`; kad se Mastery spoji, režimi se preslikaju bez izmena u `calc.js`. Faza 2 (Farm za skilove) mora da računa i Mastery poene.

## Fokus pregleda
- Skil sa nivoom 11 (Mastery) u `BASE`: svi režimi vraćaju konačne brojeve, Push šteta >= Sustain šteta.
- Farm kad nijedan build nije u plusu: vraća build sa najvećim saldom (nikad `null` zbog minimuma).
- Push sa `NETMIN=1e9`: ne sme da vrati `null`/`fits:false` (ograničenje se ne primenjuje).
- Keš: promena `MODE` mora da poništi keš (`RECK`/`DAYK`).
- Skilovi optimizator pod Farm: ne meša ciljeve (vidi Task 3).
- Nedostajuće cene po kvalitetu (`hasFit()` false): režimi rade i bez `tuneQ`.

---

### Task 1: `MODE` u `bestBuild`

**Fajlovi:** Modify `calc.js` (oko redova 195–222), Test `test/preporuka.test.js`

**Interfaces:**
- Produces: `let MODE="sustain"` (vrednosti `"farm"|"sustain"|"push"`), deo ključa keša; `bestBuild(bonus,bpo)` poštuje `MODE`.

- [ ] **Korak 1: Padajući testovi** (isti `napravi`/`FALLBACK` obrazac kao `bestBuild(70) sa FALLBACK`):
  - `bestBuild push: šteta >= sustain, saldo <= sustain` (`MODE="push"` vs `"sustain"` na istom ulazu).
  - `bestBuild farm: saldo >= sustain saldo` i `farm.net >= svaki kandidat` (poredi sa `postavi(ctx,"MODE","farm")`).
  - `bestBuild push sa NETMIN=1e9 nije null`.
  - `bestBuild farm sa NETMIN=1e9 nije null` (Farm ignoriše minimum).
  - `promena MODE menja keš`: dva poziva, različit režim, različit objekat.
  - `push/farm sa Mastery nivoom 11 na Attack`: `postavi(ctx,"BASE",{...,attack:v11})`, rezultat konačan, Push šteta >= Sustain šteta.
  - `sustain je podrazumevan`: `izracunaj(ctx,"MODE")==="sustain"`.
- [ ] **Korak 2:** `node --test test/preporuka.test.js` pada (MODE nije definisan).
- [ ] **Korak 3: Implementacija** u `bestBuild0`: `const nm=MODE==="push"?-Infinity:NETMIN`; selekcija koristi `nm` umesto `NETMIN`; za `farm` biraj kandidata sa najvećim `net`, pri izjednačenju (|Δ|≤1e-9) veću štetu, bez pravila 1,5%; dodaj `MODE` u `key`. Komentar na srpskom.
- [ ] **Korak 4:** `node --test "test/*.test.js"`: svi prolaze (stari nepromenjeni).
- [ ] **Korak 5: Commit** „calc.js: režimi Farm/Sustain/Push u bestBuild”.

### Task 2: `MODE` u `bestDay` i `tuneQ`

**Fajlovi:** Modify `calc.js` (`bestDay` oko 224–262, `tuneQ` oko 265), Test `test/preporuka.test.js`

**Interfaces:** Consumes `MODE` iz Taska 1. Produces: `bestDay(bonus)` i `tuneQ(st,extra)` poštuju `MODE`.

- [ ] **Korak 1: Padajući testovi:** `bestDay push: dmg >= sustain dmg i fits:true`; `bestDay farm: net >= sustain net`; `bestDay farm/push sa NETMIN=1e9 fits:true`; `bestDay MODE ulazi u keš`; isto sa cenama po kvalitetu (`hasFit()` true) da se `tuneQ` grana pokrije: `tuneQ farm ne smanjuje net`, `tuneQ push ne traži minimum`.
- [ ] **Korak 2:** testovi padaju.
- [ ] **Korak 3: Implementacija:** `bestDay`: isti `nm`; za `farm` uzmi `top` (najveći `t.net`, tie-break šteta) kao izbor, `fits=true`; kvalitet po komadu pod `farm` prihvata promenu samo ako raste `net`. `tuneQ`: pod `farm` kriterijum je veći `net`, pod `push` bez uslova `net>=NETMIN`. `MODE` u `DAYK`.
- [ ] **Korak 4:** `node --test "test/*.test.js"` zeleno.
- [ ] **Korak 5: Commit** „calc.js: režimi u bestDay i tuneQ”.

### Task 3: Prekidač u UI (Skilovi tab)

**Fajlovi:** Modify `index.html` (blok „Najmanji plus dnevno” oko reda 532; obrada oko 1089, 1145, 1182, 1236), `calc.js` samo ako treba izvoz.

**Interfaces:** Consumes `MODE`, `RECK`, `DAYK`. Produces: tri dugmeta (`data-rez="farm|sustain|push"`, `aria-pressed`) iznad polja „Najmanji plus dnevno”; izbor se pamti kao ostale postavke, čita se pre `render()`.

- [ ] **Korak 1:** HTML: grupa dugmadi Farm / Sustain / Push + jedna rečenica pod njom (Farm = najveći saldo, Sustain = najveća šteta uz plus ≥ minimum, Push = najveća šteta, troši iz ušteđevine). Polje minimuma vidljivo samo u Sustain.
- [ ] **Korak 2:** klik postavlja `MODE`, briše `RECK=DAYK=""`, poziva postojeći `render()`; Preporuka (hero) prikazuje režim u naslovu i uz Push upozorenje „troši iz ušteđevine”.
- [ ] **Korak 3:** „Predloži najbolje” i „Napravi plan” (hill climb, `index.html`) pod Farm koriste Sustain (ili Push pod Push) uz jasnu poruku „Farm za skilove stiže u sledećoj fazi”; `MODE` se u `finally` vraća na izabranu vrednost. Ne dirati `planEval`.
- [ ] **Korak 4:** bump `?v=` i `VKV`; provera da nema duple deklaracije (`const/let/function`) između fajlova.
- [ ] **Korak 5: Commit** „UI: prekidač režima Farm/Sustain/Push”.

### Task 4: Provera, dokumentacija, predlog

**Fajlovi:** `IZVORI.md`, `README.md` (samo ako opis kalkulatora pominje preporuku), baza znanja, `warera/predlog/`.

- [ ] **Korak 1:** `node --test "test/*.test.js"` mora da prođe u celini; navedi broj testova.
- [ ] **Korak 2:** otvori `index.html` u Playwright Chromium-u, prođi sva tri režima, bez grešaka u konzoli (`console.error`/`pageerror` = 0); screenshot.
- [ ] **Korak 3:** živi brojevi: sveže cene iz `api2.warera.io` (WARERA_API_KEY iz env), zapiši vreme preuzimanja; uporedi Sustain sa današnjom Preporukom (mora biti isto) i prikaži Farm/Push brojeve.
- [ ] **Korak 4:** `IZVORI.md`: režimi su definicija ponašanja (izvor: Drpalo, screenshot tuđeg alata, neprovereno „Farm*”); nova tema „Kalkulator — režimi Farm, Sustain i Push” u `warera/znanje/` + red u `INDEKS.md`.
- [ ] **Korak 5:** `git diff main > /mnt/project-files/warera/predlog/rezimi-farm-sustain-push.diff`; ništa ne pushovati. Port u `gabonac-matematicar` tek posle Drpalovog pregleda.
- [ ] **Korak 6:** `superpowers:requesting-code-review` preko posebnog agenta, pa `superpowers:receiving-code-review`.

## Samopregled
Pokrivenost: režimi (T1–T2), UI (T3), faza 2 za skilove izričito izvan opsega, provera/izvori (T4). Imena (`MODE`, `NETMIN`, `RECK`, `DAYK`) se poklapaju kroz taskove.
