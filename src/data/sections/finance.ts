import type { PageSections } from "../types";

export const financeSections: Record<string, PageSections> = {
  "business-finance/tip-calculator": {
    intro:
      "The bill is on the table, and everyone looks at the ceiling. This free tip calculator works out the tip and the total, splits the bill to the cent, and shows six tips side by side, so you can choose one in a second. Leave the tax out of the tip if you like, or round the total to whole dollars. It works on your phone without an app.",
    how: ["How to calculate a tip in three steps", "To work out a tip, multiply the bill by the percentage. 20% of $62.50 is $12.50, which makes $75 in all."],
    features: ["Features of our free tip calculator", "Made for the moment when the waiter is standing next to you."],
    why: {
      title: "Benefits of working out the tip",
      points: [
        ["Nobody pays too little", "servers in the United States depend on tips, and a wrong sum hurts someone."],
        ["No talk about cents", "everyone sees the same share on the same screen."],
        ["You stay in control", "the suggested tips on a card reader are sometimes worked out from the total with tax."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Six tips at a glance", "compare 15% with 20% without typing again."],
        ["Shares that add up", "if a cent is left over, it tells you who pays it."],
        ["Tip before tax", "type the tax, and the tip leaves it out."],
        ["Round numbers", "round the total or each share, and see what the tip becomes."],
      ],
    },
    uses: {
      title: "Tips for everyday situations",
      lead: "What is common in the United States. In the end it is your decision.",
      items: [
        ["food", "Dinner with service", "15% to 20% before tax is common, and 20% for good service. Look for a service charge first, above all with a large group."],
        ["people", "Splitting with friends", "Set the number of people and round each share up to a dollar. The extra goes to the server."],
        ["car", "Taxis and deliveries", "Many people give 15% to 20% there too, and a few dollars at least for a small order in bad weather."],
        ["travel", "Abroad", "Ask or look it up before you go. In Japan a tip is not usual, and in much of Europe service is in the price."],
      ],
    },
    close: {
      title: "Work out the tip now",
      text: "Type the bill at the top of this page, tap a percentage, and read what everyone pays. It is free, there is no account, and you can put it on your home screen for next time.",
      button: "Calculate the tip",
    },
  },
  "business-finance/discount-calculator": {
    intro:
      "30% off, plus 10% at the register, minus a coupon: what does it cost in the end? This free discount calculator takes one step after the other and shows what you pay and what you save. It also works backwards, to find the percent off or the price before the sale. Add sales tax and the number of items if you need them.",
    how: ["How to calculate a discount in three steps", "To take 25% off, multiply the price by 0.75. $80 becomes $60. With a second discount, multiply again with the price that is left."],
    features: ["Features of our free discount calculator", "The real price, before you stand at the register."],
    why: {
      title: "Benefits of checking a discount",
      points: [
        ["Two discounts are not one", "20% and another 10% make 28% and not 30%."],
        ["Compare offers", "three for two is 33% off, and “half price on the second” is only 25%."],
        ["Spot a false sale", "if both prices are on the tag, you can check the percentage yourself."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Three questions in one", "sale price, percent off, or the price before."],
        ["Every step shown", "first the discounts, then the coupon, then the tax, like a receipt."],
        ["More than one item", "type how many, and the total follows."],
        ["A table for your price", "every discount from 5% to 90% at a glance."],
      ],
    },
    uses: {
      title: "Discounts in everyday life",
      lead: "Four places where the sum is less simple than it looks.",
      items: [
        ["shopping", "Sales with a coupon", "Put the percentages first and the coupon in dollars last, as most stores do. The list shows what each of them is worth."],
        ["web", "Online shops", "Choose Percent off and type both prices. You see at once if the red label is right."],
        ["shop", "Setting a sale price", "For your own shop, try 20%, 25% and 30% in the table, and see which price looks good on a tag."],
        ["receipt", "Checking a receipt", "Type the price, the discount and the tax of your state. A cent or two of difference comes from rounding."],
      ],
    },
    close: {
      title: "See what you really pay",
      text: "Type the price and the discount at the top of this page. Add a coupon or the tax, and read the final price before you buy. Free, and made for the phone in your hand.",
      button: "Calculate a discount",
    },
  },
  "business-finance/loan-calculator": {
    intro:
      "Before you sign, know what it costs. This free loan calculator shows the monthly payment for a car, a home or a personal loan, the interest in all, and the month you are done. Compare a shorter term with a longer one, or see what a little extra each month does. You can also turn it around and find out how much you can borrow for the payment that fits your budget.",
    how: ["How to calculate a loan payment in three steps", "The payment depends on three numbers: the amount, the yearly rate and the term. $30,000 at 7% over 5 years comes to about $594 a month."],
    features: ["Features of our free loan calculator", "The payment is one number. What it costs you is another."],
    why: {
      title: "Benefits of doing the sums first",
      points: [
        ["You see the whole price", "a low payment over many years can cost more than twice the interest."],
        ["You can compare offers", "put the numbers of two banks in, one after the other."],
        ["Your budget decides", "start from what you can pay, and not from what is on offer."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Exact to the cent", "every payment is worked out on its own, as a bank does."],
        ["Extra payments", "see how much sooner you are done, and what you save."],
        ["Works both ways", "from the loan to the payment, or from the payment to the loan."],
        ["Private", "your numbers stay in your browser, and there is no form that asks for your phone number."],
      ],
    },
    uses: {
      title: "Loans people work out here",
      lead: "What to type, and what to keep an eye on.",
      items: [
        ["car", "Buying a car", "Take the price minus your down payment and trade-in. Compare 48 with 72 months, and look at the interest, not only at the payment."],
        ["home", "A home loan", "It shows principal and interest. Property tax and insurance come on top. For each single payment, open the [Amortization Calculator](business-finance/amortization-calculator)."],
        ["card", "Paying off debt with one loan", "Add up what you owe now and type the new rate. It only helps if you pay less in all, and not just less per month."],
        ["study", "Student loans", "Type what you owe and the term of your plan. Then add $50 a month, and see what it does to the last date."],
      ],
    },
    close: {
      title: "Work out your payment now",
      text: "Type the amount, the rate and the years at the top of this page. The payment, the interest and the last month appear as you type. It is free, it is no offer, and nobody will call you.",
      button: "Calculate a loan",
    },
  },
  "business-finance/amortization-calculator": {
    intro:
      "Where does your mortgage payment go, and when does the loan really start to shrink? This free amortization calculator lists every payment with its interest and principal, year by year and month by month. Add extra payments, once or every month, and see how many years they take off. Then print the schedule or open it in a spreadsheet.",
    how: ["How to make an amortization schedule in three steps", "For each month, work out the interest on what you still owe. The rest of the payment lowers the balance, and the next month starts from there."],
    features: ["Features of our free amortization calculator", "Every payment of your loan, from the first to the last."],
    why: {
      title: "Benefits of seeing the schedule",
      points: [
        ["No surprise at the start", "in the first years, most of a payment is interest, and that is normal."],
        ["You know where you stand", "look up what you owe in any month, for example when you want to sell."],
        ["Extra money works harder", "you see what a single payment saves, and when it saves most."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Columns that add up", "interest is rounded each month, and the last payment settles the rest."],
        ["Two kinds of extra", "an amount every month, a single one, or both."],
        ["A chart and a table", "the picture shows the trend, and the table has every cent."],
        ["Yours to keep", "print it, or save a CSV file for Excel, Google Sheets or Numbers."],
      ],
    },
    uses: {
      title: "What people use the schedule for",
      lead: "Four questions it answers, and how to ask them.",
      items: [
        ["home", "Is an extra $200 worth it?", "Type it as a monthly extra. On $350,000 at 6.5% over 30 years it saves about $108,000 and more than six years."],
        ["building", "What do I owe if I sell?", "Open the year in the table and find the month. That balance, plus a few days of interest, is what the bank wants back."],
        ["sum", "Should I refinance?", "Make one schedule for the old loan, with what you owe now, and one for the new loan. Compare the interest, and add the fees of the new one."],
        ["receipt", "Interest for my taxes", "The table shows the interest of each year. The form from your lender has the number that counts."],
      ],
    },
    close: {
      title: "See every payment of your loan",
      text: "Type the loan at the top of this page and open the first year. Then add a little extra and watch the last date move closer. It is free, and your numbers are not sent to us.",
      button: "Make a schedule",
    },
  },
  "business-finance/401k-calculator": {
    intro:
      "What could your 401(k) be worth on the day you retire? This free calculator adds your own money, the match from your employer and the growth in between, and stops at the IRS limits for 2027. Drag one slider to see what one percent more would do. It also shows the balance in today’s money and tells you if you leave part of the match behind.",
    how: ["How to estimate your 401(k) in three steps", "Add what you and your employer put in each month, and let it grow at a yearly rate. Time does most of the work, so the years matter more than the exact return."],
    features: ["Features of our free 401(k) calculator", "A look ahead, with the match and the limits already built in."],
    why: {
      title: "Benefits of looking ahead",
      points: [
        ["The match is part of your pay", "if you put in too little, you give some of it away."],
        ["Early dollars count most", "money from your twenties has forty years to grow."],
        ["Small steps are enough", "one percent more is hard to notice in a paycheck, and easy to see here."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Knows the 2027 limits", "$25,500, and more from the year you turn 50, as set by the IRS."],
        ["Shows what you miss", "if you do not get the full match, it tells you how much is left."],
        ["Today’s money", "a second number shows what the balance would buy at today’s prices."],
        ["No sales call", "there is no account, and your pay is not sent to anyone."],
      ],
    },
    uses: {
      title: "Questions to try",
      lead: "Change one number at a time, and you learn the most.",
      items: [
        ["work", "A new job", "Type the match from the offer, such as 50% up to 6%. A good match can be worth more than a slightly higher salary."],
        ["savings", "After a raise", "Put half of the raise into the account. Move the slider, and compare the balance before and after."],
        ["calendar", "Turning 50", "From that year on you may put in more. Type your age, and the higher limit is used by itself."],
        ["chart", "What if markets are weak?", "Try a return of 4% and one of 8%. The truth is somewhere, and the gap shows how careful you should be."],
      ],
    },
    close: {
      title: "Look at your own numbers",
      text: "Type your age, your pay and your balance at the top of this page, and drag the slider. It is an estimate and no advice, it is free, and it may change what you do this month.",
      button: "Estimate my 401(k)",
    },
  },
  "business-finance/future-value-calculator": {
    intro:
      "$200 a month does not sound like much, until you see it after twenty years. This free future value calculator shows what savings grow to with compound interest, from a single amount, a monthly one or both. Turn it around to learn how much to put away for a goal. A chart separates what you paid in from what the interest added.",
    how: ["How to calculate future value in three steps", "Multiply the amount by one plus the rate, once for each year. $1,000 at 5% is $1,050 after one year and $1,102.50 after two."],
    features: ["Features of our free future value calculator", "See what time does to your savings."],
    why: {
      title: "Benefits of thinking in years",
      points: [
        ["Interest earns interest", "after a while it adds more than you do."],
        ["Goals get a price", "a trip or a down payment becomes an amount per month."],
        ["Better questions at the bank", "you see that 4% and 4.5% are far apart after twenty years."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Forward and backward", "from savings to balance, or from a goal to what you need to save."],
        ["Daily, monthly or yearly interest", "choose how your bank does it, or type the APY with Yearly."],
        ["Inflation on request", "see what the balance would buy at today’s prices."],
        ["A clear chart", "your own money and the interest have different colors."],
      ],
    },
    uses: {
      title: "What people save for",
      lead: "And how to set up each of them.",
      items: [
        ["savings", "An emergency fund", "Choose What to save, type three months of costs as the goal, and give yourself two years."],
        ["home", "A down payment", "Use the rate of a savings account and not of stocks, since you need the money on a fixed day."],
        ["baby", "Money for a child", "18 years are long enough for interest to matter. Compare $50 a month from birth with $100 from the age of nine."],
        ["sun", "Later in life", "Switch on inflation, so that the goal is in today’s money. For a plan at work, use the [401(k) Calculator](business-finance/401k-calculator)."],
      ],
    },
    close: {
      title: "See what your savings become",
      text: "Type an amount, a rate and a number of years at the top of this page. Then double the years, and look again. It is free and only an estimate, but a helpful one.",
      button: "Calculate future value",
    },
  },
  "business-finance/budget-calculator": {
    intro:
      "Where does the money go, and how much of it is left? This free budget calculator puts your income and your costs on one page. Bills can be weekly, monthly or yearly, and a paycheck every two weeks is turned into a month for you. See what is left over, compare your plan with the 50/30/20 rule, and keep it in your own browser for the next month.",
    how: ["How to make a monthly budget in three steps", "Write down what comes in after taxes, take off what goes out, and look at what is left. Yearly bills count with a twelfth of their amount."],
    features: ["Features of our free budget calculator", "Your month on one page, with your own names and numbers."],
    why: {
      title: "Benefits of a budget",
      points: [
        ["Less worry", "you know if the month works out before it begins."],
        ["No bad surprises", "a yearly bill hurts less when you put a twelfth aside each month."],
        ["Money for what you like", "a plan also says how much you may spend without thinking about it."],
        ["Fewer arguments", "two people who look at the same numbers find an answer faster."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Every rhythm", "mix weekly, monthly and yearly amounts as they come."],
        ["Your own lines", "rename, remove and add what you need."],
        ["A rule to compare with", "50/30/20, 60/20/20 or 70/20/10."],
        ["Stays with you", "the plan is saved in your browser only, and you can take it along as a file."],
      ],
    },
    uses: {
      title: "Who makes a budget here",
      lead: "Four starting points, and what to look at first.",
      items: [
        ["door", "Your first own place", "Type the rent, power and internet before anything else. If needs take more than 60%, look for a cheaper flat or a roommate."],
        ["people", "Couples and families", "Put both incomes in and decide together what belongs to wants. Do it again when something changes."],
        ["pen", "Income that goes up and down", "Use your weakest month as the income. What comes in above that goes to savings first."],
        ["savings", "Saving for something", "Find out what it costs, and see with the [Future Value Calculator](business-finance/future-value-calculator) what to put away. Then give it a line of its own."],
      ],
    },
    close: {
      title: "Make your budget now",
      text: "Start with your income at the top of this page and go through the lines. Ten minutes are enough for a first plan. It is free, it asks for no bank login, and nobody else sees it.",
      button: "Start my budget",
    },
  },
};
