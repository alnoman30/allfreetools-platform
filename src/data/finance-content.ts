import { financeExplainers } from "./finance-explainers";
import type { ToolContent } from "./types";

const link = "Copy the link in the panel. It holds your numbers behind the # sign, and browsers do not send that part to a website. Anyone who gets the link can read them.";

/** What the business and finance pages say under the tool. */
export const financeContent: Record<string, ToolContent> = {
  "business-finance/tip-calculator": {
    explain: financeExplainers["tip-calculator"],
    title: "Tip Calculator: Tip, Total and Split Bill",
    lead: "Work out the tip, split the bill, and see six tips side by side.",
    steps: [
      { title: "Type the bill", body: "Add the number of people if you share it. The buttons go up and down by one." },
      { title: "Choose a tip", body: "Tap a percentage or type your own. The cards below the calculator show what each one comes to." },
      { title: "Round it if you like", body: "Turn the total or each share into whole dollars. The page shows what the tip is then." },
    ],
    faqs: [
      {
        question: "How much should I tip in the United States?",
        answer:
          "In restaurants with table service, 15% to 20% of the bill before tax is common, and many people give 20% for good service. For takeout or at a counter it is up to you.",
      },
      {
        question: "Do I tip on the amount before or after tax?",
        answer:
          "Etiquette guides usually say before tax. Type the tax from your bill into Tip before tax, and the tip leaves it out. Many people simply use the total, and the difference is small.",
      },
      {
        question: "What if the bill cannot be split evenly?",
        answer: "Then someone pays a cent more. The page says how many people pay which amount, so the shares add up to the exact total.",
      },
      {
        question: "The bill already has a service charge. Do I tip again?",
        answer: "Look for words such as gratuity or service charge, which restaurants often add for large groups. If it is there, you do not have to add more.",
      },
      {
        question: "How do I work out 20% without a calculator?",
        answer: "Move the decimal point one place to the left and double the result. On $62.50 that is $6.25, and then $12.50.",
      },
      { question: "How do I send the result to my friends?", answer: link },
    ],
    about: [
      "All amounts are counted in cents. When a total does not divide evenly, the leftover cents are given out one by one and not lost in rounding.",
      "What people tip depends on the country. In Japan it is not usual, and in much of Europe service is part of the price.",
    ],
  },
  "business-finance/discount-calculator": {
    explain: financeExplainers["discount-calculator"],
    title: "Discount Calculator: Sale Price and Percent Off",
    lead: "Find the sale price, the percent off or the price before the sale, with coupons and sales tax.",
    steps: [
      { title: "Choose what you want to know", body: "The sale price, the discount in percent, or what something cost before." },
      { title: "Fill in what you have", body: "Tap a common discount or type your own number." },
      { title: "Add the rest", body: "A second discount, a coupon, sales tax and the number of items are in the panel. The list shows every step down to what you pay." },
    ],
    faqs: [
      { question: "How do I take 25% off a price?", answer: "Multiply it by 0.75, or take away a quarter. $80 becomes $60." },
      {
        question: "Is 20% off plus another 10% the same as 30%?",
        answer: "No, it is 28%. The second discount counts from the price that is already lower. Type both, and the page shows what you save in all.",
      },
      {
        question: "Which comes first, the discount or the coupon?",
        answer: "This page takes the percentages first and then the coupon in dollars, as most stores do. Some do it the other way round, which makes the price a little higher.",
      },
      {
        question: "Is sales tax counted before or after the discount?",
        answer: "After. In the US, sales tax is normally charged on the reduced price. Coupons from a manufacturer can be an exception, because the store gets that money back.",
      },
      {
        question: "How do I find the price before the sale?",
        answer: "Choose Price before and type the sale price and the discount. $60 at 25% off was $80, because $60 is three quarters of it.",
      },
      { question: "Can I check whether a sale is real?", answer: "Choose Percent off and type both prices. If the tag says half price and the page says 35%, the tag is wrong." },
    ],
    about: [
      "Every step is rounded to the cent, in the order in which a register does it. Stores can round each item on its own, so a long receipt may differ by a cent or two.",
      "The table below the calculator shows every discount from 5% to 90% for your price.",
    ],
  },
  "business-finance/loan-calculator": {
    explain: financeExplainers["loan-calculator"],
    title: "Loan Calculator: Monthly Payment and Interest",
    lead: "Work out the monthly payment for a car, a home or a personal loan, or turn it around and see what you can borrow.",
    steps: [
      { title: "Fill in the loan", body: "The amount, the interest rate for a year, and the term in years or months. The examples fill in all three." },
      { title: "Look at the cost", body: "You see the payment, the interest in all and the month of the last payment." },
      { title: "Compare", body: "Tap a shorter or a longer term, or add something extra each month. The chart shows how much sooner you are done." },
    ],
    faqs: [
      {
        question: "What is the difference between the interest rate and the APR?",
        answer: "The interest rate sets your payment. The APR also has most fees in it, so it is better for comparing two offers. Type the interest rate here to get the payment.",
      },
      { question: "Is a longer term better?", answer: "It lowers the payment and raises the cost. $30,000 at 7% costs $3,347 in interest over 3 years and $8,034 over 7 years." },
      {
        question: "How do I find out what I can borrow?",
        answer: "Choose What I can borrow and type the payment that fits your budget. A bank also looks at your income, your other debt and your credit, so it can offer less.",
      },
      {
        question: "What do extra payments do?",
        answer: "They go straight to the loan, so every later month has less interest. Ask your lender first, because a few loans charge a fee for paying early.",
      },
      {
        question: "Does it work for a mortgage?",
        answer: "Yes, for principal and interest. Property tax, home insurance and mortgage insurance come on top. For a full payment schedule, use the Amortization Calculator.",
      },
      {
        question: "Why is my bank's number a little different?",
        answer: "Banks can count the days between payments, start the interest on another day or add fees to the loan. The page counts equal months with a fixed rate.",
      },
      { question: "How do I keep or share my numbers?", answer: link },
    ],
    about: [
      "The page works out every payment to the cent, as a bank does, and does not only use the formula. The last payment is what is left, so it can be a few cents smaller or larger than the others.",
      "The result is an estimate and no offer or financial advice. Your contract has the exact numbers.",
    ],
  },
  "business-finance/amortization-calculator": {
    explain: financeExplainers["amortization-calculator"],
    title: "Amortization Calculator: Payment Schedule With Extra Payments",
    lead: "See every payment of a mortgage or another loan, and what paying a little extra saves you.",
    steps: [
      { title: "Fill in the loan", body: "The amount, the yearly rate and the term. Choose the month of the first payment if it is not the next one." },
      { title: "Read the schedule", body: "The chart shows how the interest shrinks year by year. Open a year in the table to see its months." },
      { title: "Try extra payments", body: "Add an amount for every month, or a single one with a payment of your choice. Print the schedule or save it for a spreadsheet." },
    ],
    faqs: [
      {
        question: "What does amortization mean?",
        answer: "Paying off a loan in equal payments over a fixed time. Each payment covers the interest of that month, and the rest lowers what you owe.",
      },
      {
        question: "Why do I pay so much interest at the start?",
        answer:
          "Because interest is charged on what you still owe, and that is most at the start. On $350,000 at 6.5% over 30 years, principal is the larger part only from payment 233.",
      },
      {
        question: "How much do extra payments save?",
        answer: "More than most people expect. $200 extra each month on that loan saves about $108,000 in interest and ends it 6 years and 2 months sooner.",
      },
      {
        question: "When should I make a single extra payment?",
        answer: "As early as you can. The same amount saves more in year 2 than in year 20, because it stops interest for more years. Change With payment to compare.",
      },
      {
        question: "Does it include property tax and insurance?",
        answer: "No. Many lenders collect them together with the payment, so your bill can be higher than the number here.",
      },
      { question: "Can I use it for a loan that already runs?", answer: "Yes. Type what you still owe as the amount and the years that are left as the term." },
      {
        question: "What is in the CSV file?",
        answer: "One row for each payment, with the month, what you pay, interest, principal and what is left. It opens in Excel, Google Sheets and Numbers.",
      },
    ],
    about: [
      "Interest is worked out each month on the balance and rounded to the cent, and the last payment settles what is left. The columns therefore add up exactly.",
      "It is meant for loans with a fixed rate. With an adjustable rate the schedule is right until the rate changes. It is an estimate and no financial advice.",
    ],
  },
  "business-finance/401k-calculator": {
    explain: financeExplainers["401k-calculator"],
    title: "401(k) Calculator With Employer Match and 2027 Limits",
    lead: "Estimate what your 401(k) could hold on the day you retire, with the match from your employer.",
    steps: [
      { title: "Tell it where you are", body: "Your age, when you want to retire, your pay and what is in the account now." },
      { title: "Set your part and the match", body: "Drag the slider to your percentage. Your benefits page says how your employer matches, such as 50% up to 6% of your pay." },
      { title: "Try other expectations", body: "Return, raises and inflation are guesses. Change them, and look at the amount in today's money as well." },
    ],
    faqs: [
      {
        question: "How much can I put into a 401(k) in 2027?",
        answer:
          "$25,500 from your pay. From the year you turn 50 it is $34,000, and in the years you turn 60, 61, 62 or 63 it is $37,250 if your plan allows it. Together with your employer the limit is $75,000, without the extra for older savers. The numbers are from IRS Notice 2026-66.",
      },
      {
        question: "What does a 50% match up to 6% mean?",
        answer:
          "For every dollar you put in, your employer adds 50 cents, until you have put in 6% of your pay. With $60,000 that is $1,800 a year. If you put in less than 6%, you leave part of it behind, and the page tells you how much.",
      },
      {
        question: "Which return should I use?",
        answer: "Nobody knows what the markets will do. The page starts at 6%, which is an assumption and no forecast. Try 4% and 8% to see how wide the range is.",
      },
      {
        question: "What does today's money mean?",
        answer: "Prices rise, so a dollar in 30 years buys less. The smaller number shows what the balance would buy at today's prices. Set inflation to 0 to leave it out.",
      },
      {
        question: "Are taxes counted?",
        answer: "No. You pay income tax on money from a traditional 401(k) when you take it out. With a Roth 401(k) you pay the tax before it goes in.",
      },
      {
        question: "Is the employer's money mine right away?",
        answer: "Not always. Many plans have a vesting schedule, and you keep all of the match only after some years. What you put in yourself is always yours.",
      },
      {
        question: "When can I take the money out?",
        answer: "Usually from age 59 and a half without the extra 10% tax. There are exceptions, for example if you leave your job in or after the year you turn 55.",
      },
    ],
    about: [
      "The page adds your money and the match every month and lets the balance grow each month. It stops at the IRS limits, and raises them every year by the inflation you type, because they have followed prices so far.",
      "It is an estimate and no financial advice. Fees of the plan are not counted, so take them off the return: with 6% and fees of 0.5%, type 5.5.",
    ],
  },
  "business-finance/future-value-calculator": {
    explain: financeExplainers["future-value-calculator"],
    title: "Future Value Calculator: Savings and Compound Interest",
    lead: "See what your savings grow to, or how much to put away for a goal.",
    steps: [
      { title: "Fill in what you have", body: "An amount to start with, money that you add every month or year, or both." },
      { title: "Add the rate and the years", body: "Use the yearly rate of your account. The chart shows what you paid in and what is interest." },
      { title: "Turn it around", body: "Choose What to save, type your goal, and you get the amount to add each month." },
    ],
    faqs: [
      {
        question: "What is compound interest?",
        answer: "Interest that earns interest itself. $1,000 at 5% makes $50 in the first year and $52.50 in the second, because the $50 now earns something too.",
      },
      { question: "How long until my money doubles?", answer: "Divide 72 by the rate. At 6% it takes about 12 years, at 3% about 24. This works well for rates up to about 10%." },
      {
        question: "Does it matter how often interest is added?",
        answer: "A little. $10,000 at 5% makes $500 in a year when interest is added once, and $512.67 when it is added daily.",
      },
      {
        question: "Should I type the interest rate or the APY?",
        answer: "With an APY, choose Yearly, because it already has the interest on interest in it. With a plain interest rate, choose how often your bank adds it.",
      },
      {
        question: "What does inflation do here?",
        answer: "It does not change the balance. It shows what that amount would buy at today's prices, so you can judge whether your goal is high enough.",
      },
      {
        question: "Can I use it for stocks?",
        answer: "You can type an average return, but stocks go up and down and may lose money. The page draws a smooth line that a real account will not follow.",
      },
      { question: "Are taxes on interest counted?", answer: "No. If your interest is taxed every year, use the rate that is left after tax." },
    ],
    about: [
      "The page goes month by month. When interest is added once a year or every day, it uses the monthly rate that gives exactly the same result after a year.",
      "It is an estimate and no financial advice. Rates of savings accounts change, and nothing here is a promise of your bank.",
    ],
  },
  "business-finance/budget-calculator": {
    explain: financeExplainers["budget-calculator"],
    title: "Budget Calculator: Monthly Budget With the 50/30/20 Rule",
    lead: "Plan what comes in, what goes out and what is left, in weeks, months or years.",
    steps: [
      { title: "Start with your income", body: "Type what arrives in your account after taxes. A paycheck every two weeks is turned into a month for you." },
      { title: "Fill in what you spend", body: "Change the names, remove lines you do not need and add your own. Bills can be weekly, monthly or yearly." },
      { title: "See what is left", body: "The panel shows what is left over and compares your plan with a rule such as 50/30/20." },
    ],
    faqs: [
      {
        question: "What is the 50/30/20 rule?",
        answer:
          "Half of your income after taxes goes to needs, 30% to wants and 20% to savings and extra payments on debt. It is a rule of thumb, so choose 60/20/20 or 70/20/10 if that is closer to your life.",
      },
      {
        question: "What counts as a need?",
        answer:
          "What you have to pay whatever happens: a home, food, power, getting to work, insurance and the smallest payment on your debt. A phone is a need, the newest one is a want.",
      },
      {
        question: "Why is my month higher than two paychecks?",
        answer:
          "With a paycheck every two weeks you get 26 in a year, not 24. The page divides the 26 by 12. Most months bring two, so put something aside in the two months that bring three.",
      },
      {
        question: "How do I plan bills that come once a year?",
        answer: "Type the full amount and choose a year. The page counts a twelfth for every month, which is what you should put aside.",
      },
      {
        question: "Where is my budget saved?",
        answer:
          "Only in this browser, on this device. Nothing is sent to us. It is gone when you press Start over or clear the data of your browser, so save the CSV file if you want to keep it.",
      },
      {
        question: "What should I do if I am short?",
        answer: "Look at the wants first, then at the largest needs. If debt is the reason, a nonprofit credit counselor can go through it with you, often at no cost.",
      },
    ],
    about: [
      "A month is counted as a twelfth of a year. A weekly amount is multiplied by 52 and divided by 12, so $100 a week is $433 a month and not $400.",
      "Print it or save it as a CSV file to go on in a spreadsheet. The file has one row for each line of your plan.",
    ],
  },
};
