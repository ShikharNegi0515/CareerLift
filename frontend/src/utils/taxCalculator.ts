/**
 * US Federal and State Tax Calculation engine (2025 / 2026 Tax Year)
 * Single Filer standard deduction: $15,000
 */

export interface TaxResult {
  grossPay: number;
  federalTax: number;
  effectiveFedRate: number;
  stateTax: number;
  effectiveStateRate: number;
  fica: number; // Social Security (capped at $176,100) + Medicare (1.45% + 0.9% additional over $200k)
  takeHomeTotal: number;
  monthlyTakeHome: number;
  biweeklyTakeHome: number;
  effectiveTotalTaxRate: number;
}

export interface StateTaxConfig {
  id: string;
  name: string;
  abbr: string;
  hasStateTax: boolean;
  topMarginalRate: string;
  notes: string;
}

export const US_STATES: StateTaxConfig[] = [
  { id: 'ca', name: 'California', abbr: 'CA', hasStateTax: true, topMarginalRate: '13.3%', notes: 'Progressive (1% to 13.3%). High bracket on >$1M.' },
  { id: 'ny', name: 'New York (NYC Resident)', abbr: 'NY', hasStateTax: true, topMarginalRate: '10.9% + 3.88% NYC', notes: 'Combined NY State + NYC municipal tax.' },
  { id: 'wa', name: 'Washington', abbr: 'WA', hasStateTax: false, topMarginalRate: '0.0%', notes: 'No state income tax on wage income.' },
  { id: 'tx', name: 'Texas', abbr: 'TX', hasStateTax: false, topMarginalRate: '0.0%', notes: 'No personal state income tax.' },
  { id: 'fl', name: 'Florida', abbr: 'FL', hasStateTax: false, topMarginalRate: '0.0%', notes: 'No personal state income tax.' },
  { id: 'ma', name: 'Massachusetts', abbr: 'MA', hasStateTax: true, topMarginalRate: '5.0% + 4% surtax', notes: '5% flat + 4% surtax over $1M (Fair Share).' },
  { id: 'co', name: 'Colorado', abbr: 'CO', hasStateTax: true, topMarginalRate: '4.4%', notes: 'Flat 4.4% state income tax.' },
];

export function calculateUSTaxes(grossIncome: number, stateId: string): TaxResult {
  const standardDeduction = 15000;
  const taxableIncome = Math.max(0, grossIncome - standardDeduction);

  // 1. Federal Income Tax Brackets (2025/2026 Single Filer)
  // 10% up to $11,925
  // 12% up to $48,475
  // 22% up to $103,350
  // 24% up to $197,300
  // 32% up to $250,525
  // 35% up to $626,350
  // 37% over $626,350
  let federalTax = 0;
  const fedBrackets = [
    { cap: 11925, rate: 0.10 },
    { cap: 48475, rate: 0.12 },
    { cap: 103350, rate: 0.22 },
    { cap: 197300, rate: 0.24 },
    { cap: 250525, rate: 0.32 },
    { cap: 626350, rate: 0.35 },
    { cap: Infinity, rate: 0.37 },
  ];

  let prevCap = 0;
  for (const b of fedBrackets) {
    if (taxableIncome > prevCap) {
      const taxableInBracket = Math.min(taxableIncome, b.cap) - prevCap;
      federalTax += taxableInBracket * b.rate;
      prevCap = b.cap;
    } else {
      break;
    }
  }

  // 2. FICA (Social Security & Medicare)
  // Social Security: 6.2% up to $176,100
  const ssCap = 176100;
  const socialSecurity = Math.min(grossIncome, ssCap) * 0.062;

  // Medicare: 1.45% all income + 0.9% additional over $200k
  let medicare = grossIncome * 0.0145;
  if (grossIncome > 200000) {
    medicare += (grossIncome - 200000) * 0.009;
  }
  const fica = socialSecurity + medicare;

  // 3. State Tax
  let stateTax = 0;
  if (stateId === 'ca') {
    // California progressive brackets
    const caBrackets = [
      { cap: 10412, rate: 0.01 },
      { cap: 24684, rate: 0.02 },
      { cap: 38959, rate: 0.04 },
      { cap: 54081, rate: 0.06 },
      { cap: 68350, rate: 0.08 },
      { cap: 349137, rate: 0.093 },
      { cap: 418961, rate: 0.103 },
      { cap: 698271, rate: 0.113 },
      { cap: Infinity, rate: 0.123 },
    ];
    let prev = 0;
    for (const b of caBrackets) {
      if (taxableIncome > prev) {
        const amt = Math.min(taxableIncome, b.cap) - prev;
        stateTax += amt * b.rate;
        prev = b.cap;
      } else break;
    }
  } else if (stateId === 'ny') {
    // NY State (~6.5% effective) + NYC Resident (~3.8% effective) ~ 9.5% combined
    stateTax = taxableIncome * 0.093;
  } else if (stateId === 'ma') {
    stateTax = taxableIncome * 0.05;
  } else if (stateId === 'co') {
    stateTax = taxableIncome * 0.044;
  } else {
    // WA, TX, FL -> 0%
    stateTax = 0;
  }

  const totalTax = federalTax + stateTax + fica;
  const takeHomeTotal = Math.max(0, grossIncome - totalTax);

  return {
    grossPay: grossIncome,
    federalTax: Math.round(federalTax),
    effectiveFedRate: Number(((federalTax / (grossIncome || 1)) * 100).toFixed(1)),
    stateTax: Math.round(stateTax),
    effectiveStateRate: Number(((stateTax / (grossIncome || 1)) * 100).toFixed(1)),
    fica: Math.round(fica),
    takeHomeTotal: Math.round(takeHomeTotal),
    monthlyTakeHome: Math.round(takeHomeTotal / 12),
    biweeklyTakeHome: Math.round(takeHomeTotal / 26),
    effectiveTotalTaxRate: Number(((totalTax / (grossIncome || 1)) * 100).toFixed(1)),
  };
}
