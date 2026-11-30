# Pravila rada u repou „Vukovi kalkulator”

Ovo je statička stranica (jedan `index.html` i `calc.js`) za igru WarEra. Pravila ispod važe za svakog ko radi u repou, uključujući Claude Code.

## Jezik
- Sve u repou je na srpskom, latinicom: kod komentari, dokumenti, README, poruke o greškama na stranici i commit poruke.
- Nazivi funkcija, promenljivih i skill-ova ostaju kakvi jesu (npr. `superpowers:brainstorming`).

## Postupak rada
Za svaku veću promenu redom:
1. `superpowers:brainstorming` pre bilo kakvog kreiranja ili menjanja ponašanja.
2. `superpowers:writing-plans` za plan sa koracima i proverama.
3. `superpowers:executing-plans`, uz `superpowers:test-driven-development` za svaku izmenu koda.
4. `superpowers:systematic-debugging` za svaku grešku ili neočekivano ponašanje, pre predloga ispravke.
5. `superpowers:requesting-code-review` preko posebnog agenta za pregled, ne sam sebi.
6. `superpowers:receiving-code-review` pre nego što se primene primedbe. Primedbe se proveravaju, ne prihvataju slepo.
7. `superpowers:verification-before-completion` pre svake tvrdnje da je posao gotov.

## Formule i testovi
- U `calc.js` žive četiri testirane oblasti: šteta u bitci, skilovi, firme i plate, dnevni obračun (`calc`). `calc()` poziva `poolAuto`, koji je još u `index.html`.
- U `index.html` su, bez testova, ostali: `bestBuild`/`bestBuild0`, `bestDay`, `tuneQ`, `poolAuto`/`poolAt`/`poolRounds`, `planEval`/`metaFor` sa `XPL`/`META` i ostala matematika vezana za prikaz.
- Pre izmene formule koja je još u `index.html`, prvo je doslovno premesti u `calc.js` i pokrij testom, pa tek onda menjaj.
- Formule se ne dupliraju između `index.html` i `calc.js`.
- Kad se `calc.js` menja, podigni broj `?v=` u `<script src="calc.js?v=N">` u `index.html` (GitHub Pages keširaju oko 10 minuta).
- Svaka izmena formule počinje testom koji pada na trenutnom kodu, pa tek onda menjanje koda.
- Izvor svake vrednosti ide u `IZVORI.md` (zvaničan API, ekran igre, zajednica ili neprovereno).
- Ako formula nema izvor, u test ide karakterizacioni test (zaključava današnji rezultat) sa komentarom u obliku `// zaključano <datum>, nije nezavisno provereno` (npr. `// zaključano 30. 11. 2026, nije nezavisno provereno`). „Provereno” smeju da tvrde samo testovi vrednosti potvrđenih u `IZVORI.md` (zvaničan / potvrđeno u igri).
- Test komanda: `node --test "test/*.test.js"` (Node 22, bez `npm install`).
- Pre tvrdnje „gotovo” pokreni `node --test "test/*.test.js"`, otvori stranicu u browseru i proveri da nema grešaka u konzoli.

## Ograničenja
- Bez build koraka, bez `npm`, bez biblioteka i bez servera. Stranica mora da radi otvaranjem `index.html` i preko GitHub Pages.
- Jedini spoljni API je `https://api2.warera.io`. Novi spoljni zahtevi, fontovi trećih strana i praćenje se ne dodaju (privatnost iz `README.md`).
- `calc.js` je klasičan skript bez modula i deli globalni opseg sa `index.html`. Ne sme da postoji duplo deklarisana promenljiva ili funkcija (`const`, `let`, `function`) u oba fajla.
- Brojevi na stranici se ne menjaju bez razloga. Ako se menjaju, to ide u commit poruku i u `IZVORI.md`.
- Ne dodaju se lični podaci, ID-ovi, ključevi ni tokeni u fajlove.

## Git
- Ne menjaj `main` direktno. Radi na grani (npr. `calc-js-testovi`), pa izmene idu kroz PR koji vlasnik spaja.
- Ne pushuj i ne otvaraj PR bez izričitog zahteva.
- Commit poruke su na srpskom, kratke u prvom redu, sa objašnjenjem ako treba.
- `.superpowers/` je lokalni radni prostor i nije u repou (vidi `.gitignore`).
- Pre commit-a proveri `git status` i ne dodaj fajlove koji nisu deo zadatka.

## Dokumenti
- Dizajn i planovi su u `docs/superpowers/specs/` i `docs/superpowers/plans/`, datum u imenu fajla.
- Ne pravi nove `.md` fajlove bez potrebe. Izmene postojećih dokumenata idu u isti commit kao izmena koda na koju se odnose.
