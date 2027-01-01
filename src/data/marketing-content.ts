import type { ToolContent } from "./types";

/** What the pages of Marketing say under the tool. */
export const marketingContent: Record<string, ToolContent> = {
  "marketing/cpm-calculator": {
    title: "CPM Calculator: Cost per 1,000 Impressions",
    lead: "Type in two of CPM, cost and impressions, and get the third. Add your clicks to see what each of them cost.",
    explain: {
      title: "The CPM formula",
      lead: "CPM is the price for showing an ad 1,000 times. The M is the Roman numeral for a thousand, from the Latin word mille.",
      formulas: [
        { from: "Cost", by: "÷ impressions × 1,000", to: "CPM" },
        { from: "Impressions", by: "÷ 1,000 × CPM", to: "Cost" },
      ],
      second: "To plan a budget",
      examples: [
        { from: "$500", sum: "500 ÷ 100,000 × 1,000", to: "$5.00 CPM" },
        { from: "$75", sum: "75 ÷ 10,000 × 1,000", to: "$7.50 CPM" },
        { from: "250,000 views", sum: "250,000 ÷ 1,000 × 4", to: "$1,000" },
        { from: "$300 at $6 CPM", sum: "300 ÷ 6 × 1,000", to: "50,000 views" },
      ],
      method: {
        title: "$450 for 180,000 impressions in your head",
        lead: "Count in thousands, and the rest is one division.",
        steps: [
          { title: "Drop three zeros", body: "Impressions are sold by the thousand, so leave the last three zeros out.", sum: "180,000 → 180" },
          { title: "Divide the cost", body: "Share the money among these thousands.", sum: "450 ÷ 180 = 2.50" },
          { title: "Compare it", body: "That is your CPM. Now it can stand next to any other offer, large or small.", sum: "$2.50 CPM" },
        ],
      },
    },
    steps: [
      { title: "Choose what to work out", body: "CPM, the cost of a campaign, or how many impressions your budget buys." },
      { title: "Fill in the other two", body: "You can type 250k or 1.5m for large numbers." },
      { title: "Compare your offers", body: "Put up to five next to each other. The lowest CPM and the lowest price per click are marked." },
    ],
    faqs: [
      { question: "What is a good CPM?", answer: "There is no number that is good for everyone. It depends on the country, the season, the place of the ad and who sees it. Compare it with your own campaigns before, and look at what a click or a customer costs in the end." },
      { question: "What is the difference between CPM and CPC?", answer: "With CPM you pay for showing the ad, and with CPC for each click. CPM fits when people should get to know you, and CPC when they should come to your page. With your clicks filled in, you see both here." },
      { question: "What is an impression?", answer: "One time that your ad is shown. If the same person sees it four times, these are four impressions, and one person reached." },
      { question: "What is viewable CPM?", answer: "Some ads load at the bottom of a page where nobody scrolls. Viewable CPM only counts those that could be seen. Divide the CPM by that share: $5 at 50 percent is $10 for 1,000 that were really on screen." },
      { question: "What is the difference to RPM?", answer: "The sum is the same, seen from the other side. Advertisers pay a CPM. Owners of a page or a channel earn an RPM, which is what they get for 1,000 views of a page. To work it out, type your earnings as the cost." },
      { question: "Why is an offer with a higher CPM sometimes better?", answer: "Because of who sees the ad. 1,000 readers of a newsletter about your subject can bring more clicks than 5,000 strangers. Fill in the clicks under “Compare offers”, and the price per click shows it." },
      { question: "How do I work out a campaign budget?", answer: "Choose “Cost”, and type the CPM of the offer and the impressions you want. 200,000 impressions at $6 are $1,200." },
    ],
    about: [
      "Impressions are rounded down to whole ones, because nobody can buy a part of one. Prices under ten cents get more digits, so a click for half a cent does not turn into $0.01.",
      "The examples are made up to show how it works. They are no prices of any ad network.",
    ],
  },
};
