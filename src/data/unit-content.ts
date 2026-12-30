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
  "unit-converters/lbs-to-kg": {
    title: "LBS to KG: Pounds to Kilograms Converter",
    lead: "Turn pounds, pounds and ounces, or stone into kilograms. One weight or a whole list.",
    steps: [
      { title: "Choose how you know the weight", body: "Pounds, pounds and ounces, or stone and pounds. If you change it later, the weight stays and only the way it is written changes." },
      { title: "Type it", body: "The kilograms fill in as you type. You can also start from kilograms, or tap an everyday weight or a row in the table." },
      { title: "Copy the kilograms", body: "Choose the number of decimals first if you need a fixed one. For many weights, paste them under Convert a list and copy all answers at once." },
    ],
    faqs: [
      { question: "How many kilograms is 1 pound?", answer: "1 lb is 0.4536 kg, or 453.6 grams. To go from pounds to kilograms, multiply by 0.45359237. That number is exact." },
      { question: "How do I do it in my head?", answer: "Halve the pounds, then take off a tenth of what you have. For 150 lb: 75, minus 7.5, makes 67.5 kg. The exact answer is 68.04 kg." },
      { question: "What is a baby of 7 lb 8 oz in kilograms?", answer: "3.4 kg, or 3,402 grams. Choose Pounds and ounces to type it as it is. The Baby tab of the table has every ounce from 5 lb to 11 lb 15 oz." },
      { question: "How do I turn stone into kilograms?", answer: "Choose Stone and pounds. A stone is 14 pounds, so 11 st 4 lb is 158 lb, and that is 71.67 kg." },
      { question: "My gym has kilo plates. What do I load for 225 lb?", answer: "225 lb is 102.06 kg. The closest you can load with the usual plates is 102.5 kg: a 20 kg bar with 25, 15 and 1.25 kg on each side. The tool shows this for any weight from 45 to 1,100 lb." },
      { question: "Is a 50 lb bag under a limit of 23 kg?", answer: "Yes. 50 lb is 22.68 kg, so you have about 300 grams to spare. Scales at home can be off by more than that, so leave some room." },
      { question: "How do I turn a price per pound into a price per kilogram?", answer: "Prices go the other way: multiply by 2.2046. Something that costs $5 per pound costs $11.02 per kilogram." },
      { question: "Can I convert a column from a spreadsheet?", answer: "Yes. Copy the column, paste it under Convert a list, and copy the kilograms back. Empty rows stay empty, so every answer lands in the right row. It takes up to 2,000 lines." },
    ],
    about: [
      "The tool multiplies by 0.45359237, the exact size of the pound since 1959. Many tables use 0.45 or 0.454, which is fine for a suitcase but adds up in a long list. Here only what you see is rounded.",
      "The plates are the ones most gyms with kilo weights have: 25, 20, 15, 10, 5, 2.5 and 1.25 kg, on a 20 kg bar. A bar in pounds weighs 45 lb, which is 20.4 kg, so the two are close but not the same.",
    ],
  },
};
