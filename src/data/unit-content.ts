import type { ToolContent } from "./types";
import { explainers } from "./unit-explainers";

/** What the converter pages say under the tool. */
export const unitContent: Record<string, ToolContent> = {
  "unit-converters/kg-to-lbs": {
    explain: explainers["kg-to-lbs"],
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
    explain: explainers["lbs-to-kg"],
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
  "unit-converters/mm-to-inches": {
    explain: explainers["mm-to-inches"],
    title: "MM to Inches: Converter with Fractions and Ruler",
    lead: "Turn millimeters into inches, as a decimal and as the closest mark on a tape measure.",
    steps: [
      { title: "Type the millimeters", body: "The inches fill in as you type. You can also drag along the ruler, tap an everyday length, or start from the inches." },
      { title: "Choose the fraction", body: "Pick how fine your tape measure or drill bits are, from 1/8 to 1/64 inch. The tool shows the closest mark and how far off it is." },
      { title: "Copy the inches", body: "Choose the number of decimals first if you need a fixed one. For many lengths, paste them under Convert a list." },
    ],
    faqs: [
      { question: "How many inches is 1 mm?", answer: "1 mm is 0.03937 inches, a little more than 1/32 of an inch. To go from millimeters to inches, divide by 25.4. That number is exact." },
      { question: "How do I do it in my head?", answer: "Take the millimeters times 4, then move the point two places to the left. For 30 mm: 120, so about 1.2 inches. The exact answer is 1.18 inches." },
      { question: "How do I turn millimeters into a fraction of an inch?", answer: "Divide by 25.4, multiply by 64, round, and shorten the fraction. 10 mm makes 25.2, so 25/64 inch. The tool does this for you and tells you how much is lost by rounding." },
      { question: "Which inch wrench fits a 13 mm bolt?", answer: "None fits exactly. 1/2 inch is 12.7 mm, so it is 0.3 mm too small. The closest pairs are 8 mm with 5/16 inch, 19 mm with 3/4 inch and 27 mm with 1 1/16 inch, all less than 0.1 mm apart. The Wrenches tab shows every size from 4 to 32 mm." },
      { question: "Can I type a fraction or feet and inches?", answer: "Yes, in the inches box. 3/8, 1 3/8 and 5 ft 10 all work. If your phone shows only numbers there, type decimals: 3/8 is 0.375." },
      { question: "Can I convert the size of a box or a sheet?", answer: "Yes. Under Convert a list, type 210 x 297 on one line. You get both sides in inches: 8.2677 x 11.693. You can paste up to 2,000 lines at once." },
      { question: "Is the ruler on the screen life-size?", answer: "No. Screens differ in size, so the ruler only shows how the two units line up. Use a real one to measure something." },
    ],
    about: [
      "An inch is exactly 25.4 millimeters. Six countries, including the United States and the United Kingdom, agreed on that size in 1959. The tool calculates with it, and only what you see is rounded.",
      "Tape measures in the United States usually have marks for every 1/16 of an inch, which is about 1.6 mm. Drill bits come in steps of 1/64, about 0.4 mm. A thousandth of an inch, also called a thou or a mil, is 0.0254 mm.",
    ],
  },
  "unit-converters/cm-to-inches": {
    explain: explainers["cm-to-inches"],
    title: "CM to Inches: Converter for Height, Boxes and Fractions",
    lead: "Turn centimeters into inches, fractions, or feet and inches. One length or a whole list.",
    steps: [
      { title: "Type the centimeters", body: "The inches fill in as you type. You can also drag along the ruler, tap an everyday length, or start from the inches." },
      { title: "Read it your way", body: "Below the inches you see the closest fraction, and feet and inches for anything longer than a foot. Choose how fine the fraction is under On a tape measure." },
      { title: "Copy the result", body: "Choose the number of decimals first if you need a fixed one. For the sides of a box, type 30 x 20 x 10 under Convert a list." },
    ],
    faqs: [
      { question: "How many inches is 1 cm?", answer: "1 cm is 0.3937 inches, a little more than 3/8 of an inch. To go from centimeters to inches, divide by 2.54. To go back, multiply by it. The number is exact." },
      { question: "How do I do it in my head?", answer: "Take the centimeters times 4, then move the point one place to the left. For 50 cm: 200, so about 20 inches. The exact answer is 19.69 inches." },
      { question: "How tall is 170 cm in feet?", answer: "5 feet 6.9 inches, so close to 5 foot 7. The Height tab has every centimeter from 140 to 210." },
      { question: "Can I convert length, width and height together?", answer: "Yes. Type 30 x 20 x 10 on one line under Convert a list. You get 11.811 x 7.874 x 3.937 inches. Choose 1 under Decimals for a shipping form." },
      { question: "What is a size such as 27 inches on a screen?", answer: "The diagonal, from one corner to the opposite one. 27 inches is 68.58 cm. The width and the height depend on the shape of the screen." },
      { question: "Can I type a fraction or feet and inches?", answer: "Yes, in the inches box. 3/8, 1 3/8 and 5 ft 10 all work. If your phone shows only numbers there, type decimals: 3/8 is 0.375." },
      { question: "Is the ruler on the screen life-size?", answer: "No. Screens differ in size, so the ruler only shows how the two units line up. Use a real one to measure something." },
    ],
    about: [
      "An inch is exactly 2.54 centimeters. Six countries, including the United States and the United Kingdom, agreed on that size in 1959. The tool calculates with it, and only what you see is rounded.",
      "A foot has 12 inches, which is 30.48 cm, and a yard has 3 feet. Tape measures in the United States usually have marks for every 1/16 of an inch, so the tool starts with those.",
    ],
  },
  "unit-converters/celsius-to-fahrenheit": {
    explain: explainers["celsius-to-fahrenheit"],
    title: "Celsius to Fahrenheit: Converter for Weather, Oven and Fever",
    lead: "Turn degrees Celsius into Fahrenheit, with the right setting for an American oven.",
    steps: [
      { title: "Type the temperature", body: "Fahrenheit fills in as you type. You can also drag along the thermometer or tap an everyday temperature. On a phone, the ± button makes it negative." },
      { title: "Cooking? Look at the dial", body: "For a recipe in Celsius, the tool shows what to set an American oven to, with and without a fan, and the gas mark." },
      { title: "Copy the result", body: "Choose the number of decimals first if you need a fixed one. For many temperatures, paste them under Convert a list." },
    ],
    faqs: [
      { question: "How do I turn Celsius into Fahrenheit?", answer: "Multiply by 1.8 and add 32. For 20 °C: 36, plus 32, makes 68 °F." },
      { question: "How do I do it in my head?", answer: "Double it, take off a tenth of that, then add 32. For 25 °C: 50, minus 5, makes 45, plus 32, makes 77 °F. This way is exact, not only close." },
      { question: "What is 180 °C in an American oven?", answer: "It is 356 °F, so set the dial to 350 °F. American ovens go in steps of 25 degrees. With the convection fan on, use 325 °F. The Oven tab has every step from 100 to 280 °C." },
      { question: "What is a fever in Fahrenheit?", answer: "The CDC counts a measured temperature of 100.4 °F or more as a fever, which is 38 °C. The number can differ with the place where you measure, so ask a doctor or a nurse if you are not sure. The Body tab has every tenth of a degree from 35 to 42 °C." },
      { question: "When are Celsius and Fahrenheit the same?", answer: "At 40 degrees below zero. -40 °C and -40 °F are the same temperature." },
      { question: "It gets 10 °C warmer. How much is that in Fahrenheit?", answer: "18 °F. For a change you only multiply by 1.8, without adding 32. The tool shows this for any number next to A rise of." },
    ],
    about: [
      "On the Celsius scale, water freezes at 0 and boils at 100 degrees at sea level. On the Fahrenheit scale these are 32 and 212, so 100 degrees Celsius are as wide as 180 degrees Fahrenheit. That is where the 1.8 comes from.",
      "The United States and a few other countries use Fahrenheit for weather and cooking. Nearly all others use Celsius. Science also uses kelvin, which starts at the coldest temperature there is: -273.15 °C.",
    ],
  },
  "unit-converters/fahrenheit-to-celsius": {
    explain: explainers["fahrenheit-to-celsius"],
    title: "Fahrenheit to Celsius: Converter for Weather, Oven and Fever",
    lead: "Turn degrees Fahrenheit into Celsius, with the right setting for an oven abroad.",
    steps: [
      { title: "Type the temperature", body: "Celsius fills in as you type. You can also drag along the thermometer or tap an everyday temperature. On a phone, the ± button makes it negative." },
      { title: "Cooking? Look at the dial", body: "For an American recipe, the tool shows what to set an oven in Celsius to, with and without a fan, and the gas mark." },
      { title: "Copy the result", body: "Choose the number of decimals first if you need a fixed one. For many temperatures, paste them under Convert a list." },
    ],
    faqs: [
      { question: "How do I turn Fahrenheit into Celsius?", answer: "Take off 32, then divide by 1.8. For 68 °F: 36, divided by 1.8, makes 20 °C." },
      { question: "How do I do it in my head?", answer: "Take off 32, halve what is left, then add a tenth of that. For 86 °F: 54, half is 27, plus 2.7, makes 29.7 °C. The exact answer is 30 °C." },
      { question: "What is 350 °F in a European oven?", answer: "It is 176.7 °C, so set the dial to 180 °C. With the fan on, use 160 °C. On a gas oven in the United Kingdom, it is gas mark 4. The Oven tab has every step from 200 to 550 °F." },
      { question: "Is 100 °F a fever?", answer: "100 °F is 37.8 °C. The CDC counts a measured temperature of 100.4 °F, or 38 °C, and more as a fever. The number can differ with the place where you measure, so ask a doctor or a nurse if you are not sure." },
      { question: "How hot is chicken when it is done, in Celsius?", answer: "The USDA says 165 °F for all poultry, which is 73.9 °C. Measure it in the thickest part with a food thermometer. Ground beef and pork need 160 °F, or 71.1 °C." },
      { question: "When are Fahrenheit and Celsius the same?", answer: "At 40 degrees below zero. -40 °F and -40 °C are the same temperature." },
      { question: "It gets 10 °F warmer. How much is that in Celsius?", answer: "5.6 °C. For a change you only divide by 1.8, without taking off 32. The tool shows this for any number next to A rise of." },
    ],
    about: [
      "On the Fahrenheit scale, water freezes at 32 and boils at 212 degrees at sea level. On the Celsius scale these are 0 and 100, so 180 degrees Fahrenheit are as wide as 100 degrees Celsius. That is where the 1.8 comes from.",
      "The United States and a few other countries use Fahrenheit for weather and cooking. Nearly all others use Celsius. Science also uses kelvin, which starts at the coldest temperature there is: -459.67 °F.",
    ],
  },
};
