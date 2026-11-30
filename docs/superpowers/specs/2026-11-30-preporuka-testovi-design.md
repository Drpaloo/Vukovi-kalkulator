# Dizajn: preporuka builda u calc.js + testovi

Datum: 30. 11. 2026. Status: odobren 30. 11. 2026.

## Zašto
Preporuka builda (dugme „Nađi najbolje”, „Build za danas”) je najvažniji izlaz kalkulatora, a jedini deo računa bez testova. Nastavak dizajna `2026-11-30-calc-js-testovi-design.md` (odeljak „Odloženo”).

## Ciljevi
- Doslovno (znak po znak) premestiti u `calc.js`: `QDEF`, `NO2`, `getBP`, `numF`, `getCT`, `getCap`, `let RECB/RECK`, `let NETMIN`, `hasFit`, `bestBuild`, `bestBuild0`, `let DAYK/DAYB`, `bestDay`, `QSTEP/QSL`, `tuneQ`, `firmKey`, `poolRounds`, `poolAt`, `poolAuto` i red `let WSRV=null,DSRV=null,POOLD=null,_pk="",_pr=null;`.
- Karakterizacioni testovi (`test/preporuka.test.js`) koji zaključavaju izlaz `bestBuild`, `bestDay`, `tuneQ` i `poolAuto` za fiksne ulaze.
- `calc.js?v=1` → `?v=2`; CLAUDE.md, README i spec iz prethodnog zadatka ažurirani (šta je još u `index.html`).

## Nije cilj
Menjanje logike preporuke; UI kod (`yld`, `_ty`, `_lock`, prikaz).

## Anti-ciljevi
Bilo koja promena preporuke na sajtu; dupla deklaracija između fajlova; testovi koji porede funkciju sa samom sobom.

## Pristupi
- **Doslovno premeštanje uz pomoćnike koji čitaju polja stranice (izabrano)** — isti obrazac kao prethodni zadatak; pomoćnici čitaju DOM samo pri pozivu, a test okruženje već ima lažna polja `bp`, `ct`, `ctCap`, `mine`, `poolIn`.
- Premestiti samo glavne funkcije, a pomoćnike lažirati u testovima — odbačeno: testovi bi proveravali lažne funkcije umesto pravih.
- Prepisati u čiste funkcije — odbačeno: rizik promene preporuke.

## Testovi (zaključani, `// zaključano 30. 11. 2026, nije nezavisno provereno`)
- `bestBuild(70)` i `bestBuild(0)` sa FALLBACK podacima: zaključati `s.weap`, `s.armor`, `s.ammo`, `s.food`, `s.pill`, `r.dmg`, `r.net`.
- `bestBuild` sa kontraktom (`ct`, `ctCap`, `bp` polja) i sa `NETMIN=20`.
- `bestDay(70)`: `fits`, `sB`/`sR` (weap/armor/ammo/food), `r.dmg`, `r.net`.
- `tuneQ` za jedan build: zaključan `qs1`.
- `poolAuto`: bez `POOLD` → `D.week.poolPerDay` ili 76; sa malim izmišljenim `POOLD` → zaključan broj.
- Keš: drugi poziv `bestBuild` sa istim ulazom vraća isti objekat (`RECB`).

## Provera
Testovi zeleni; `uporedi_stranicu`-tip poređenje stare i nove stranice; provera „isti kod” prema `main` (017e228); živo „Drpalo” poređenje `bestBuild`/`bestDay` stara vs nova verzija u browseru vlasnika pre spajanja.
