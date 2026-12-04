// Rental-property grouping for the Profit & Loss.
//
// A company that owns property marks its accounts with three subtypes in the
// Chart of Accounts: "Rental Income" (rent received), "Rental Expense" (costs of
// the unit that is rented out) and "Property Expense" (costs of a property the
// owners use themselves). When any of those are present, the P&L shows the rental
// as its own block — rental income, rental expenses, rental profit — with the
// property costs and everything else below it. A company that uses none of these
// subtypes gets `null` back and its P&L is drawn exactly as before.
export const RENTAL_INCOME    = 'Rental Income';
export const RENTAL_EXPENSE   = 'Rental Expense';
export const PROPERTY_EXPENSE = 'Property Expense';

const num    = (v) => Number(v || 0);
const round2 = (x) => Math.round(x * 100) / 100;
const same   = (a, b) => String(a || '').trim().toLowerCase() === b.toLowerCase();
const totals = (rows) => ({ a: round2(rows.reduce((s, r) => s + num(r.a), 0)), b: round2(rows.reduce((s, r) => s + num(r.b), 0)) });

// Turn the server's category lists into rows of { category, subtype, a, b }:
// a = this period, b = the comparison period (0 when nothing is being compared).
// A category that only appears in the comparison period is kept, so the two
// columns always add up.
export function plRows(aRows = [], bRows = []) {
  const map = new Map();
  for (const r of aRows || []) map.set(r.category, { category: r.category, subtype: r.subtype || null, a: num(r.amount), b: 0 });
  for (const r of bRows || []) {
    const e = map.get(r.category) || { category: r.category, subtype: r.subtype || null, a: 0, b: 0 };
    e.b = num(r.amount);
    if (!e.subtype && r.subtype) e.subtype = r.subtype;
    map.set(r.category, e);
  }
  return [...map.values()];
}

export function groupPL(revRows = [], expRows = []) {
  const rentalIncome   = revRows.filter((r) => same(r.subtype, RENTAL_INCOME));
  const rentalExpenses = expRows.filter((r) => same(r.subtype, RENTAL_EXPENSE));
  const propertyCosts  = expRows.filter((r) => same(r.subtype, PROPERTY_EXPENSE));
  if (!rentalIncome.length && !rentalExpenses.length && !propertyCosts.length) return null;

  const otherRevenue  = revRows.filter((r) => !same(r.subtype, RENTAL_INCOME));
  const otherExpenses = expRows.filter((r) => !same(r.subtype, RENTAL_EXPENSE) && !same(r.subtype, PROPERTY_EXPENSE));
  const income = totals(rentalIncome), costs = totals(rentalExpenses);
  return {
    rental: {
      income: rentalIncome, incomeTotal: income,
      expenses: rentalExpenses, expenseTotal: costs,
      // Rental profit only means something once rent is marked as Rental Income.
      hasIncome: rentalIncome.length > 0,
      profit: { a: round2(income.a - costs.a), b: round2(income.b - costs.b) },
    },
    property: { expenses: propertyCosts, total: totals(propertyCosts) },
    other: {
      revenue: otherRevenue, revenueTotal: totals(otherRevenue),
      expenses: otherExpenses, expenseTotal: totals(otherExpenses),
    },
  };
}
