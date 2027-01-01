import type { PageSections } from "../types";

export const unitSections: Record<string, PageSections> = {
  "unit-converters/kg-to-lbs": {
    intro:
      "A scale in kilograms, a form in pounds? This free converter turns kilograms into pounds as you type, and pounds into kilograms just as fast. It shows pounds and ounces as well, has a table for body weight from 40 to 120 kg, and calculates with the exact size of the pound. There is nothing to install, and it works the same on a phone and on a computer.",
    how: ["How to convert KG to LBS in three steps", "To turn kilograms into pounds, divide by 0.45359237, or multiply by about 2.2046. Type the kilograms here, and the tool does it for you."],
    features: ["Features of our free KG to LBS converter", "An exact answer, and the everyday weights right next to it."],
    why: {
      title: "Benefits of knowing a weight in pounds",
      points: [
        ["Scales in the United States show pounds", "at the doctor, at the gym and at the post office."],
        ["Limits are easy to miss", "23 kg are 50.7 lb, a little more than the 50 lb that many airlines print."],
        ["Recipes and labels make sense", "meat, flour and pet food are sold by the pound there."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Both ways in one place", "type in either box, and the other one follows."],
        ["Exact", "a pound is 0.45359237 kg, and only what you see is rounded."],
        ["Pounds and ounces", "type 7 lb 8 oz as it is written, without working out decimals."],
        ["A table to read from", "body weight, plates and luggage, one row each."],
      ],
    },
    uses: {
      title: "From kilograms to pounds in everyday life",
      lead: "Four places where the two units meet, and what to look for.",
      items: [
        ["luggage", "Suitcases", "Weigh the bag at home in kilograms and read the pounds here. Leave some room, since scales at home and at the airport rarely agree to the last ounce."],
        ["gym", "Training abroad", "A 20 kg bar is 44.1 lb, not quite the 45 lb of an American one. Choose one decimal to write your lifts down."],
        ["health", "Forms at the doctor", "Body weight in whole pounds is enough for most forms. The table has every kilogram from 40 to 120."],
        ["delivery", "Parcels", "Shipping labels often ask for pounds and ounces. The line below the box shows both, so you can copy them as they are."],
      ],
    },
    close: {
      title: "Convert your kilograms now",
      text: "Type a weight at the top of this page and read it in pounds at once. For the other direction with lists and stone, there is also LBS to KG. Both are free and need no account.",
      button: "Convert KG to LBS",
    },
  },
  "unit-converters/lbs-to-kg": {
    intro:
      "Pounds on the label, kilograms on the form: this free converter takes care of it. Type pounds, pounds and ounces, or stone and pounds, and read the kilograms while you type. You can paste a whole column from a spreadsheet and copy the answers back, see which plates to load at a gym with kilo weights, and look up baby weights ounce by ounce. No account, no download.",
    how: ["How to convert LBS to KG in three steps", "To turn pounds into kilograms, multiply by 0.45359237. For a quick guess, halve the pounds and take off a tenth."],
    features: ["Features of our free LBS to KG converter", "For one weight or two thousand, the way you know them."],
    why: {
      title: "Benefits of knowing a weight in kilograms",
      points: [
        ["Most of the world uses kilograms", "airlines, hospitals and gyms outside of the United States ask for them."],
        ["Easier sums", "1,000 grams are a kilogram, so there are no sixteenths to deal with."],
        ["Fewer mistakes", "a number with the wrong unit is more than twice too much, or less than half."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Type it as you know it", "pounds, pounds and ounces, or stone. Changing it later keeps the weight."],
        ["A list in one go", "paste up to 2,000 lines, and every answer lands in the right row."],
        ["Shows the plates", "see what to put on a 20 kg bar for any weight from 45 to 1,100 lb."],
        ["Exact", "it does not round to 0.45, which adds up in long lists."],
      ],
    },
    uses: {
      title: "From pounds to kilograms in everyday life",
      lead: "What people convert most, and the part of the page that helps.",
      items: [
        ["gym", "Gyms with kilo plates", "Type your usual weight in pounds and load the plates that the picture shows. 225 lb come out at 102.5 kg."],
        ["baby", "Newborn babies", "Choose Pounds and ounces. 7 lb 8 oz are 3.4 kg, and the Baby tab has every ounce from 5 lb up."],
        ["work", "Spreadsheets and stock lists", "Copy the column, paste it under Convert a list, and copy the kilograms back. Empty rows stay empty."],
        ["shopping", "Prices", "To compare $5 per pound with a price per kilogram, multiply by 2.2046. That makes $11.02."],
      ],
    },
    close: {
      title: "Convert your pounds now",
      text: "One weight, a whole list or a bar full of plates: type it at the top of this page and take the kilograms with you. It is free, and it works without an account on any device.",
      button: "Convert LBS to KG",
    },
  },
  "unit-converters/mm-to-inches": {
    intro:
      "A drawing in millimeters and a tape measure in inches do not talk to each other. This free converter does it for them. Type millimeters and get the inches as a decimal and as the closest fraction, from 1/8 down to 1/64, with the small difference that is left. It also compares wrench sizes, converts lists and boxes, and shows both units on one ruler.",
    how: ["How to convert MM to inches in three steps", "To turn millimeters into inches, divide by 25.4. That number is exact, because an inch is defined as 25.4 mm."],
    features: ["Features of our free MM to inches converter", "Decimals for the computer, fractions for the workshop."],
    why: {
      title: "Benefits of having both units",
      points: [
        ["Parts fit", "a screw, a drill bit or a bearing that is half a millimeter off does not."],
        ["Tape measures make sense", "a fraction can be found on the tape, and 0.394 inches cannot."],
        ["Orders go right", "shops in the United States list in inches, and most others in millimeters."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["The closest mark", "choose how fine your tape is, and the tool finds the line to look for."],
        ["Honest about rounding", "you see how far the fraction is off, so you can decide if it matters."],
        ["Wrenches side by side", "every size from 4 to 32 mm, with the nearest one in inches."],
        ["Lists and boxes", "type 210 x 297, and both sides are converted together."],
      ],
    },
    uses: {
      title: "Millimeters and inches in everyday life",
      lead: "How exact you have to be depends on the job.",
      items: [
        ["hammer", "Woodwork", "1/16 of an inch is fine for shelves and frames. Measure twice, and mark the fraction that the tool shows."],
        ["repair", "Bikes and cars", "Look at the Wrenches tab before you force one. 19 mm and 3/4 inch swap well, and 13 mm and 1/2 inch do not."],
        ["ruler", "Drill bits", "Inch bits come in steps of 1/64, about 0.4 mm. For a screw hole, take the next smaller bit."],
        ["print", "Paper and prints", "A4 is 210 x 297 mm, or 8.27 x 11.69 inches. Use two decimals for frames and mats."],
      ],
    },
    close: {
      title: "Convert your millimeters now",
      text: "Type a length at the top of this page and read the inches as a number and as a mark on your tape. It is free, and it works on the phone in your workshop too.",
      button: "Convert MM to inches",
    },
  },
  "unit-converters/cm-to-inches": {
    intro:
      "How tall is 170 cm in feet, and does a box of 30 x 20 x 10 cm fit? This free converter turns centimeters into inches while you type, and shows the closest fraction and feet and inches below. There is a table for height from 140 to 210 cm, a list for many lengths at once, and a ruler with both units. You do not need an account or an app.",
    how: ["How to convert CM to inches in three steps", "To turn centimeters into inches, divide by 2.54. 10 cm are 3.94 inches, and 100 cm are 39.37 inches."],
    features: ["Features of our free CM to inches converter", "One length, three ways to read it."],
    why: {
      title: "Benefits of knowing a length in inches",
      points: [
        ["Sizes you can picture", "clothes, screens and frames are sold in inches in many shops."],
        ["Forms without guessing", "height in feet and inches is asked for at doctors, clubs and offices in the United States."],
        ["The right box", "shipping prices there depend on inches, and one too many can cost more."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Decimal, fraction and feet", "you see all three, and copy the one you need."],
        ["Height at a glance", "every centimeter from 140 to 210 has its own row."],
        ["Boxes in one line", "type 30 x 20 x 10 and get the three sides together."],
        ["Exact", "an inch is 2.54 cm, and only what you see is rounded."],
      ],
    },
    uses: {
      title: "Centimeters and inches in everyday life",
      lead: "Four common cases, with the setting that suits each.",
      items: [
        ["person", "Your height", "Open the Height tab. 170 cm are 5 feet 6.9 inches, so most people would say 5 foot 7."],
        ["delivery", "Parcels", "Use Convert a list with one decimal, and round up. Carriers measure the longest point, not the average."],
        ["screen", "Screens and frames", "Screens are measured from corner to corner. 27 inches are 68.58 cm, which says nothing about the width yet."],
        ["shopping", "Clothes from abroad", "Measure waist and chest in centimeters and compare the inches with the shop’s own table, since sizes differ between brands."],
      ],
    },
    close: {
      title: "Convert your centimeters now",
      text: "Type a length at the top of this page and read it in inches, as a fraction, or in feet. For tools and screws, MM to inches goes into finer detail. Both are free.",
      button: "Convert CM to inches",
    },
  },
  "unit-converters/celsius-to-fahrenheit": {
    intro:
      "A recipe in Celsius and an American oven, a weather report from abroad, a thermometer from another country: this free converter turns Celsius into Fahrenheit as you type. For cooking it goes one step further and shows where to set the dial, with and without a fan. You can drag along the thermometer, look up every tenth of a degree for body temperature, or paste a whole list.",
    how: ["How to convert Celsius to Fahrenheit in three steps", "To turn Celsius into Fahrenheit, multiply by 1.8 and add 32. 20 °C are 68 °F, and 30 °C are 86 °F."],
    features: ["Features of our free Celsius to Fahrenheit converter", "The exact number, and what it means at the stove or outside."],
    why: {
      title: "Benefits of knowing both scales",
      points: [
        ["Recipes turn out", "20 degrees too many can burn a cake, and the two scales are far apart."],
        ["Pack the right clothes", "a forecast of 25 is a summer day in Celsius and frost in Fahrenheit."],
        ["Understand a thermometer", "38 °C and 100.4 °F are the same, and it helps to know that before you need it."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Shows the oven dial", "American ovens go in steps of 25 degrees, so the tool picks the right step."],
        ["Fan or no fan", "the lower setting for a convection oven is there as well."],
        ["Temperature changes", "“10 degrees warmer” is a different sum, and it has a line of its own."],
        ["Below zero on a phone", "the ± button helps where the keyboard has no minus."],
      ],
    },
    uses: {
      title: "Celsius and Fahrenheit in everyday life",
      lead: "Where the two scales meet most often.",
      items: [
        ["cooking", "Baking in an American oven", "180 °C become 350 °F on the dial, or 325 °F with the fan. The Oven tab lists every step from 100 to 280 °C."],
        ["travel", "Weather on a trip", "Learn four numbers: 0 is 32, 10 is 50, 20 is 68 and 30 is 86. The rest lies in between."],
        ["health", "Body temperature", "The Body tab has every tenth from 35 to 42 °C. Write down where you measured, because the number differs."],
        ["home", "Heating and cooling", "A room of 20 to 21 °C is 68 to 70 °F. Set a thermostat in whole degrees, and check again after an hour."],
      ],
    },
    close: {
      title: "Convert your temperature now",
      text: "Type the degrees at the top of this page and read them in Fahrenheit, or set the oven straight from the dial. It is free, and it works without an account.",
      button: "Convert °C to °F",
    },
  },
  "unit-converters/fahrenheit-to-celsius": {
    intro:
      "An American recipe says 350 degrees, and your oven ends at 250? Then it means Fahrenheit. This free converter turns Fahrenheit into Celsius while you type, and shows the setting for your oven, with fan, without fan and as a gas mark. It also helps with weather, body temperature and meat, and it converts whole lists. Nothing has to be installed.",
    how: ["How to convert Fahrenheit to Celsius in three steps", "To turn Fahrenheit into Celsius, take off 32 and divide by 1.8. 68 °F are 20 °C, and 212 °F are 100 °C."],
    features: ["Features of our free Fahrenheit to Celsius converter", "From the number in the recipe to the setting on your oven."],
    why: {
      title: "Benefits of knowing both scales",
      points: [
        ["American recipes work at home", "cookbooks and videos from there use Fahrenheit without saying so."],
        ["Safe food", "the USDA gives its temperatures for meat in Fahrenheit, and your thermometer may not."],
        ["A forecast you can feel", "90 °F sounds like boiling and is a hot summer day of 32 °C."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Shows your oven setting", "350 °F are 176.7 °C, and the tool tells you to take 180."],
        ["Fan and gas mark", "both are next to the answer, so you do not have to look further."],
        ["Every step in a table", "from 200 to 550 °F, for the next recipe as well."],
        ["Lists at once", "paste a column of readings and copy the Celsius back."],
      ],
    },
    uses: {
      title: "Fahrenheit and Celsius in everyday life",
      lead: "What people look up most, and what to keep in mind.",
      items: [
        ["cooking", "American baking recipes", "325 °F are 160 °C, 350 are 180, 375 are 190 and 400 are 200 on the dial. With a fan, go about 20 degrees lower."],
        ["food", "Meat and poultry", "165 °F for chicken are 73.9 °C. Put the thermometer into the thickest part, away from the bone."],
        ["sun", "Weather in the United States", "Take off 30 and halve the rest for a rough idea: 80 °F are about 25, and the exact answer is 26.7 °C."],
        ["health", "Body temperature", "98.6 °F are 37 °C. If you are worried about a number, ask a doctor and say how you measured it."],
      ],
    },
    close: {
      title: "Convert your temperature now",
      text: "Type the degrees at the top of this page, read them in Celsius, and set your oven. It is free, it works on any phone, and it keeps nothing of what you type.",
      button: "Convert °F to °C",
    },
  },
};
