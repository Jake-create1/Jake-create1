# Elbiler Danmark — sammenligning af elbiler

En interaktiv sammenligning af de ti mest solgte elbiler i Danmark, med fokus på de fire ting,
der afgør købet: **ladetid**, **rækkevidde**, **pris** og **anmeldelser**.

Mørkeblå brugerflade med grønne accentfarver. Ingen byggetrin, ingen afhængigheder — tre statiske filer.

## Hvad siden indeholder

| Sektion | Hvad den gør |
| --- | --- |
| **Toppen** | Animeret canvas med et net af punkter, en levende 10→80 %-ladering og tællere, der tæller op ved indlæsning |
| **Modeller** | Ti kort med 3D-hældning, lysskær der følger markøren og hjul der ruller; sortér efter popularitet / pris / rækkevidde / ladetid / samlet karakter, filtrér på pris, lang rækkevidde eller lynladning, plus løbende søgning |
| **Opladning** | Et 10–80 %-kapløb med animerede ladebjælker og et diagram over kilometer hentet pr. 10 minutter |
| **Rækkevidde & pris** | Diagram med skiftende mål: WLTP-rækkevidde, startpris, rækkevidde pr. 1.000 kr. og forbrug |
| **Anmeldelser** | Ekspert- og ejerkarakterer i animerede SVG-ringe, plusser og minusser samt en skreven dom for hver bil |
| **Fuld tabel** | Alle tal på én gang, klik på en kolonne for at sortere; klassens bedste markeret med grønt |
| **Sammenligningspanel** | Vælg op til tre biler med `+`-knappen og få et opslag side om side, der stjernemarkerer vinderen i hver række |

Alle sektioner toner ind, når man scroller, og hele siden falder sammen i én kolonne på mobil.
`prefers-reduced-motion` bliver respekteret — animationerne slås fra frem for blot at blive kortere.

## Bilerne

Rangeret efter nyindregistreringer i Danmark i 2026:

1. Škoda Elroq · 2. Toyota bZ4X · 3. Tesla Model Y · 4. Škoda Enyaq · 5. VW ID.4
6. Audi Q4 e-tron · 7. XPENG G6 · 8. Toyota C-HR+ · 9. VW ID. Buzz · 10. Toyota Urban Cruiser

## Sådan kører du den

Ingen installation, intet byggetrin:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

Eller åbn bare `index.html` i en browser.

## Filstruktur

```
index.html        opmærkning og sektioner
css/style.css     farver, layout og alle animationer
js/data.js        datasættet + hjælpefunktioner til karakterer (rediger her for at opdatere tal)
js/app.js         visning, diagrammer, filtrering, panel og detaljevindue
```

Alle ti biler ligger i ét array i `js/data.js`. Tilføj et objekt der, og bilen dukker automatisk op
i kortene, alle tre diagrammer, anmeldelserne, tabellen og sammenligningspanelet.

## Om tallene

Tallene er indsamlet i **august 2026** fra producenternes prislister, WLTP-godkendelsestal og
samlede danske og internationale køretests.

- Priser er danske vejledende priser inkl. moms og registreringsafgift, for indgangsvarianten medmindre andet er angivet
- Rækkevidde er producentens WLTP for modellens bedste variant
- Ladetid er 10–80 % på DC ved optimal batteritemperatur
- I dansk vintervejr skal du regne med cirka 25–30 % mindre end WLTP-tallet

Priserne på det her marked flytter sig hurtigt, og udstyrsniveauerne varierer. Bekræft de aktuelle
tal hos forhandleren, før du køber. Projektet er informativt og er ikke tilknyttet nogen producent
eller importør.

## Licens

MIT
