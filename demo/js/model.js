/*
 * Financial model: one source of truth for the business plan doc and the demo's
 * "Business Model" page. Monthly, 36 months, BDT. All inputs live in DEFAULTS;
 * the demo's sliders override a subset. Prices are VAT-exclusive (VAT 15% is
 * charged on top and passed to NBR, so it is not revenue).
 */
(function (root) {
  const DEFAULTS = {
    startYear: 2027,            // M1 = Jan 2027
    months: 36,
    launchMonth: 5,             // M1-M4 build, pilot launch in M5 (May 2027)
    appsMonth: 9,               // Android + iOS apps live

    // Landlord acquisition
    newLandlordsStart: 25,      // paying landlords signed in the launch month
    newLandlordsGrowth: 0.07,   // month-on-month growth of new sign-ups
    churn: 0.03,                // monthly loss of paying landlords

    // Plan mix and prices (BDT / month)
    mixBasic: 0.70, mixPro: 0.25, mixEnt: 0.05,
    priceBasic: 499, pricePro: 999, priceEnt: 4000,
    flatsBasic: 2.5, flatsPro: 10, flatsEnt: 40,

    // Transactions
    rentalRate: 0.03,           // share of listed flats rented through the platform each month
    processingFee: 1000,        // per completed rental (agreement + processing), paid by landlord
    verifyFee: 300,             // per tenant verification (reusable profile)
    verifiedPerRental: 2,       // applicants verified per completed rental
    premiumShare: 0.08,         // share of flats on premium listing
    premiumFee: 300,            // per flat per month
    photoShare: 0.30,           // share of new landlords buying a photo shoot
    photoFee: 1500,

    // Property management (Phase 3)
    pmStartMonth: 19,
    pmShare: 0.01,              // share of listed flats under management
    avgRent: 25000,
    pmFee: 0.08,

    // Variable costs
    gatewayPct: 0.02,           // SSLCommerz / bKash fee on collections
    nidCost: 15,                // per identity check via an EC-authorised partner
    smsPerLandlord: 10,         // SMS/email per active landlord per month
    cloudBase: 40000,           // after launch; 25,000 during build
    cloudPerLandlord: 15,

    // People (BDT / month, gross)
    salaryTechLead: 150000, salaryBackend: 90000, salaryFrontend: 80000,
    salaryDesigner: 70000, salaryQA: 45000, salaryMobile: 90000,
    salaryOps: 70000, salaryMarketing: 60000, salaryAdmin: 35000,
    salaryVerifier: 25000, salaryField: 25000, fieldTransport: 8000, salarySupport: 25000,
    founderSalary: 0,           // founders take equity, no salary in the base case
    overheadOnSalary: 0.10,     // festival bonus, mobile, food

    // Fixed overheads
    office: 70000,              // rent + utilities, ~1,200 sft in Dhaka
    legalRetainer: 15000,
    marketingLaunch: 300000,    // M5-M7
    marketingBase: 150000,      // after M7
    marketingPrelaunch: 200000, // M4
    miscPct: 0.05,

    // One-time setup
    oneTime: [
      ['Company formation (RJSC, trade licence, TIN, BIN, bank)', 80000],
      ['Legal documents (T&C, privacy, review policy, agreement templates)', 150000],
      ['Trademark filing', 30000],
      ['Laptops and equipment (8 sets)', 720000],
      ['Office advance (3 months) and furniture', 380000],
      ['Brand identity, logo, launch video', 150000],
      ['Photography kit (2 cameras, gimbal, lights)', 250000],
    ],
    contingencyPct: 0.10,
  };

  function run(overrides) {
    const a = Object.assign({}, DEFAULTS, overrides || {});
    const oneTimeTotal = Math.round(a.oneTime.reduce((s, r) => s + r[1], 0) * (1 + a.contingencyPct));
    const arpu = a.mixBasic * a.priceBasic + a.mixPro * a.pricePro + a.mixEnt * a.priceEnt;
    const flatsPer = a.mixBasic * a.flatsBasic + a.mixPro * a.flatsPro + a.mixEnt * a.flatsEnt;
    const rows = [];
    let landlords = 0, cash = -oneTimeTotal, minCash = cash, breakEven = null;

    for (let m = 1; m <= a.months; m++) {
      const live = m >= a.launchMonth;
      const k = m - a.launchMonth;
      const newL = live ? Math.round(a.newLandlordsStart * Math.pow(1 + a.newLandlordsGrowth, k)) : 0;
      const lost = Math.round(landlords * a.churn);
      landlords = landlords + newL - lost;
      const flats = Math.round(landlords * flatsPer);
      const rentals = Math.round(flats * a.rentalRate);
      const verifications = rentals * a.verifiedPerRental;
      const pmFlats = m >= a.pmStartMonth ? Math.round(flats * a.pmShare) : 0;

      const rev = {
        subscription: Math.round(landlords * arpu),
        processing: rentals * a.processingFee,
        verification: verifications * a.verifyFee,
        premium: Math.round(flats * a.premiumShare * a.premiumFee),
        photo: Math.round(newL * a.photoShare * a.photoFee),
        management: Math.round(pmFlats * a.avgRent * a.pmFee),
      };
      const revenue = Object.values(rev).reduce((s, v) => s + v, 0);

      // headcount
      const team = [];
      const hire = (role, n, pay) => { if (n > 0) team.push([role, n, pay]); };
      hire('Tech lead', 1, a.salaryTechLead);
      hire('Backend developer', 1, a.salaryBackend);
      hire('Frontend developer', 1, a.salaryFrontend);
      hire('UI/UX designer', m <= 6 ? 1 : 0.5, a.salaryDesigner);
      hire('QA engineer', m >= 3 ? 1 : 0, a.salaryQA);
      hire('Mobile developer', m >= a.launchMonth ? 1 : 0, a.salaryMobile);
      hire('Operations manager', m >= 4 ? 1 : 0, a.salaryOps);
      hire('Marketing manager', m >= 4 ? 1 : 0, a.salaryMarketing);
      hire('Accounts and admin', live ? 1 : 0, a.salaryAdmin);
      hire('Verification officer', live ? Math.max(1, Math.ceil(verifications / 400)) : 0, a.salaryVerifier);
      hire('Field onboarding executive', live ? Math.max(2, Math.ceil(newL / 40)) : 0, a.salaryField + a.fieldTransport);
      hire('Customer support', live ? Math.max(1, Math.ceil(landlords / 600)) : 0, a.salarySupport);
      hire('Founders', 2, a.founderSalary);
      const people = Math.round(team.reduce((s, r) => s + r[1] * r[2], 0) * (1 + a.overheadOnSalary));
      const headcount = team.filter(r => r[0] !== 'Founders').reduce((s, r) => s + r[1], 0);

      const marketing = m < 4 ? 0 : m === 4 ? a.marketingPrelaunch : (m <= a.launchMonth + 2 ? a.marketingLaunch : a.marketingBase);
      const tech = live ? a.cloudBase + Math.round(landlords * a.cloudPerLandlord) : 25000;
      const variable = Math.round(revenue * a.gatewayPct + verifications * a.nidCost + landlords * a.smsPerLandlord);
      const fixed = a.office + a.legalRetainer;
      const sub = people + marketing + tech + variable + fixed;
      const misc = Math.round(sub * a.miscPct);
      const cost = sub + misc;
      const net = revenue - cost;
      cash += net;
      if (cash < minCash) minCash = cash;
      if (breakEven === null && live && net >= 0) breakEven = m;

      rows.push({ m, year: a.startYear + Math.floor((m - 1) / 12), month: ((m - 1) % 12) + 1,
        newL, landlords, flats, rentals, verifications, pmFlats, rev, revenue,
        people, headcount, marketing, tech, variable, fixed, misc, cost, net, cash });
    }

    const years = [0, 1, 2].map(i => {
      const ys = rows.slice(i * 12, i * 12 + 12);
      const sum = f => ys.reduce((s, r) => s + f(r), 0);
      return {
        year: a.startYear + i,
        revenue: sum(r => r.revenue), cost: sum(r => r.cost), net: sum(r => r.net),
        subscription: sum(r => r.rev.subscription), processing: sum(r => r.rev.processing),
        verification: sum(r => r.rev.verification), premium: sum(r => r.rev.premium),
        photo: sum(r => r.rev.photo), management: sum(r => r.rev.management),
        people: sum(r => r.people), marketing: sum(r => r.marketing), tech: sum(r => r.tech),
        variable: sum(r => r.variable), fixed: sum(r => r.fixed), misc: sum(r => r.misc),
        endLandlords: ys.at(-1).landlords, endFlats: ys.at(-1).flats,
        rentals: sum(r => r.rentals), endHeadcount: ys.at(-1).headcount, endCash: ys.at(-1).cash,
      };
    });

    return { inputs: a, oneTimeTotal, arpu, flatsPer, rows, years, breakEven,
      fundingNeed: Math.ceil(-minCash / 100000) * 100000 };
  }

  const api = { DEFAULTS, run };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RentalModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
