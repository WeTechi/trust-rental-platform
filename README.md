# Trust-Based Rental Platform (working name: আস্থা)

A verified rental marketplace for Dhaka: Landlord, Tenant and Admin portals, two-way reviews,
rental history and digital agreements. This repo holds the clickable demo and the financial model.
The production web and apps get built here after the demo is approved.

## Layout

| Path | What |
| --- | --- |
| `demo/` | Static clickable demo (no build step). Open `demo/index.html` or serve the folder. |
| `demo/js/model.js` | 36-month financial model: the single source of the business plan's numbers |
| `demo/js/data.js` | Sample data. Every name, address and review is invented. |
| `demo/js/fx.js` | Motion layer: 3D hero city (three.js 0.149 from jsDelivr, lazy), card tilt, reveal, count-up. Falls back to the SVG skyline; off under reduced motion. |
| `demo/js/tour.js` | 360° virtual tour: five rooms (`img/pano-*.jpg`), drag / pinch / arrow keys, door hotspots, mini floor plan, phone-tilt mode. Flat strip without WebGL. |
| `demo/img/` | Sample photos and 360° panoramas, all CC0 (Openverse / WordPress Photo Directory, Poly Haven); sources in `img/credits.json` |
| `model/run.js` | Prints the base-case projection: `node model/run.js` (`--json` for all rows) |
| `docs/ROADMAP.md` | Steps from demo approval to production web + apps |
| `share/` | Files for reviewers: `Astha-Business-Plan.pdf` (export of the plan doc) and `Astha-Demo.html` (the whole demo in one file) |

## For reviewers

**Live demo: https://wetechi.github.io/trust-rental-platform/** (redeployed automatically on every push to `demo/`).
Offline copy: download `share/Astha-Demo.html` (open it, then **Download raw file**) and double-click it.
`share/Astha-Business-Plan.pdf` opens right on GitHub. Both are refreshed whenever the plan or demo changes:
`node scripts/bundle-demo.js` rebuilds the demo file; the PDF is re-exported from the plan doc.

## Run the demo

```
cd demo && npx serve .        # or any static server, or open index.html
```

Tenant side also has: smart search in plain Bangla or English ("উত্তরায় ৩ বেড ৩০ হাজারের মধ্যে"), list / map view,
save (♥), sort, and on each flat a 360° tour, floor plan, monthly cost and affordability check, nearby places,
commute time to the office, a location map with "Google Maps-এ খুলুন / পথ দেখুন", and a visit picker (in person or video call).

The map view is a live OpenStreetMap (Leaflet 1.9.4 from jsDelivr, no API key). Without internet the drawn SVG map
stays. Pins and the listing circle are approximate on purpose: the exact address shows only after a visit is confirmed.

Demo flow: Tenant applies → Admin verifies → Landlord accepts → Tenant signs agreement →
Landlord confirms move-in. Changes stay in that browser only (localStorage); "Demo reset" clears them.

## Numbers (base case)

Funding need ৳1.94 crore, monthly break-even Feb 2029 (M26), Year 3 revenue ৳2.44 crore.
Change assumptions in `DEFAULTS` in `demo/js/model.js`, or with the sliders on the demo's Business model page.
