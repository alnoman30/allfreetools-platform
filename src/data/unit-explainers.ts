import type { Explainer } from "./types";

/** How each conversion works, with real numbers. The converter pages show this below the tool. */

const millimeter = {
  name: "Millimeter",
  sign: "mm",
  body: "A metric unit for small things. Milli means a thousandth, so a thousand of them make a meter.",
  facts: [["10 mm", "1 cm"], ["1,000 mm", "1 m"], ["1 mm", "0.03937 in"]],
  picture: "A dime is 1.35 mm thick.",
} as const;
const centimeter = {
  name: "Centimeter",
  sign: "cm",
  body: "A metric unit for clothes, furniture and body height. Centi means a hundredth, so a hundred of them make a meter.",
  facts: [["1 cm", "10 mm"], ["100 cm", "1 m"], ["1 cm", "0.3937 in"]],
  picture: "The nail of a little finger is about 1 cm wide.",
} as const;
const inch = {
  name: "Inch",
  sign: "in",
  body: "The unit on rulers and tape measures in the United States. It is also written with two small strokes: 5″ is five inches.",
  facts: [["12 in", "1 ft"], ["36 in", "1 yd"], ["1 in", "25.4 mm, exactly"]],
  picture: "A quarter is a little less than an inch wide: 0.955 in.",
} as const;
const kilogram = {
  name: "Kilogram",
  sign: "kg",
  body: "The metric unit for weight, used by nearly every country. Kilo means a thousand, so it is a thousand grams.",
  facts: [["1 kg", "1,000 g"], ["1,000 kg", "1 metric ton"], ["1 kg", "2.2046 lb"]],
  picture: "A liter of water weighs about 1 kg.",
} as const;
const pound = {
  name: "Pound",
  sign: "lb",
  body: "The unit on scales in the United States. The letters lb come from libra, the pound of the Romans.",
  facts: [["1 lb", "16 oz"], ["14 lb", "1 stone"], ["1 lb", "0.45359237 kg, exactly"]],
  picture: "Four sticks of butter weigh 1 lb.",
} as const;
const celsius = {
  name: "Celsius",
  sign: "°C",
  body: "The scale that nearly every country uses. It puts 100 degrees between water that freezes and water that boils.",
  facts: [["Water freezes", "0 °C"], ["Body temperature", "37 °C"], ["Water boils at sea level", "100 °C"]],
  picture: "20 °C is a comfortable room.",
} as const;
const fahrenheit = {
  name: "Fahrenheit",
  sign: "°F",
  body: "The scale for weather, ovens and thermometers in the United States. Its degrees are smaller: 9 of them make 5 on the Celsius scale.",
  facts: [["Water freezes", "32 °F"], ["Body temperature", "98.6 °F"], ["Water boils at sea level", "212 °F"]],
  picture: "70 °F is a comfortable room.",
} as const;

const boiling = [
  { start: "0 °C", end: "100 °C", parts: 10, label: "100 degrees Celsius" },
  { start: "32 °F", end: "212 °F", parts: 18, label: "180 degrees Fahrenheit" },
] as const;

export const explainers = {
  "mm-to-inches": {
    title: "How to convert millimeters to inches",
    lead: "Divide by 25.4. An inch is exactly 25.4 millimeters, so the answer is as exact as your number.",
    formulas: [
      { from: "Millimeters", by: "÷ 25.4", to: "Inches" },
      { from: "Inches", by: "× 25.4", to: "Millimeters" },
    ],
    examples: [
      { from: "5 mm", sum: "5 ÷ 25.4", to: "0.1969 in" },
      { from: "20 mm", sum: "20 ÷ 25.4", to: "0.7874 in" },
      { from: "50 mm", sum: "50 ÷ 25.4", to: "1.9685 in" },
      { from: "100 mm", sum: "100 ÷ 25.4", to: "3.9370 in" },
    ],
    method: {
      title: "From millimeters to a fraction",
      lead: "Drill bits, wrenches and tape measures show fractions of an inch. This is how 6 mm becomes one.",
      steps: [
        { title: "Get the inches", body: "Divide the millimeters by 25.4.", sum: "6 ÷ 25.4 = 0.23622" },
        { title: "Count the marks", body: "Multiply by the marks in an inch, here 64, and round.", sum: "0.23622 × 64 = 15.1, so 15" },
        { title: "Shorten it", body: "Halve top and bottom while both are even. 15 is odd, so it stays.", sum: "15/64 in" },
      ],
      strips: [{ start: "0", end: "1 in", parts: 64, filled: 15, label: "15/64 in" }],
    },
    units: [millimeter, inch],
  },
  "cm-to-inches": {
    title: "How to convert centimeters to inches",
    lead: "Divide by 2.54. An inch is exactly 2.54 centimeters, so the answer is as exact as your number.",
    formulas: [
      { from: "Centimeters", by: "÷ 2.54", to: "Inches" },
      { from: "Inches", by: "× 2.54", to: "Centimeters" },
    ],
    examples: [
      { from: "5 cm", sum: "5 ÷ 2.54", to: "1.9685 in" },
      { from: "10 cm", sum: "10 ÷ 2.54", to: "3.9370 in" },
      { from: "30 cm", sum: "30 ÷ 2.54", to: "11.811 in" },
      { from: "100 cm", sum: "100 ÷ 2.54", to: "39.370 in" },
    ],
    method: {
      title: "From centimeters to feet and inches",
      lead: "For a height, people in the United States use both. This is how 170 cm becomes feet and inches.",
      steps: [
        { title: "Get the inches", body: "Divide the centimeters by 2.54.", sum: "170 ÷ 2.54 = 66.93" },
        { title: "Take out the feet", body: "A foot has 12 inches. See how many whole ones fit.", sum: "5 × 12 = 60" },
        { title: "Keep the rest", body: "What is left over are the inches.", sum: "66.93 − 60 = 6.93, so 5 ft 6.9 in" },
      ],
      strips: [{ start: "5 ft", end: "6 ft", parts: 12, filled: 6.93, label: "5 ft 6.9 in" }],
    },
    units: [centimeter, inch],
  },
  "celsius-to-fahrenheit": {
    title: "How to convert Celsius to Fahrenheit",
    lead: "Multiply by 1.8, then add 32. Some books write 9/5 instead of 1.8, which is the same number.",
    formulas: [
      { from: "Celsius", by: "× 1.8 + 32", to: "Fahrenheit" },
      { from: "Fahrenheit", by: "− 32, then ÷ 1.8", to: "Celsius" },
    ],
    examples: [
      { from: "-10 °C", sum: "-18 + 32", to: "14 °F" },
      { from: "20 °C", sum: "36 + 32", to: "68 °F" },
      { from: "37 °C", sum: "66.6 + 32", to: "98.6 °F" },
      { from: "200 °C", sum: "360 + 32", to: "392 °F" },
    ],
    method: {
      title: "Where the 1.8 and the 32 come from",
      lead: "Both scales measure the same water, from freezing to boiling. They only count it differently. Here is 25 °C.",
      steps: [
        { title: "Compare the scales", body: "Between freezing and boiling there are 100 degrees Celsius, or 180 degrees Fahrenheit.", sum: "180 ÷ 100 = 1.8" },
        { title: "Make the degrees smaller", body: "One degree Celsius is worth 1.8 degrees Fahrenheit.", sum: "25 × 1.8 = 45" },
        { title: "Move the start", body: "Water freezes at 32 °F, not at 0, so add that.", sum: "45 + 32 = 77 °F" },
      ],
      strips: boiling,
    },
    units: [celsius, fahrenheit],
  },
  "fahrenheit-to-celsius": {
    title: "How to convert Fahrenheit to Celsius",
    lead: "Take off 32, then divide by 1.8. Some books multiply by 5/9 instead, which gives the same answer.",
    formulas: [
      { from: "Fahrenheit", by: "− 32, then ÷ 1.8", to: "Celsius" },
      { from: "Celsius", by: "× 1.8 + 32", to: "Fahrenheit" },
    ],
    examples: [
      { from: "14 °F", sum: "-18 ÷ 1.8", to: "-10 °C" },
      { from: "68 °F", sum: "36 ÷ 1.8", to: "20 °C" },
      { from: "98.6 °F", sum: "66.6 ÷ 1.8", to: "37 °C" },
      { from: "350 °F", sum: "318 ÷ 1.8", to: "176.7 °C" },
    ],
    method: {
      title: "Where the 32 and the 1.8 come from",
      lead: "Both scales measure the same water, from freezing to boiling. They only count it differently. Here is 77 °F.",
      steps: [
        { title: "Move the start", body: "Water freezes at 32 °F and at 0 °C, so take off the 32 first.", sum: "77 − 32 = 45" },
        { title: "Compare the scales", body: "Between freezing and boiling there are 180 degrees Fahrenheit, or 100 degrees Celsius.", sum: "180 ÷ 100 = 1.8" },
        { title: "Make the degrees larger", body: "It takes 1.8 degrees Fahrenheit to make one degree Celsius.", sum: "45 ÷ 1.8 = 25 °C" },
      ],
      strips: [boiling[1], boiling[0]],
    },
    units: [fahrenheit, celsius],
  },
  "kg-to-lbs": {
    title: "How to convert kilograms to pounds",
    lead: "Divide by 0.45359237, the exact size of a pound. Multiplying by 2.20462 gives the same answer to five digits.",
    formulas: [
      { from: "Kilograms", by: "÷ 0.45359237", to: "Pounds" },
      { from: "Pounds", by: "× 0.45359237", to: "Kilograms" },
    ],
    examples: [
      { from: "1 kg", sum: "1 ÷ 0.45359237", to: "2.2046 lb" },
      { from: "10 kg", sum: "10 ÷ 0.45359237", to: "22.046 lb" },
      { from: "23 kg", sum: "23 ÷ 0.45359237", to: "50.706 lb" },
      { from: "100 kg", sum: "100 ÷ 0.45359237", to: "220.46 lb" },
    ],
    method: {
      title: "From kilograms to pounds and ounces",
      lead: "Scales in the United States often show both. This is how 70 kg becomes pounds and ounces.",
      steps: [
        { title: "Get the pounds", body: "Divide the kilograms by 0.45359237.", sum: "70 ÷ 0.45359237 = 154.3236" },
        { title: "Keep the whole pounds", body: "What comes after the point is part of a pound.", sum: "154 lb, and 0.3236 is left" },
        { title: "Turn the rest into ounces", body: "A pound has 16 ounces, so multiply by 16.", sum: "0.3236 × 16 = 5.2, so 154 lb 5.2 oz" },
      ],
      strips: [{ start: "154 lb", end: "155 lb", parts: 16, filled: 5.18, label: "154 lb 5.2 oz" }],
    },
    units: [kilogram, pound],
  },
  "lbs-to-kg": {
    title: "How to convert pounds to kilograms",
    lead: "Multiply by 0.45359237. A pound is exactly that many kilograms, so the answer is as exact as your number.",
    formulas: [
      { from: "Pounds", by: "× 0.45359237", to: "Kilograms" },
      { from: "Kilograms", by: "÷ 0.45359237", to: "Pounds" },
    ],
    examples: [
      { from: "1 lb", sum: "1 × 0.45359237", to: "0.4536 kg" },
      { from: "10 lb", sum: "10 × 0.45359237", to: "4.5359 kg" },
      { from: "50 lb", sum: "50 × 0.45359237", to: "22.680 kg" },
      { from: "150 lb", sum: "150 × 0.45359237", to: "68.039 kg" },
    ],
    method: {
      title: "From pounds and ounces to kilograms",
      lead: "Turn the ounces into part of a pound first. This is how 7 lb 8 oz, the weight of many newborns, becomes kilograms.",
      steps: [
        { title: "Divide the ounces by 16", body: "A pound has 16 ounces.", sum: "8 ÷ 16 = 0.5" },
        { title: "Add the pounds", body: "Now the whole weight is in pounds.", sum: "7 + 0.5 = 7.5 lb" },
        { title: "Get the kilograms", body: "Multiply by 0.45359237.", sum: "7.5 × 0.45359237 = 3.402 kg" },
      ],
      strips: [{ start: "7 lb", end: "8 lb", parts: 16, filled: 8, label: "7 lb 8 oz, or 7.5 lb" }],
    },
    units: [pound, kilogram],
  },
} as const satisfies Record<string, Explainer>;
