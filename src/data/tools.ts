import type { CategorySlug } from "./categories";
import type { Format, FormatFamily, Plan, Runtime, Tool, ToolStatus, Workspace } from "./types";

/**
 * Two kinds of tools are listed: the ones that work ("live"), and the ones from the team's
 * tool sheet that still have to be built ("planned"). The page of a planned tool says that
 * it is not built yet, and search engines are told not to index it. Set `status: "live"`
 * once a tool works.
 *
 * To add a tool, add one row under its category and its icon in
 * `public/icons/<category>/<slug>.svg`. It then appears in search, its category, the
 * A to Z list, the sitemap (when live) and on its own page.
 */

const F: Record<string, FormatFamily> = { d: "document", i: "image", m: "media", t: "text", n: "data" };

type Row = [
  slug: string,
  name: string,
  description: string,
  /** "family:label", for example "d:PDF" */
  input: string,
  output: string,
  accepts?: string,
  keywords?: string,
  extra?: { plan?: Plan; workspace?: Workspace; runtime?: Runtime; status?: ToolStatus; multiple?: boolean; featured?: number; isolated?: boolean; remembers?: boolean },
];

function format(value: string): Format {
  const [family, label] = value.split(":");
  return { family: F[family], label };
}

function define(category: CategorySlug, defaults: { workspace: Workspace; runtime: Runtime; status?: ToolStatus }, rows: Row[]): Tool[] {
  return rows.map(([slug, name, description, input, output, accepts = "", keywords = "", extra = {}]) => ({
    slug,
    category,
    name,
    description,
    input: format(input),
    output: format(output),
    accepts: accepts ? accepts.split(" ") : [],
    multiple: extra.multiple ?? false,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()) : [],
    plan: extra.plan ?? "free",
    workspace: extra.workspace ?? defaults.workspace,
    runtime: extra.runtime ?? defaults.runtime,
    status: extra.status ?? defaults.status ?? "planned",
    ...(extra.isolated ? { isolated: true } : {}),
    ...(extra.remembers ? { remembers: true } : {}),
    ...(extra.featured ? { featured: extra.featured } : {}),
  }));
}

const IMG = "jpg jpeg png webp heic heif avif";

export const tools: readonly Tool[] = [
  ...define("fun-games", { workspace: "play", runtime: "browser" }, [
    ["2048-game", "2048 Game", "Slide and join the tiles until you reach 2048, with undo and three boards.", "n:Moves", "n:Score", "", "2048, number puzzle, tiles, merge numbers, sliding puzzle, puzzle game, brain game, 4x4, 5x5", { status: "live", remembers: true, featured: 9 }],
    ["tic-tac-toe", "Tic Tac Toe", "Get three in a row, against the computer or a friend.", "n:Moves", "n:Winner", "", "noughts and crosses, xo, ox, two players, three in a row, tictactoe, against computer, unbeatable", { status: "live" }],
    ["snake-game", "Snake Game", "Steer the snake to the apples, and do not hit the wall or yourself.", "n:Arrow keys", "n:Score", "", "snake, retro, arcade, classic, nokia, apples, no walls", { status: "live", remembers: true, featured: 16 }],
    ["cps-test", "CPS Test", "See how many times you can click in a second, over 1 to 60 seconds.", "n:Clicks", "n:Clicks per second", "", "click speed test, clicks per second, clicker, click counter, click test, spacebar test, tap test, mouse test, 5 second, 10 second", { status: "live", remembers: true }],
    ["magic-8-ball", "Magic 8 Ball", "Ask a yes or no question, shake the ball and read the answer.", "t:Question", "t:Answer", "", "eight ball, 8ball, fortune, decide, yes or no, answer, oracle, decision", { status: "live" }],
  ]),
  ...define("date-time", { workspace: "form", runtime: "browser" }, [
    ["age-calculator", "Age Calculator", "Get an exact age in years, months and days, today or on any date.", "n:Date of birth", "n:Age", "", "birthday, how old am i, date of birth, dob, born, next birthday, days old, age difference, age gap, leap day, chronological age", { status: "live", featured: 8 }],
    ["stopwatch", "Stopwatch", "Time anything to a hundredth of a second, with laps.", "n:Start and stop", "n:Time", "", "timer, lap, laps, split, seconds, hundredths, online stopwatch, chronometer, race, workout", { workspace: "play", status: "live", remembers: true, featured: 17 }],
    ["countdown-to-christmas", "Countdown to Christmas", "See the days, hours and seconds until Christmas, live.", "n:Today's date", "n:Days left", "", "how many days until christmas, days till xmas, december 25, christmas eve, sleeps, advent, holiday countdown, orthodox christmas", { workspace: "play", status: "live" }],
    ["time-calculator", "Time Calculator", "Add and subtract hours, minutes and seconds, or count on from a time of day.", "n:Times", "n:Total time", "", "add time, subtract time, duration, sum of times, minutes, seconds, hours from now, what time will it be, playlist length", { status: "live" }],
    ["hours-calculator", "Hours Calculator", "Count the hours between two times, with a break and past midnight.", "n:Start and end", "n:Hours", "", "hours between, how many hours, time between, work hours, shift, night shift, decimal hours, time duration, lunch break", { status: "live" }],
    ["military-time-converter", "Military Time Converter", "Switch between military time and AM or PM, and see how to say it.", "n:Military time", "n:Standard time", "", "24 hour clock, 24 hour time, 12 hour, am pm, 1800 hours, army time, zulu time, utc, military time chart", { status: "live" }],
    ["time-card-calculator", "Time Card Calculator", "Add up a work week with breaks, overtime and pay.", "n:Clock-in times", "n:Weekly hours", "", "timesheet, time sheet, payroll, work hours, overtime, clock in, clock out, punch card, lunch, weekly hours, wages, hourly pay", { status: "live", remembers: true }],
  ]),
  ...define("unit-converters", { workspace: "form", runtime: "browser" }, [
    ["kg-to-lbs", "KG to LBS", "Turn kilograms into pounds and ounces, or pounds into kilograms.", "n:Kilograms", "n:Pounds", "", "kilograms to pounds, kilogram, kilo, kilos, kgs, lb, lbs, pounds, pound, ounces, oz, stone, weight converter, mass, body weight, luggage", { status: "live", featured: 5 }],
    ["lbs-to-kg", "LBS to KG", "Turn pounds, ounces and stone into kilograms, one weight or a whole list.", "n:Pounds", "n:Kilograms", "", "pounds to kilograms, pound to kilo, lb to kg, lb, pound, kilo, kilos, kgs, ounces, oz, stone to kg, body weight, baby weight, birth weight, gym plates, weight list, luggage", { status: "live" }],
    ["mm-to-inches", "MM to Inches", "Turn millimeters into inches, as a decimal and as a fraction.", "n:Millimeters", "n:Inches", "", "millimeters to inches, millimetres to inches, mm to in, mm to inch, fraction, ruler, tape measure, drill bit, wrench size, thickness", { status: "live" }],
    ["cm-to-inches", "CM to Inches", "Turn centimeters into inches, or into feet and inches for a height.", "n:Centimeters", "n:Inches", "", "centimeters to inches, centimetres to inches, cm to in, cm to inch, cm to feet and inches, height, ruler, tape measure, box size, screen size", { status: "live" }],
    ["inches-to-cm", "Inches to CM", "Turn inches into centimeters.", "n:Inches", "n:Centimeters", "", "inches to centimeters, inch, in to cm"],
    ["feet-to-inches", "Feet to Inches", "Turn feet into inches.", "n:Feet", "n:Inches", "", "ft to in, foot, height"],
    ["feet-to-meters", "Feet to Meters", "Turn feet into meters.", "n:Feet", "n:Meters", "", "ft to m, foot, metres, height"],
    ["meters-to-feet", "Meters to Feet", "Turn meters into feet.", "n:Meters", "n:Feet", "", "m to ft, metres to feet, height"],
    ["km-to-miles", "KM to Miles", "Turn kilometers into miles.", "n:Kilometers", "n:Miles", "", "kilometers to miles, kilometres, km to mi, 5k, distance"],
    ["miles-to-km", "Miles to KM", "Turn miles into kilometers.", "n:Miles", "n:Kilometers", "", "miles to kilometers, mi to km, distance"],
    ["temperature-converter", "Temperature Converter", "Switch between Celsius, Fahrenheit and Kelvin.", "n:Temperature", "n:New scale", "", "celsius, fahrenheit, kelvin, degrees, heat"],
    ["celsius-to-fahrenheit", "Celsius to Fahrenheit", "Turn degrees Celsius into Fahrenheit, for the weather, the oven or a fever.", "n:Celsius", "n:Fahrenheit", "", "c to f, centigrade to fahrenheit, degrees, temperature, thermometer, weather, oven, gas mark, fever, body temperature", { status: "live", featured: 13 }],
    ["fahrenheit-to-celsius", "Fahrenheit to Celsius", "Turn degrees Fahrenheit into Celsius, for the weather, the oven or a fever.", "n:Fahrenheit", "n:Celsius", "", "f to c, fahrenheit to centigrade, degrees, temperature, thermometer, weather, oven, gas mark, fever, body temperature", { status: "live" }],
    ["grams-to-ounces", "Grams to Ounces", "Turn grams into ounces.", "n:Grams", "n:Ounces", "", "g to oz, gram, weight"],
    ["grams-to-cups", "Grams to Cups", "Turn grams into cups for flour, sugar, butter and more.", "n:Grams", "n:Cups", "", "g to cups, baking, recipe, flour, sugar"],
    ["cups-to-grams", "Cups to Grams", "Turn cups into grams for flour, sugar, butter and more.", "n:Cups", "n:Grams", "", "cups to g, baking, recipe, flour, sugar"],
    ["tbsp-to-cups", "TBSP to Cups", "Turn tablespoons into cups.", "n:Tablespoons", "n:Cups", "", "tablespoons to cups, tablespoon, recipe, cooking"],
    ["ml-to-oz", "ML to OZ", "Turn milliliters into fluid ounces.", "n:Milliliters", "n:Fluid ounces", "", "milliliters to ounces, millilitres, fl oz, volume"],
    ["oz-to-ml", "OZ to ML", "Turn fluid ounces into milliliters.", "n:Fluid ounces", "n:Milliliters", "", "ounces to milliliters, fl oz, volume"],
    ["mb-to-gb", "MB to GB", "Turn megabytes into gigabytes.", "n:Megabytes", "n:Gigabytes", "", "megabytes to gigabytes, data, storage, file size"],
    ["degrees-to-radians", "Degrees to Radians", "Turn degrees into radians.", "n:Degrees", "n:Radians", "", "deg to rad, angle, pi"],
    ["bar-to-psi", "Bar to PSI", "Turn bar into pounds per square inch.", "n:Bar", "n:PSI", "", "pressure, tire, tyre"],
    ["watts-to-amps", "Watts to Amps", "Turn watts into amps for the voltage you have.", "n:Watts", "n:Amps", "", "watt, ampere, volts, power, electricity"],
  ]),
  ...define("business-finance", { workspace: "form", runtime: "browser" }, [
    ["tip-calculator", "Tip Calculator", "Work out the tip and split the bill, down to the last cent.", "n:Bill", "n:Total", "", "restaurant, split bill, gratuity, tip split, percent, 15, 18, 20, service, round up, dinner", { status: "live", featured: 14 }],
    ["discount-calculator", "Discount Calculator", "Find the sale price, the percent off or the price before the sale.", "n:Price", "n:Sale price", "", "sale, percent off, percentage discount, coupon, sales tax, original price, black friday, savings, markdown, stacked discounts", { status: "live" }],
    ["loan-calculator", "Loan Calculator", "Work out the monthly payment and the interest, or how much you can borrow.", "n:Loan", "n:Payment", "", "interest, emi, monthly payment, car loan, personal loan, auto loan, student loan, borrow, extra payments, payoff", { status: "live", featured: 7 }],
    ["amortization-calculator", "Amortization Calculator", "See every payment of a loan, split into interest and principal.", "n:Loan", "n:Schedule", "", "amortization schedule, mortgage, principal, interest, home loan, extra payment, pay off early, payoff date, table", { status: "live" }],
    ["401k-calculator", "401k Calculator", "Estimate what your 401(k) could hold on the day you retire.", "n:Savings", "n:Balance", "", "retirement, employer match, 401(k), pension, contribution limit, catch-up, irs, retire, savings", { status: "live" }],
    ["future-value-calculator", "Future Value Calculator", "See what savings grow to, or what to save to reach a goal.", "n:Amount", "n:Future value", "", "compound interest, investment, savings growth, monthly deposit, savings goal, inflation, interest", { status: "live" }],
    ["budget-calculator", "Budget Calculator", "Plan what comes in and goes out, and see what is left.", "n:Income, costs", "n:Budget", "", "monthly budget, spending, 50 30 20, expenses, budget planner, needs wants savings, household, income", { status: "live", remembers: true }],
  ]),
  ...define("generators", { workspace: "form", runtime: "browser" }, [
    ["flip-a-coin", "Flip a Coin", "Get heads or tails, or put your own names on the coin.", "n:Two choices", "t:One answer", "", "heads or tails, coin toss, coin flip, coin flipper, toss a coin, best of 3, best of three, best of 5, random, decide, decision, yes or no, fifty fifty", { status: "live", featured: 15 }],
    ["qr-code-generator", "QR Code Generator", "Make a QR code from a link or some text.", "t:Link", "i:QR code", "", "barcode, scan, url", { featured: 3, status: "live" }],
    ["nickname-generator", "Nickname Generator", "Turn a name into cute, cool, funny or gamer nicknames.", "t:Name", "t:Nicknames", "", "nicknames, username, gamertag, funny names, pet names, cute nicknames, screen name, name ideas", { status: "live", remembers: true }],
    ["fantasy-name-generator", "Fantasy Name Generator", "Get names for elves, dwarves, dragons, towns, taverns and worlds.", "n:Kind of name", "t:Names", "", "elf, dwarf, orc, dragon, fairy, dnd, character name, rpg, tavern name, town name, kingdom name, world name, elf names", { status: "live", remembers: true }],
    ["icebreaker-questions-generator", "Icebreaker Questions Generator", "Draw a question that gets a team, a class or a table talking.", "n:Occasion", "t:Question", "", "icebreaker questions, ice breaker, team meeting, small talk, conversation starters, get to know you, team building, questions to ask", { status: "live", remembers: true }],
    ["would-you-rather-questions", "Would You Rather Questions", "Pick between two hard choices, alone or with a group that votes.", "n:Topic", "t:Question", "", "wyr, would you rather, party game, funny questions, this or that, questions for kids, dilemma, group game", { status: "live" }],
    ["random-object-generator", "Random Object Generator", "Get random things to draw, write about or guess.", "n:Amount", "t:Objects", "", "random things, random object, drawing prompt, drawing ideas, guessing game, pictionary words, charades, story starter", { status: "live" }],
    ["yes-or-no-wheel", "Yes or No Wheel", "Ask a question and spin a wheel that lands on yes, no or maybe.", "n:Spin", "t:Yes or no", "", "yes no wheel, yes or no, spin the wheel, spinner, decision maker, decision wheel, random answer, maybe", { workspace: "play", status: "live" }],
    ["random-number-wheel", "Random Number Wheel", "Spin a wheel to pick a number, from 1 to 10 or up to 1,000.", "n:Number range", "n:One number", "", "number wheel, spinner, random number, raffle, spin the wheel, number picker, 1 to 100, bingo, random number generator", { workspace: "play", status: "live" }],
  ]),
  ...define("text", { workspace: "text", runtime: "browser" }, [
    ["character-counter", "Character Counter", "Count characters, words and lines while you type.", "t:Text", "n:Count", "txt", "character count, letter count, letter counter, word count, word counter, length, tweet, x post, instagram, linkedin, meta description, reading time, sentence counter", { status: "live" }],
    ["syllable-counter", "Syllable Counter", "Count the syllables in words and lines.", "t:Text", "n:Syllables", "", "haiku, poem, poetry, syllables, count syllables, how many syllables, reading ease, flesch, lyrics", { status: "live" }],
    ["cursive-text-generator", "Cursive Text Generator", "Turn plain text into cursive letters you can paste.", "t:Text", "t:Cursive text", "", "cursive font generator, cursive letters, script, handwriting, fancy text, calligraphy, instagram font, old english", { status: "live" }],
    ["bold-text-generator", "Bold Text Generator", "Turn plain text into bold letters you can paste.", "t:Text", "t:Bold text", "", "unicode bold, bold letters, fancy text, bold font, italic, linkedin bold, facebook bold, serif", { status: "live" }],
    ["morse-code-translator", "Morse Code Translator", "Turn text into Morse code, and back.", "t:Text", "t:Morse code", "", "dots and dashes, morse alphabet, sos, decode, encode, morse sound, telegraph", { status: "live" }],
    ["binary-translator", "Binary Translator", "Turn text into binary, and back.", "t:Text", "t:Binary", "", "binary code, binary to text, text to binary, 0 and 1, ascii, decode, hex, hexadecimal, octal, utf-8, bits, bytes", { status: "live" }],
    ["nato-phonetic-alphabet-converter", "NATO Phonetic Alphabet Converter", "Spell any word as Alfa, Bravo, Charlie.", "t:Text", "t:Code words", "", "phonetic alphabet, spelling alphabet, alpha bravo charlie, police, military, aviation, call sign, adam boy charles", { status: "live" }],
    ["invisible-character", "Invisible Character", "Copy a blank character for names and messages.", "n:Amount", "t:Blank text", "", "blank space, blank character, empty text, invisible text, whitespace, hangul filler, zero width space, hidden characters, blank name", { status: "live", workspace: "form" }],
  ]),
  ...define("health-fitness", { workspace: "form", runtime: "browser" }, [
    ["tdee-calculator", "TDEE Calculator", "Estimate how many calories you use in a day.", "n:Body, activity", "n:Calories", "", "total daily energy expenditure, maintenance calories, bmr, basal metabolic rate, calorie calculator, calories to lose weight, calorie deficit, mifflin st jeor, katch mcardle", { status: "live" }],
    ["macro-calculator", "Macro Calculator", "Split your daily calories into protein, carbs and fat.", "n:Calories", "n:Macros", "", "macronutrients, macros, protein, carbs, carbohydrates, fat, grams of protein, low carb, high protein, keto, iifym, diet", { status: "live" }],
    ["water-intake-calculator", "Water Intake Calculator", "Estimate how much water to drink in a day.", "n:Weight", "n:Water a day", "", "hydration, how much water, liters, ounces, glasses of water, cups a day, drink water, water tracker", { status: "live" }],
    ["one-rep-max-calculator", "One Rep Max Calculator", "Estimate the most you could lift once.", "n:Weight, reps", "n:One rep max", "", "1rm, orm, bench press, squat, deadlift, strength, epley, brzycki, plate calculator, percentage of max, weightlifting", { status: "live" }],
    ["sleep-calculator", "Sleep Calculator", "Find when to go to bed or when to wake up.", "n:Wake-up time", "n:Bedtime", "", "sleep cycles, bedtime, bedtime calculator, wake up time, what time should i sleep, rem, 90 minutes, hours of sleep, alarm", { status: "live" }],
    ["period-calculator", "Period Calculator", "Estimate when your next period may start.", "n:Last period", "n:Next dates", "", "menstrual cycle, next period, late period, period due, cycle length, menstruation calendar", { status: "live" }],
    ["ovulation-calculator", "Ovulation Calculator", "Estimate your most fertile days.", "n:Last period", "n:Fertile days", "", "fertile window, fertility, cycle, conceive, getting pregnant, ovulation calendar, fertile days, due date, pregnancy test", { status: "live" }],
    ["reaction-time-test", "Reaction Time Test", "See how fast you react, in milliseconds.", "n:Clicks", "n:Milliseconds", "", "reflex test, reflexes, speed, reaction speed, human benchmark, reaction test, milliseconds, gaming", { workspace: "play", status: "live" }],
  ]),
  ...define("network-web", { workspace: "play", runtime: "browser" }, [
    ["keyboard-tester", "Keyboard Tester", "Press every key and see which ones work.", "n:Key presses", "n:Working keys", "", "keyboard test, keyboard checker, key test, ghosting, anti-ghosting, n-key rollover, broken key, dead key, stuck key, double typing, chatter, key code, laptop keyboard, mac keyboard", { status: "live" }],
  ]),
  ...define("math", { workspace: "form", runtime: "browser" }, [
    ["percentage-calculator", "Percentage Calculator", "Work out percentages, rises and drops.", "n:Numbers", "n:Percent", "", "percent, increase, decrease, percent change"],
    ["fraction-calculator", "Fraction Calculator", "Add, subtract, multiply and divide fractions.", "n:Fractions", "n:Result", "", "add fractions, simplify, mixed numbers"],
    ["decimal-to-fraction", "Decimal to Fraction", "Turn a decimal number into a fraction.", "n:Decimal", "n:Fraction", "", "0.75 as a fraction, simplify, convert"],
    ["ratio-calculator", "Ratio Calculator", "Simplify ratios and find the missing part.", "n:Ratio", "n:Simplest form", "", "simplify ratio, equivalent ratios, aspect ratio"],
    ["proportion-calculator", "Proportion Calculator", "Solve for the missing number in a proportion.", "n:Three numbers", "n:Fourth number", "", "cross multiply, solve for x, rule of three"],
    ["lcm-calculator", "LCM Calculator", "Find the least common multiple of two or more numbers.", "n:Numbers", "n:LCM", "", "least common multiple, lowest common multiple"],
    ["gcf-calculator", "GCF Calculator", "Find the greatest common factor of two or more numbers.", "n:Numbers", "n:GCF", "", "greatest common factor, gcd, highest common factor, hcf"],
    ["exponent-calculator", "Exponent Calculator", "Raise a number to any power.", "n:Base, power", "n:Result", "", "power, squared, cubed, to the power of"],
    ["scientific-calculator", "Scientific Calculator", "A full calculator with sin, log, roots and powers.", "n:Equation", "n:Result", "", "trigonometry, sin cos tan, log, square root"],
    ["roman-numeral-converter", "Roman Numeral Converter", "Turn numbers into Roman numerals, and back.", "n:Number", "n:Roman numeral", "", "roman numerals, xiv, mmxxvi, date"],
    ["standard-deviation-calculator", "Standard Deviation Calculator", "Find the standard deviation, variance and mean.", "n:Data set", "n:Deviation", "", "variance, mean, statistics, sample, population"],
    ["slope-calculator", "Slope Calculator", "Find the slope of a line from two points.", "n:Two points", "n:Slope", "", "gradient, rise over run, line equation"],
    ["area-calculator", "Area Calculator", "Find the area of common shapes.", "n:Sizes", "n:Area", "", "square, rectangle, circle, triangle, square feet"],
    ["volume-calculator", "Volume Calculator", "Find the volume of common solids.", "n:Sizes", "n:Volume", "", "cube, cylinder, sphere, cone, cubic feet"],
    ["right-triangle-calculator", "Right Triangle Calculator", "Find the missing sides and angles of a right triangle.", "n:Sides, angles", "n:Missing parts", "", "hypotenuse, angle, trigonometry"],
    ["pythagorean-theorem-calculator", "Pythagorean Theorem Calculator", "Find the third side of a right triangle.", "n:Two sides", "n:Third side", "", "a2 b2 c2, hypotenuse, pythagoras"],
  ]),
  ...define("education", { workspace: "form", runtime: "browser" }, [
    ["gpa-calculator", "GPA Calculator", "Turn grades and credits into a GPA.", "n:Grades", "n:GPA", "", "gpa, college, school, high school, grade point average, weighted gpa, unweighted, cumulative gpa, semester, credits, ap, honors, 4.0 scale, raise my gpa", { status: "live" }],
    ["typing-test", "Typing Test", "See how fast and how exactly you type.", "t:Typing", "n:Words a minute", "", "wpm, typing speed, typing speed test, words per minute, typing practice, keyboard, accuracy, 1 minute typing test", { workspace: "play", status: "live" }],
    ["multiplication-chart", "Multiplication Chart", "See the times tables in one chart.", "n:Table size", "n:Chart", "", "times table, times tables, multiplication table, 12x12, 1 to 12, 1 to 20, printable, pdf, blank chart, worksheet, practice", { status: "live" }],
  ]),
  ...define("image", { workspace: "image", runtime: "browser", status: "live" }, [
    ["image-compressor", "Image Compressor", "Cut image file size and keep it looking good.", "i:Image", "i:Smaller image", IMG, "compress, reduce, optimize, kb, shrink photo", { featured: 1, multiple: true }],
    ["image-resizer", "Image Resizer", "Change an image to the exact size you need.", "i:Image", "i:Resized image", IMG, "dimensions, pixels, scale, width, height", { featured: 6, multiple: true }],
    ["png-to-jpg", "PNG to JPG", "Change PNG images into JPG files.", "i:PNG", "i:JPG", "png", "convert, jpeg", { featured: 10, multiple: true }],
    ["jpg-to-png", "JPG to PNG", "Change JPG images into PNG files.", "i:JPG", "i:PNG", "jpg jpeg", "convert, jpeg, transparent", { featured: 11, multiple: true }],
    ["crop-image", "Crop Image", "Cut an image down to the part you want.", "i:Image", "i:Image", IMG, "trim, cut, aspect ratio"],
    ["webp-to-png", "WebP to PNG", "Open WebP images anywhere by saving as PNG.", "i:WebP", "i:PNG", "webp", "convert", { multiple: true }],
    ["heic-to-jpg", "HEIC to JPG", "Turn iPhone photos into JPG files.", "i:HEIC", "i:JPG", "heic heif", "iphone, apple photo, convert", { multiple: true }],
    ["watermark-image", "Watermark Image", "Add text or a logo over an image.", "i:Image", "i:Image", IMG, "logo, copyright, stamp", { multiple: true }],
    ["image-upscaler", "Image Upscaler", "Make a small image larger and sharper.", "i:Image", "i:Larger image", IMG, "enlarge, enhance, increase resolution", { plan: "pro", multiple: true, featured: 12 }],
    ["background-remover", "Background Remover", "Cut the subject out of its background.", "i:Photo", "i:PNG", IMG, "remove bg, transparent, cutout", { plan: "pro", multiple: true, isolated: true, featured: 2 }],
    ["svg-to-png", "SVG to PNG", "Turn vector art into a PNG image.", "i:SVG", "i:PNG", "svg", "vector, convert", { status: "planned" }],
    ["flip-image", "Flip Image", "Mirror an image left to right or top to bottom.", "i:Image", "i:Image", IMG, "mirror image, reverse, turn over", { status: "planned" }],
  ]),
  ...define("pdf", { workspace: "document", runtime: "browser" }, [
    ["merge-pdf", "Merge PDF", "Join several PDFs into one, in your order.", "d:PDFs", "d:One PDF", "pdf", "combine pdf, join pdf, pdf merger, pdf joiner, append, bind, put pdfs together, jpg to pdf, reorder pages, rotate pages, delete pages, one file", { multiple: true, status: "live", featured: 4 }],
  ]),
  ...define("home-auto-diy", { workspace: "form", runtime: "browser" }, [
    ["square-footage-calculator", "Square Footage Calculator", "Find the square feet of a room, a wall or a yard.", "n:Length, width", "n:Square feet", "", "sq ft, square feet, room size, flooring, area, l shaped room, tile, carpet, paint, square yards, acres, square meters", { status: "live" }],
    ["gravel-calculator", "Gravel Calculator", "Find how much gravel a driveway, a path or a bed needs.", "n:Area, depth", "n:Gravel", "", "cubic yards, tons, stone, driveway, landscaping, crushed stone, pea gravel, river rock, sand, how many bags, yards of gravel", { status: "live" }],
    ["roofing-calculator", "Roofing Calculator", "Work out the roof area, the squares and the bundles of shingles.", "n:House size", "n:Roofing", "", "roof pitch, shingles, squares, bundles, roof area, gable, hip roof, slope, underlayment, shingle calculator", { status: "live" }],
    ["board-foot-calculator", "Board Foot Calculator", "Find the board feet, the price and the weight of a pile of lumber.", "n:Board size", "n:Board feet", "", "lumber, wood, bf, bd ft, timber, board footage, hardwood, 4/4, 5/4, 8/4, lumber cost", { status: "live" }],
  ]),
  ...define("development", { workspace: "text", runtime: "browser" }, [
    ["xml-formatter", "XML Formatter", "Indent messy XML so it is easy to read.", "t:XML", "t:Tidy XML", "xml", "beautify, pretty print, validate, xml viewer, xml validator, xml beautifier, minify xml, fix xml, indent xml, xpath, soap, rss, svg code", { status: "live" }],
    ["binary-to-decimal", "Binary to Decimal", "Turn a binary number into a decimal one.", "n:Binary", "n:Decimal", "", "base 2, base 10, number systems, decimal to binary, bin to dec, hex, octal, two's complement, signed binary, bits", { workspace: "form", status: "live" }],
  ]),
  ...define("security", { workspace: "text", runtime: "browser" }, [
    ["caesar-cipher", "Caesar Cipher", "Shift the letters of a message to encode or decode it.", "t:Message", "t:Secret text", "", "encode, decode, shift cipher, rot13, encrypt, decrypt, cipher wheel, decoder, solver, brute force, secret code, secret message, cryptography", { status: "live" }],
  ]),
  ...define("social-media", { workspace: "form", runtime: "browser" }, [
    ["discord-timestamp-generator", "Discord Timestamp Generator", "Make a time that every reader sees in their own time zone.", "n:Date, time", "t:Code", "", "discord timestamp, discord time, unix timestamp, epoch, time zone, countdown, hammertime, t:R, event time", { status: "live" }],
    ["instagram-fonts", "Instagram Fonts", "Turn your bio or caption into styled letters you can paste.", "t:Text", "t:Styled text", "", "ig fonts, fancy text, bio font, font generator, insta bio, caption, cool letters, aesthetic text, small caps, bubble letters", { workspace: "text", status: "live" }],
  ]),
  ...define("marketing", { workspace: "form", runtime: "browser" }, [
    ["cpm-calculator", "CPM Calculator", "Work out cost per thousand views, budget or impressions.", "n:Cost, views", "n:CPM", "", "cost per mille, cost per thousand, impressions, ads, advertising, ad budget, cpc, ctr, rpm, vcpm, click rate, cost per click, compare offers", { status: "live" }],
  ]),
];
