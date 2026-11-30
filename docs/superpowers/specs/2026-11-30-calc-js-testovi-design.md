# Dizajn: formule u calc.js + automatski testovi + pravila rada

Datum: 30. 11. 2026. Status: odobren 30. 11. 2026.

## Zašto
Kalkulator („Gabonac matematičar”, `index.html`, ~1.900 linija, 120 funkcija) nema nijedan test. Svaka izmena formule (štete, plata, PP, skilova) može tiho da pokvari nešto drugo, a MU Vukovi donosi odluke na osnovu tih brojeva. Cilj je da od sada svaki rad na projektu ide kroz isti postupak: dogovor → plan → test pa kod → nezavisan pregled → dokaz da radi. Za to su potrebni testovi koji se pokreću jednom komandom i na GitHubu posle svakog pusha.

## Ciljevi
1. `CLAUDE.md` u repou koji opisuje obavezan postupak rada (8 veština u 7 koraka, redosled, srpski jezik, grana + PR).
2. Formule premeštene **doslovno** iz `index.html` u novi `calc.js`, koji stranica učitava sa `<script src="calc.js">` pre glavnog skripta.
3. Node testovi (`node --test`, bez biblioteka i bez `npm install`) za četiri oblasti: skilovi, firme i plate, šteta u bitci, dnevni obračun.
4. GitHub Actions pokreće testove na svaki push i PR.
5. Sajt na GitHub Pages radi i izgleda potpuno isto kao pre.

## Šta NIJE cilj
- Ispravljanje formula. Ako test otkrije sumnjivu formulu, to se beleži kao poseban zadatak, ne menja se u ovom koraku.
- Prepisivanje funkcija u „čiste” (sa parametrima umesto globalnih promenljivih). To je moguće kasnije, kad testovi postoje.
- Testiranje ekrana, DOM-a, API poziva i localStorage-a.

## Anti-ciljevi (neuspeh i ako tehnički radi)
- Bilo koji broj na sajtu se promeni posle premeštanja.
- Sajt traži build korak, `npm install` ili server; mora i dalje da radi otvaranjem `index.html` i preko Pages.
- Testovi koji prolaze samo zato što proveravaju sami sebe (npr. očekivana vrednost izračunata istom funkcijom u testu).
- Novi spoljni zahtevi ili biblioteke treće strane (privatnost iz README-a ostaje).

## Ograničenja
- Jedan klasičan `<script>`, bez modula: `calc.js` je takođe klasičan skript, deli globalni opseg sa stranicom (top-level `const`/`let`/`function` su vidljivi između skriptova).
- Kod deli globalno stanje: `D` (podaci iz API-ja), `ASK` (ručne cene), `BASE` (skilovi), `_PC` (keš cena), `SELFM`, `JOBM`, `RECK` itd.
- U `index.html` su formule izmešane sa kodom za ekran (npr. `ecRun.addEventListener` odmah posle `ecVpp`).
- Node 22 je dostupan; `node --test` i `node:vm` su ugrađeni.
- Pristup repou: radi se na grani, izmene idu kroz PR koji vlasnik spaja.

## Pristupi (razmotreni)
- **A. Doslovno premeštanje u calc.js** — funkcije i tabele podataka igre prelaze bez promene ijednog znaka; testovi učitaju `calc.js` u `vm` kontekst, postave `D`/`ASK`/`BASE` i proveravaju rezultat. Najmanji rizik, sajt isti. **Izabrano.**
- B. Čiste funkcije sa parametrima — najbolje za testove, ali menja stotine poziva i lako se unese greška baš u ono što se testira. Odbačeno za sada.
- C. Bez izmena, testira se ceo `index.html` u lažnom browseru — bez `calc.js`, testovi zavise od HTML-a i krhki su. Odbačeno.

## Odluke vlasnika
- Pristup A; srpski (latinica) za sve dokumente; testovi u Node-u u odvojenom fajlu; GitHub Actions da; poseban agent za pregled koda; nova grana + PR.
- Očekivane vrednosti: (1) gde formula ima zvaničan ili potvrđen izvor u `IZVORI.md`, očekivani broj se računa **ručno** i piše u test kao konstanta sa komentarom izvora; (2) sve ostalo se „zaključava” na današnji rezultat koda (karakterizacioni test), sa komentarom „zaključano 30. 11. 2026, nije nezavisno provereno”.

## Kako (dizajn)

### Raspored fajlova
```
index.html            (bez premeštenih delova; dodat <script src="calc.js"> pre glavnog <script>)
calc.js               (tabele igre + formule, redosled kao u originalu)
test/okruzenje.js     (učita calc.js u vm kontekst, daje pomoćnu funkciju za postavljanje D/ASK/BASE)
test/skilovi.test.js
test/firme.test.js
test/steta.test.js
test/dnevni.test.js
.github/workflows/testovi.yml   (node --test "test/*.test.js" na push i pull_request)
CLAUDE.md
docs/superpowers/specs/…, docs/superpowers/plans/…
```
`package.json` se dodaje samo ako zatreba za `npm test`; poželjno bez njega (`node --test "test/*.test.js"`).

### Šta ide u calc.js
- Tabele podataka igre koje formule čitaju (npr. `FALLBACK`, `WOOD`, `BASE`, `SLOTS`, `AMMOM`, `FOODHP`, `CRAFT`, `STEEL`, `WCODE`, `CW`, `XPL`, `META`…) — tačan spisak se utvrđuje praćenjem zavisnosti četiri oblasti u planu.
- Funkcije četiri oblasti i sve što one pozivaju, primeri: `ecoVal`, `skVal`, `skLv`, `selfInc`, `jobInc`, `radInc`, `ecSell`, `ecBuy`, `ecVpp`, `stats`, `piece`, `Dn`, `sess`, `calc`, `incBC`, `prices`, `itemCost`, `craftCost`, `buy`, `market`, `scrapBack`, `poolAuto`, `bestDay`, `bestBuild`.
- Promenljivo stanje (`D`, `ASK`, `_PC`, `SELFM`, `JOBM`…) se deklariše tamo gde ga formule zahtevaju; ne sme biti deklarisano dvaput (dupli `let`/`const` između dva skripta ruši stranicu).
- Funkcija koja dodiruje DOM (npr. `woodAuto` piše belešku) ili se razdvaja na tanku stranu za ekran i formulu, ili ostaje u `index.html` a test je zaobilazi — odluka po funkciji u planu, uz pravilo: nijedan znak formule se ne menja.

### Izuzetak: račun firme *(odluka vlasnika)*
Račun firme je upisan unutar `loadUser` (async učitavanje iz API-ja): `mot=24*lvl`, `wPP=24*h.production`, `wage=24*(wageCost+managerCost)`, `motorDay`, `workGross`, `net`. Ovi izrazi se, sa istim znakovima, prebacuju u novu funkciju `firmDay(lvl, h, v)` u `calc.js` koja vraća `{mot, wPP, wage, motorDay, workGross, net}`; `loadUser` je poziva i dalje radi API pozive i `firms.push` kao pre. Ovo je jedina izmena koda koja nije čisto premeštanje. Testovi: motor nivoa 7 = 168 PP/dan (potvrđeno u igri), bez radnika (`h=null`) → `wPP=null`, `wage=null`, `net=motorDay`; sa radnicima zaključan primer.

### Redosled učitavanja
`calc.js` se izvršava prvi. Na nivou fajla sme samo da deklariše; ne sme pri učitavanju da poziva funkcije ili čita DOM/elemente iz `index.html`. Pozivi se dešavaju tek iz glavnog skripta, kad je sve definisano.

### Testovi
- `test/okruzenje.js`: pravi `vm` kontekst sa minimalnim globalima koje formule traže (bez pravog DOM-a), učita `calc.js` i vrati kontekst. Svaki test pravi svež kontekst da se stanje ne prenosi.
- „Provereno” (ručno izračunat broj) smeju da tvrde samo testovi za vrednosti označene u `IZVORI.md` kao zvanične ili potvrđene u igri: energy na nivou 5 = 150, production 5 = 45, management 5 = 6, companies 5 = 7. *(moja odluka)*
- Formule bitke i bounty-ja (`Dn`, prelivanje prec/cc preko 100, `incBC`, `sess`) su u `IZVORI.md` „zajednica, delimično potvrđeno”, pa njihovi testovi nose oznaku „zaključano 30. 11. 2026, nije nezavisno provereno”, iako su brojevi ručno proračunljivi. *(moja odluka)*
- Karakterizacioni testovi: `sess`, `calc`, `bestDay` za 2–3 fiksna ulaza (izmišljen igrač sa poznatim `D`), rezultat zaključan.
- Provera „isti kod” (jednokratna, u toku rada): skripta proverava da je svaki premešteni blok u `calc.js` znak po znak prisutan u originalnom `index.html` (commit c69a204) i da novi `index.html` + `calc.js` ne sadrže nijedan novi ili izmenjen red formule, osim poziva i tela `firmDay` (izuzetak ispod). Pošto se kod ne menja, ovo je jača garancija od pokretanja starog fajla u lažnom browseru. *(moja odluka)*

### Provera sajta
Posle premeštanja: stranica se otvori u browseru (lokalno), učita se igrač „Drpalo” bez API ključa, konzola bez grešaka, ključni brojevi na tabovima isti kao na originalu.

### CLAUDE.md (sadržaj ukratko)
- Jezik: srpski, latinica, za razgovor, dokumente, commit poruke.
- Postupak: `brainstorming` → `writing-plans` → `executing-plans` sa `test-driven-development` → `systematic-debugging` za svaku grešku → `requesting-code-review` (poseban agent) → `receiving-code-review` → `verification-before-completion` (pokrenuti `node --test "test/*.test.js"` i proveriti sajt pre tvrdnje „gotovo”).
- Formule žive u `calc.js`; svaka izmena formule počinje testom; izvor svake vrednosti ide u `IZVORI.md`.
- Bez build koraka, bez biblioteka trećih strana, jedini spoljni zahtevi na `api2.warera.io`.
- Grana + PR; `main` se ne menja direktno.

## Nalazi iz pregleda
- `main` nema `.github/` ni `data/` (ni postojeći GitHub zadatak koji piše u `main`); stranica traži `data/*.json` i tiho nastavlja bez njih. Novi `testovi.yml` je jedini workflow; `data/` nije deo ovog zadatka. *(provereno)*
- Na GitHubu postoji više starih grana `claude/*` i `arhiva-kalkulator`; nova grana se pravi od trenutnog `main` (c69a204). *(moja odluka)*
- Formula plate iz `IZVORI.md` („Production ÷ 4 × vrednost PP × očekivanje”) ne postoji u kodu; plata se čita direktno iz API-ja (`wageCost`). Zato se ne testira; beleži se kao napomena.

## Odloženo
- `bestDay`, `bestBuild` i `poolAuto` odloženi su za naknadni zadatak (odluka 30. 11. 2026); nisu premešteni u `calc.js` ni testirani u ovoj grani. `calc()` poziva `poolAuto`, koji ostaje u `index.html`.
- Urađeno 30. 11. 2026 u `2026-11-30-preporuka-testovi`.

## Ostavljeno graditelju
- Tačan spisak funkcija i tabela (prati se zavisnost od četiri oblasti).
- Konkretni ulazi za karakterizacione testove.
- Ime grane (predlog: `calc-js-testovi`).
