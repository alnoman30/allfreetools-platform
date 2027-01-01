import type { PageSections } from "../types";

export const marketingSections: Record<string, PageSections> = {
  "marketing/cpm-calculator": {
    intro:
      "One newsletter wants $450 for 18,000 readers, and a podcast $750 for 30,000 listeners. Which one costs less? This free CPM calculator brings both to the price for 1,000 impressions, so you can compare them. It also works out the cost of a campaign, or how often your budget lets you show an ad. With your clicks and customers, you see what each of them cost, too.",
    how: ["How to calculate CPM in three steps", "Divide the cost by the impressions, and multiply by 1,000. An ad that cost $200 and was shown 25,000 times has a CPM of $8."],
    features: ["Features of our free CPM calculator", "From one quick number to a fair look at five offers."],
    why: {
      title: "Benefits of knowing your CPM",
      points: [
        ["Offers can be compared", "a large and a small campaign get the same measure."],
        ["Budgets can be planned", "you know what 100,000 impressions will cost."],
        ["Changes show early", "a rising CPM tells you that an ad or its season is wearing out."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Works in all directions", "CPM, cost or impressions, whichever you are missing."],
        ["Sees more than views", "click rate, price per click and price per customer."],
        ["Compares five offers", "the cheapest views and the cheapest clicks are marked."],
        ["A link to share", "it holds your numbers, and they are never sent to us."],
      ],
    },
    uses: {
      title: "CPM for everyday marketing",
      lead: "What to type, and what to look at.",
      items: [
        ["news", "Ads on social media", "Take the amount spent and the impressions from your ad account. Add the clicks, and look at the price per click first."],
        ["mail", "A place in a newsletter", "Use the number of people who open it, and not of those who get it. Ask for it if the offer only names subscribers."],
        ["listen", "Podcasts and videos", "These are often sold by CPM. Choose “Cost”, and type their CPM and the downloads or views of an episode."],
        ["web", "Your own website", "Type what you earned as the cost, and your page views as impressions. The answer is your RPM."],
      ],
    },
    close: {
      title: "Work out your CPM now",
      text: "Two numbers at the top of this page are enough. If your campaign comes with a sale, the [Discount Calculator](business-finance/discount-calculator) shows the price that is left. Both are free, without an account.",
      button: "Calculate a CPM",
    },
  },
};
