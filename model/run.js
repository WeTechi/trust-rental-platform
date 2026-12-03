// Prints the base-case projection: node model/run.js [--json]
const { run } = require('../demo/js/model.js');
const r = run();
const L = n => (n / 100000).toFixed(1) + ' L';
if (process.argv.includes('--json')) { console.log(JSON.stringify(r, null, 1)); return; }
console.log('one-time', r.oneTimeTotal, 'arpu', r.arpu.toFixed(0), 'flats/landlord', r.flatsPer, 'break-even M', r.breakEven, 'funding need', r.fundingNeed);
for (const y of r.years) console.log(y.year, 'rev', L(y.revenue), 'cost', L(y.cost), 'net', L(y.net), 'LL', y.endLandlords, 'flats', y.endFlats, 'rentals', y.rentals, 'HC', y.endHeadcount, 'cash', L(y.endCash));
for (const x of r.rows) console.log(`M${x.m}`, x.newL, x.landlords, x.flats, x.rentals, 'rev', L(x.revenue), 'cost', L(x.cost), 'net', L(x.net), 'cash', L(x.cash), 'HC', x.headcount);
