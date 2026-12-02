// What a bookkeeper's firm pays, as shown on the public pages (the front page and
// the sign-up screen), where nobody is signed in yet and the server can't be asked.
//
// KEEP IN STEP with the amounts the server actually charges:
//   Ledger-Accounting/src/routes/platformFees.js  (FEE_BASE, FEE_PAYROLL, FEE_PER_EMPLOYEE)
// and with section 4 of the partner agreement in routes/partnerAgreements.js.
export const BOOKKEEPER_FEES = {
  firm:          0,   // no platform fee for the bookkeeper's own firm
  client:        15,  // $ per client per month, no payroll
  payrollClient: 25,  // $ per payroll client per month...
  perEmployee:   5,   // ...plus $ per active employee per month
};
