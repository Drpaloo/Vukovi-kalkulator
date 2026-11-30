# Gabonac matematičar

Kalkulator ratnog budžeta za igru [WarEra](https://app.warera.io). Upišeš ime iz igre, a stranica uživo povuče skilove, opremu, firme, cene, bitke i bounty iz WarEra API-ja i pokaže build sa najviše štete koji te ostavlja u plusu. Važi za svakog igrača.

## Kako se koristi
1. Otvori stranicu (ili `index.html` direktno u browseru).
2. Upiši ime iz igre i pritisni „Učitaj”.
3. API ključ nije obavezan. Treba samo za zaradu od radnika i žive cene opreme. Ako ga upišeš, ostaje u tvom browseru (localStorage, samo ako izabereš „Zapamti me”) i šalje se jedino na `api2.warera.io`.

## Privatnost
- Nema servera, naloga ni praćenja. Cela aplikacija je statička: `index.html` i `calc.js`.
- Jedini spoljni zahtevi idu na `https://api2.warera.io` (zvanični WarEra API). Fontovi su sistemski, bez trećih strana.
- U fajlovima nema ličnih podataka, ID-ova ni ključeva.

## Ekonomija firmi (stanje posle updatea 26. 10. 2026)
- PP firme na dan = Automated Engine (24 × nivo) + radnici; od toga plate radnika. Cene uživo sa marketa (proizvod po najboljoj kupovnoj, sirovina po najjeftinijoj prodajnoj), uz vreme preuzimanja.
- Radnici i plate se čitaju iz `employee.getCompanyRoster` i traže API ključ. Bez ključa računaju se samo motori i to piše na stranici.
- Skilovi: bez Entrepreneurship-a; energy 100+10/nivo, production 30+3/nivo, management 1+nivo (+2% učinka radnika po poenu), companies 2+nivo.

## Poznata ograničenja (označena kao neprovereno)
- Bonusi regiona, države i depozita nisu u računu.
- Specijalizacija radnika (+1% dnevno do 20% po proizvodu) se ne modeluje pri poređenju proizvoda; promena proizvoda kreće od 0 za novi proizvod.
- Lični rad (energija × production) je procena, ne merenje.
- Reset skilova i cena resetovanja u savetu nisu usklađeni sa updateom (1 besplatan reset).
- Cene opreme bez API ključa dolaze iz ugrađenog starog snimka.
- Procene nisu garantovana zarada. Izvori i formule: [IZVORI.md](IZVORI.md).

## Testovi
Četiri testirane oblasti (šteta u bitci, skilovi, firme i plate, dnevni obračun `calc`) žive u `calc.js` (klasičan skript, deli globalni opseg sa `index.html`), a testovi u `test/`. U `index.html` su još bez testova `bestBuild`/`bestBuild0`, `bestDay`, `tuneQ`, `poolAuto`/`poolAt`/`poolRounds`, `planEval`/`metaFor` i ostala matematika vezana za prikaz. Pokretanje: `node --test "test/*.test.js"` (Node 22, bez `npm install`). GitHub Actions pokreće iste testove na svaki push i PR.

## Objavljivanje
GitHub Pages: Settings > Pages > Deploy from branch > `main` / root.
