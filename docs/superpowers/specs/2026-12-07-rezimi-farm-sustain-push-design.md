# Režimi Farm / Sustain / Push u optimizatoru (dizajn, kratak)

Datum: 7. 12. 2026. Zahtev: Drpalo (screenshot tuđeg alata „Preporuke po Levelu”, brojevi se ne preuzimaju).

## Cilj
Igrač u Skilovi tabu, ispod optimizatora štete, izabere jedan od tri režima, a kalkulator sam preračuna preporučeni build za njegov nivo našim formulama i svežim cenama. Bez tabele svih nivoa.

## Odluke korisnika (kartice, 7. 12. 2026)
- Režimi kao na screenshotu: **Farm** = najveći bilans; **Sustain** = najveća šteta uz bilans ≥ minimuma; **Push** = najveća šteta bez ograničenja bilansa.
- **Bilans** = saldo dana iz našeg builda (isto što Preporuka već prikazuje: prihod štete, firme, rad, pool, bounty minus oprema, hrana, pill).
- Mesto: Skilovi tab, ispod optimizatora, u oba kalkulatora (Vukovi i Gabonac).
- Ne tabela; prekidač režima koji preračunava build.

## Moji predlozi (označeno kao moje odluke)
- Sustain je današnje ponašanje: koristi postojeće polje „Najmanji plus dnevno” (podrazumevano 20), pa se postojeći brojevi ne menjaju. Podrazumevani izbor je Sustain.
- Push = NETMIN = −PUSHMIN (vidi dole), Farm = cilj je najveći saldo dana (šteta samo kao tie-break). Pill se bira kao i danas (da/ne), pa Farm često ispadne bez pilule.
- **Push limit (odluka korisnika, 7. 12. 2026):** Push bez limita preporučuje avion i crveni set (9,55M štete, saldo −12.870 dnevno), pa Push traži najveću štetu uz saldo dana ne niži od −PUSHMIN (polje „Koliko želiš da potrošiš dnevno”, podrazumevano 400).
- Prikaz režima u kartici Preporuka: šteta, saldo dana, oprema; uz Push upozorenje „troši iz ušteđevine”.

## Pristup (izabran jer je najmanji i već testiran)
Režim je jedan parametar (`MODE`) pored `NETMIN`; `bestBuild` i `bestDay` u `calc.js` dobijaju cilj „najviše salda” (Farm). Nema novih formula, samo drugačiji izbor među već izračunatim kandidatima. Odbačeno: tabela svih nivoa (Drpalo ne želi), zaseban nov optimizator (dupliranje).

## Faze
1. `calc.js` + testovi: `MODE` u `bestBuild`/`bestDay` (Farm/Sustain/Push), ključ keša uključuje `MODE`; prekidač u UI koji preračunava Preporuku.
2. Skilovi (hill climb u `index.html`): Sustain i Push preko NETMIN odmah; Farm (cilj saldo) tek posle premeštanja `planEval` u `calc.js` sa testom, po pravilu repoa.

## Provera
Testovi: Sustain = današnji rezultat (regresija); Push šteta ≥ Sustain; Farm saldo ≥ Sustain saldo; Push saldo ≤ Sustain saldo. Zatim `node --test "test/*.test.js"` i provera u browseru bez grešaka u konzoli. Cene: sveže iz API-ja, vreme se prikazuje.

## Neprovereno
- Značenje „Farm*” (bez pilule) na screenshotu je pretpostavka iz opisa ispod naslova.
- Mastery nivoi 51+ nisu deo ovoga.
