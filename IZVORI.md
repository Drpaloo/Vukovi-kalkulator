# Izvori i formule (kratko)

| Šta | Odakle | Status |
|---|---|---|
| Skilovi, oprema, firme, bitke, cene | `https://api2.warera.io/trpc/` (zvaničan API) | zvaničan |
| Vrednosti skilova (energy 100+10n, production 30+3n, management 1+n, companies 2+n) | API gameConfig, 25-26. 11. 2026 | zvaničan API |
| Motor 24 PP/dan po nivou (nivo 7 = 168) | ekran igre (tooltip) | potvrđeno u igri |
| PP radnika i plate firme | `employee.getCompanyRoster` (`hourly.production`; plata po danu = `24 × (hourly.wageCost + hourly.managerCost)`), traži ključ; nije u javnoj dokumentaciji | API, obračun igre, nije nezavisno proveren |
| Formula plate (Production ÷ 4 × vrednost PP × očekivanje) | poređenje sa API `wage` za dva radnika, 26. 11. 2026; nije u kodu, plata se uzima direktno iz API-ja (`employee.getCompanyRoster`, `hourly.wageCost`) | potvrđeno na 2 primera |
| Employee tax 17% | utiče na sreću (−tax² ÷ 60), ne na platu | zvaničan članak v0.28.3 |
| Management +2% učinka po poenu stata | članak v0.27 i API productionBonus | zvaničan |
| Formule štete i bonusa bitke | merenja u igri i zajednica (war-era.vercel.app/combat) | zajednica, delimično potvrđeno |
| Režimi Farm / Sustain / Push | definicija ponašanja po zahtevu korisnika (7. 12. 2026, screenshot tuđeg alata, brojevi nisu preuzeti); Push limit minusa 400 je izbor korisnika | odluka korisnika, „Farm*” (bez pilule) neprovereno |
| Mastery: nivo 51 = 10.000 XP, +20% po nivou, max 70, 1 poen po nivou, primer 62.850 XP → nivo 54 | zvanični članak v0.28.6-beta (api2.warera.io article 6b1437f66d76ed0e3139d441), 5. 12. 2026 | zvaničan |
| Mastery: XP iznad 50 = osnovni XP + 1,5 × bonus XP, raspon niskog/visokog kraja iz ukupnog XP-a | warera.unikhorne.dev/mastery (zajednica), 6. 12. 2026; poklapa se sa 3 primera iz članka, ostali nisu proveravani | zajednica, nije nezavisno proveren |
| Mastery: nivo iz profila (leveling.level 51, leveling.xp 96600 = prag nivoa 51 = 86.600 + 10.000), prestiž i bonus XP ukinuti od 6. 12. 2026. 16:00 UTC | api2.warera.io user.getUserById Drpalo, 6. 12. 2026 16:52 UTC + zvanični članak v0.28.6-beta (dopunjen 16:52 UTC) | zvaničan |
| Mastery poen dodaje jedan nivo na skil i može iznad 10; nivoi 51–70 daju mastery poene, ne skill poene | Drpalo, igra, 6. 12. 2026. (rečima, bez screenshot-a) + zvanični članak v0.28.6-beta (cena 1, 2, 4, 8 po bonus nivou) | potvrđeno u igri (+1 nivo, iznad 10); cena iznad 8 i gornja granica NEPROVERENO |
| Bonusi regiona, države, depoziti | nije proveravano posle updatea | NEPROVEREno, ne računa se |
| Lični rad, wooden case i pool loot | procena | okvirno |

Kalkulator ne pretvara grešku API-ja u nulu: ako radnici ne stignu, to piše na stranici.

Testovi označeni „zaključano” su karakterizacioni: zaključavaju današnji rezultat koda, a ne dokazuju da je formula tačna. „Provereno” sme da tvrdi samo vrednost sa statusom zvaničan ili potvrđeno u igri iz tabele iznad.
