import type { Explainer } from "./types";

/** How each amount is worked out, with real numbers. The pages show this below the tool. */
export const financeExplainers = {
  "tip-calculator": {
    title: "The tip formula, with examples",
    lead: "Multiply the bill by the percentage and divide by 100. Add the tip to the bill, and divide by the number of people.",
    formulas: [
      { from: "Bill", by: "× percent ÷ 100", to: "Tip" },
      { from: "Bill + tip", by: "÷ people", to: "Each share" },
    ],
    second: "To split it",
    examples: [
      { from: "$40.00", sum: "× 15 ÷ 100", to: "$6.00" },
      { from: "$62.50", sum: "× 20 ÷ 100", to: "$12.50" },
      { from: "$84.50", sum: "× 18 ÷ 100", to: "$15.21" },
      { from: "$120.00", sum: "× 22 ÷ 100", to: "$26.40" },
    ],
    method: {
      title: "18% of $84.50 in your head",
      lead: "Ten percent is easy: move the decimal point one place to the left. The rest follows from there.",
      steps: [
        { title: "Take ten percent", body: "Move the point one place to the left.", sum: "$84.50 → $8.45" },
        { title: "Double it", body: "That is a tip of 20%. You can stop here if you like.", sum: "2 × $8.45 = $16.90" },
        { title: "Take a tenth off", body: "Twenty percent less a tenth of it is 18%.", sum: "$16.90 − $1.69 = $15.21" },
      ],
    },
  },
  "discount-calculator": {
    title: "The discount formula, with examples",
    lead: "Take the discount from 100. What is left is the share of the price that you pay.",
    formulas: [
      { from: "Price", by: "× (100 − percent) ÷ 100", to: "Sale price" },
      { from: "Sale price", by: "÷ (100 − percent) × 100", to: "Price before" },
    ],
    second: "Back to the price before the sale",
    examples: [
      { from: "$80.00", sum: "25% off, × 0.75", to: "$60.00" },
      { from: "$45.00", sum: "10% off, × 0.90", to: "$40.50" },
      { from: "$129.99", sum: "30% off, × 0.70", to: "$90.99" },
      { from: "$250.00", sum: "15% off, × 0.85", to: "$212.50" },
    ],
    method: {
      title: "20% off, and then another 10%",
      lead: "Two discounts do not add up. The second one is taken from a price that is already lower.",
      steps: [
        { title: "Take off the first", body: "80% of the price is left.", sum: "$100 × 0.80 = $80" },
        { title: "Take off the second", body: "It counts from the $80 and not from the $100.", sum: "$80 × 0.90 = $72" },
        { title: "Compare with the start", body: "You save $28 on $100. That is 28%, not 30%.", sum: "$100 − $72 = $28" },
      ],
    },
  },
  "loan-calculator": {
    title: "How a monthly payment is worked out",
    lead: "Every payment is the same size, and the last one brings the loan to zero. In the formula, r is the rate for one month and n is the number of payments.",
    formulas: [
      { from: "Loan × r", by: "÷ (1 − (1 + r)⁻ⁿ)", to: "Payment" },
      { from: "Payment × n", by: "− loan", to: "Interest in all" },
    ],
    second: "What the loan costs",
    examples: [
      { from: "$1,200", sum: "0%, 12 months", to: "$100.00" },
      { from: "$10,000", sum: "12%, 3 years", to: "$332.14" },
      { from: "$30,000", sum: "7%, 5 years", to: "$594.04" },
      { from: "$350,000", sum: "6.5%, 30 years", to: "$2,212.24" },
    ],
    method: {
      title: "$30,000 at 7% for 5 years",
      lead: "With the numbers filled in, the formula is three short sums.",
      steps: [
        { title: "Find the rate for a month", body: "Divide the yearly rate by 12, and by 100 because it is a percentage.", sum: "7 ÷ 1,200 = 0.0058333" },
        { title: "Work out the lower part", body: "Five years are 60 payments, so n is 60.", sum: "1 − 1.0058333⁻⁶⁰ = 0.294595" },
        { title: "Divide", body: "On top is the interest of the first month, $30,000 × 0.0058333.", sum: "$175.00 ÷ 0.294595 = $594.04" },
      ],
    },
  },
  "amortization-calculator": {
    title: "How a payment splits into interest and principal",
    lead: "Interest is charged on what you still owe. It is paid first, and the rest of the payment makes the loan smaller.",
    formulas: [
      { from: "Balance", by: "× rate ÷ 12", to: "Interest this month" },
      { from: "Payment", by: "− interest", to: "Principal" },
    ],
    second: "The rest of the payment",
    examples: [
      { from: "Payment 1", sum: "$1,895.83 interest", to: "$316.41" },
      { from: "Payment 120", sum: "$1,610.47 interest", to: "$601.77" },
      { from: "Payment 240", sum: "$1,061.55 interest", to: "$1,150.69" },
      { from: "Payment 359", sum: "$23.76 interest", to: "$2,188.48" },
    ],
    method: {
      title: "The first payment on $350,000 at 6.5% for 30 years",
      lead: "The payment is $2,212.24 every month. The examples above show how much of it is principal later on.",
      steps: [
        { title: "Work out the interest", body: "A twelfth of the yearly rate, on everything you owe.", sum: "$350,000 × 0.065 ÷ 12 = $1,895.83" },
        { title: "Take it from the payment", body: "What is left goes to the loan itself.", sum: "$2,212.24 − $1,895.83 = $316.41" },
        { title: "Lower the balance", body: "Next month the interest is counted on this amount, so it is a little less.", sum: "$350,000 − $316.41 = $349,683.59" },
      ],
    },
  },
  "401k-calculator": {
    title: "How a 401(k) adds up",
    lead: "Three things fill it: what you put in from your pay, what your employer adds, and what the investments make over the years.",
    formulas: [
      { from: "Your pay", by: "× your percent", to: "Your money" },
      { from: "Your money", by: "× the match", to: "Employer's money" },
    ],
    second: "Up to the limit of your employer",
    examples: [
      { from: "3% of $60,000", sum: "$1,800 + $900 match", to: "$2,700" },
      { from: "6% of $60,000", sum: "$3,600 + $1,800 match", to: "$5,400" },
      { from: "10% of $60,000", sum: "$6,000 + $1,800 match", to: "$7,800" },
      { from: "15% of $200,000", sum: "stops at $25,500", to: "$25,500" },
    ],
    method: {
      title: "One year with a pay of $60,000",
      lead: "The employer in the examples adds 50 cents for every dollar, until you reach 6% of your pay. The last line shows the limit for 2027 for people under 50, without a match.",
      steps: [
        { title: "Your part", body: "Six percent of your pay goes in before you see it.", sum: "$60,000 × 6% = $3,600" },
        { title: "The match", body: "Half of that, because you put in the full 6%.", sum: "$3,600 × 50% = $1,800" },
        { title: "Growth", body: "What was there before grows as well. Here it was $10,000, with a return of 6%.", sum: "$10,000 × 6% = $600" },
      ],
    },
  },
  "future-value-calculator": {
    title: "How money grows with interest",
    lead: "Interest is added to the balance, and from then on it earns interest too. That is why the columns get taller faster and faster.",
    formulas: [
      { from: "Amount", by: "× (1 + r)ⁿ", to: "Future value" },
      { from: "Deposit", by: "× ((1 + r)ⁿ − 1) ÷ r", to: "Future value" },
    ],
    second: "For money that you add every time",
    examples: [
      { from: "$1,000", sum: "5%, 10 years, yearly", to: "$1,628.89" },
      { from: "$1,000", sum: "5%, 10 years, monthly", to: "$1,647.01" },
      { from: "$200 a month", sum: "5%, 20 years, monthly", to: "$82,206.73" },
      { from: "$10,000", sum: "7%, 30 years, yearly", to: "$76,122.55" },
    ],
    method: {
      title: "$1,000 at 5% a year",
      lead: "In the formulas, r is the rate for one period and n the number of periods. With interest once a year, a period is a year.",
      steps: [
        { title: "After one year", body: "Five percent of $1,000 is $50.", sum: "$1,000 × 1.05 = $1,050" },
        { title: "After two years", body: "Now it is five percent of $1,050. The extra $2.50 is interest on interest.", sum: "$1,050 × 1.05 = $1,102.50" },
        { title: "After ten years", body: "Ten times the same step. Without interest on interest it would be $1,500.", sum: "$1,000 × 1.05¹⁰ = $1,628.89" },
      ],
    },
  },
  "budget-calculator": {
    title: "The idea behind a good budget",
    lead: "Bring everything to the same period first, because paychecks and bills come at different times. Then take what goes out from what comes in.",
    formulas: [
      { from: "Income", by: "− needs − wants − savings", to: "Left over" },
      { from: "Income", by: "× 50%, 30%, 20%", to: "Needs, wants, savings" },
    ],
    second: "What the 50/30/20 rule allows",
    examples: [
      { from: "$110 a week", sum: "× 52 ÷ 12", to: "$476.67 a month" },
      { from: "$500 a week", sum: "× 52 ÷ 12", to: "$2,166.67 a month" },
      { from: "$2,150 every 2 weeks", sum: "× 26 ÷ 12", to: "$4,658.33 a month" },
      { from: "$900 a year", sum: "÷ 12", to: "$75.00 a month" },
    ],
    method: {
      title: "The rule for an income of $4,000",
      lead: "It is a place to start and no law. Where rent is high, 60/20/20 can be closer to real life.",
      steps: [
        { title: "Half for needs", body: "Rent, food, power, transport to work, insurance and the least you have to pay on debt.", sum: "$4,000 × 50% = $2,000" },
        { title: "Up to 30% for wants", body: "Eating out, trips, hobbies and subscriptions.", sum: "$4,000 × 30% = $1,200" },
        { title: "The rest for savings", body: "An emergency fund, retirement, and paying off debt faster than you have to.", sum: "$4,000 × 20% = $800" },
      ],
    },
  },
} as const satisfies Record<string, Explainer>;
