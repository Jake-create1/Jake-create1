# Elbiler Danmark — EV Comparison

An interactive comparison of the ten best-selling electric cars in Denmark, focused on the four
things that decide the purchase: **charging time**, **range**, **price** and **reviews**.

Dark-blue interface with green accents, no build step, no dependencies — three static files.

## What's in it

| Section | What it does |
| --- | --- |
| **Hero** | Animated node-network canvas, a live 10→80% charging ring, counters that count up on load |
| **Models** | Ten cards with 3D tilt, pointer-tracking glow and rolling wheels; sort by popularity / price / range / charging / overall score, filter by budget, long range or fast charging, plus live search |
| **Charging** | A 10–80% "race" with animated flowing charge bars, and a km-recovered-per-10-minutes chart |
| **Range & price** | Switchable bar chart: WLTP range, starting price, range per 1.000 kr, consumption |
| **Reviews** | Expert and owner scores with animated SVG score rings, pros/cons and a written verdict per car |
| **Full table** | Every figure at once, click any column to sort; class leaders highlighted in green |
| **Compare drawer** | Pick up to three cars with the `+` button for a side-by-side sheet that stars the winner in each row |

Every section animates in on scroll, and the whole thing collapses to a single column on mobile.
`prefers-reduced-motion` is respected — animations are disabled rather than merely shortened.

## The cars

Ranked by 2026 Danish new registrations:

1. Škoda Elroq · 2. Toyota bZ4X · 3. Tesla Model Y · 4. Škoda Enyaq · 5. VW ID.4
6. Audi Q4 e-tron · 7. XPENG G6 · 8. Toyota C-HR+ · 9. VW ID. Buzz · 10. Toyota Urban Cruiser

## Running it

No build, no install:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

Or just open `index.html` in a browser.

## Structure

```
index.html        markup and section scaffolding
css/style.css     theme tokens, layout, every animation
js/data.js        the dataset + scoring helpers (edit this to update figures)
js/app.js         rendering, charts, filtering, drawer, modal
```

All ten cars live in one array in `js/data.js`. Add an object there and it appears in the cards,
all three charts, the reviews grid, the table and the comparison drawer automatically.

## About the data

Figures were collected in **August 2026** from manufacturer price lists, WLTP homologation numbers
and aggregated Danish and international road tests.

- Prices are Danish list prices including VAT and registration tax, for the entry variant unless stated
- Range is manufacturer WLTP for the best-performing variant of each model
- Charging time is 10–80% on DC at optimal battery temperature
- In Danish winter conditions, plan for roughly 25–30% less than the WLTP figure

Prices in this market move quickly and equipment levels vary. Confirm current figures with the
dealer before buying. This project is informational and is not affiliated with any manufacturer
or importer.

## Licence

MIT
