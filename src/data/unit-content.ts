import type { ToolContent } from "./types";

/** What the converter pages say under the tool. */
export const unitContent: Record<string, ToolContent> = {
  "unit-converters/kg-to-lbs": {
    title: "KG to LBS: Kilograms to Pounds Converter",
    lead: "Turn kilograms into pounds, or pounds into kilograms. Type in either box.",
    steps: [
      { title: "Type a weight", body: "Put it in either box, and the other one fills in as you type. The small line below shows grams, or pounds and ounces." },
      { title: "Or pick one", body: "Tap an everyday weight, or a row in the table. The table also has every kilogram of body weight from 40 to 120." },
      { title: "Copy the result", body: "Auto rounds in a way that suits most weights. If you need a fixed number of decimals, choose it first." },
    ],
    faqs: [
      { question: "How many pounds is 1 kg?", answer: "1 kg is 2.2046 lb, or 2 pounds and 3.3 ounces. To go from kilograms to pounds, divide by 0.45359237. To go from pounds to kilograms, multiply by it." },
      { question: "How do I do it in my head?", answer: "Double the kilograms, then add a tenth of that. For 70 kg: 140, plus 14, makes 154 lb. The exact answer is 154.32 lb. From pounds, halve and take off a tenth: 150 lb becomes 75, minus 7.5, so 67.5 kg. The exact answer is 68.04 kg." },
      { question: "Can I type pounds and ounces?", answer: "Yes. Type 7 lb 8 oz in the pounds box. If your phone shows only numbers there, divide the ounces by 16 and type them as decimals: 8 ounces is half a pound, so 7.5." },
      { question: "My airline says 50 lb (23 kg). Which one is right?", answer: "They are not quite the same: 23 kg is 50.7 lb. Airlines round it. If you stay under 50 lb, you are under both." },
      { question: "Is lb the same as lbs?", answer: "Yes. Both mean pounds. The letters come from libra, a Roman unit of weight. The official short form is lb, also for more than one, but lbs is very common." },
      { question: "How exact is the result?", answer: "A pound is exactly 0.45359237 kg, and the tool calculates with that number. Only what you see is rounded, and you choose how far under Decimals." },
    ],
    about: [
      "The pound here is the one on scales, food and parcels in the United States. Older pounds differed a little from country to country. Since July 1, 1959, six countries, including the United States, the United Kingdom and Canada, use the same pound, defined by the kilogram.",
      "A pound has 16 ounces. A stone is 14 pounds, and people in the United Kingdom and Ireland still use it for body weight. The ton on this page is the US ton of 2,000 pounds, not the metric ton of 1,000 kilograms.",
    ],
  },
};
