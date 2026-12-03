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
| `model/run.js` | Prints the base-case projection: `node model/run.js` (`--json` for all rows) |
| `docs/ROADMAP.md` | Steps from demo approval to production web + apps |

## Run the demo

```
cd demo && npx serve .        # or any static server, or open index.html
```

Demo flow: Tenant applies → Admin verifies → Landlord accepts → Tenant signs agreement →
Landlord confirms move-in. Changes stay in that browser only (localStorage); "Demo reset" clears them.

## Numbers (base case)

Funding need ৳1.94 crore, monthly break-even Feb 2029 (M26), Year 3 revenue ৳2.44 crore.
Change assumptions in `DEFAULTS` in `demo/js/model.js`, or with the sliders on the demo's Business model page.
