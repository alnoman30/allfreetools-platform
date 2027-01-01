import type { ToolContent } from "./types";

const link = "Copy the link in the panel. It holds your numbers behind the # sign, and browsers do not send that part to a website. Anyone who gets the link can read them.";

/** What the pages for the house, the yard and the workshop say under the tool. */
export const homeContent: Record<string, ToolContent> = {
  "home-auto-diy/square-footage-calculator": {
    title: "Square Footage Calculator: Rooms, Walls and Yards",
    lead: "Type the sizes and see the area drawn to scale. Add up to eight areas, and leave out what you do not need.",
    explain: {
      title: "The square footage formula",
      lead: "Multiply the length by the width, both in feet. For inches, divide by 12 first: 6 inches are 0.5 feet.",
      formulas: [
        { from: "Length", by: "× width", to: "Square feet" },
        { from: "Square feet", by: "÷ 9", to: "Square yards" },
      ],
      second: "For carpet, which is often sold by the yard",
      examples: [
        { from: "10 × 12 ft", sum: "a bedroom", to: "120 sq ft" },
        { from: "12 ft 6 in × 10 ft", sum: "12.5 × 10", to: "125 sq ft" },
        { from: "12 ft across", sum: "a circle, 6 × 6 × 3.1416", to: "113.1 sq ft" },
        { from: "24 × 24 ft", sum: "a two-car garage", to: "576 sq ft" },
      ],
      method: {
        title: "A room in the shape of an L",
        lead: "Take the whole rectangle, and then take off the corner that is missing.",
        steps: [
          { title: "Measure the whole", body: "Use the longest wall in each direction, as if the corner were there.", sum: "20 × 14 = 280 sq ft" },
          { title: "Measure the corner", body: "This is the part that is not in the room.", sum: "8 × 6 = 48 sq ft" },
          { title: "Take it off", body: "What is left is your floor.", sum: "280 − 48 = 232 sq ft" },
        ],
      },
    },
    steps: [
      { title: "Choose a shape", body: "Rectangle, L-shape, circle, triangle or trapezoid. The drawing shows what each number means." },
      { title: "Type the sizes", body: "Feet and inches, or meters. Add more areas for other rooms, or leave out a closet or a window." },
      { title: "Plan what to buy", body: "Add something for cuts, and type what one box covers and what a square foot costs." },
    ],
    faqs: [
      { question: "How do I measure a room?", answer: "Measure from wall to wall, at the floor, in both directions. Old rooms are rarely exactly square, so measure each direction in two places and take the longer one." },
      { question: "What if my room is not a simple shape?", answer: "Cut it into simple ones. Add an area for each of them, and the page adds them up. For something in the middle that you do not cover, such as a kitchen island, add an area and turn on “Leave this area out”." },
      { question: "How much extra flooring should I buy?", answer: "About 10% for boards and tiles that run along the walls. For tiles laid diagonally, or a room with many corners, 15% is safer. Keep a few pieces for repairs." },
      { question: "How do I get the square feet of a wall?", answer: "Take the length of the wall and the height of the room. Then add the windows and doors as areas of their own, and leave them out." },
      { question: "How many square feet are in an acre?", answer: "An acre has 43,560 square feet. That is a little less than an American football field without its end zones, which has 48,000." },
      { question: "Is square footage the same as the size of a house?", answer: "Not quite. For the size of a house, only rooms that are finished and can be lived in usually count. Garages and unfinished basements are left out. Local rules differ." },
      { question: "How do I send the result to someone?", answer: link },
    ],
    about: [
      "The plan is drawn to scale, on squares of one foot. In a small room you can count them, and you get the same number as the calculator.",
      "Feet and inches are worked out exactly. One foot is 0.3048 meters, by definition and not rounded.",
    ],
  },
  "home-auto-diy/gravel-calculator": {
    title: "Gravel Calculator: Cubic Yards, Tons and Bags",
    lead: "Pick the stone, type the size, and see how many cubic yards, tons or bags to order.",
    explain: {
      title: "The gravel formula, by hand",
      lead: "Work in feet. Divide the depth in inches by 12, multiply all three sides, and divide by 27, because a cubic yard has 27 cubic feet.",
      formulas: [
        { from: "Length × width × depth", by: "÷ 27", to: "Cubic yards" },
        { from: "Cubic yards", by: "× 1.35", to: "Tons" },
      ],
      second: "The weight, for crushed stone",
      examples: [
        { from: "10 × 10 ft", sum: "2 in deep", to: "0.62 cu yd" },
        { from: "20 × 10 ft", sum: "3 in deep", to: "1.85 cu yd" },
        { from: "30 × 4 ft", sum: "3 in deep", to: "1.11 cu yd" },
        { from: "40 × 12 ft", sum: "4 in deep", to: "5.93 cu yd" },
      ],
      method: {
        title: "A path of 20 by 10 feet, 3 inches deep",
        lead: "Three short sums, and you can order.",
        steps: [
          { title: "Turn the depth into feet", body: "A foot has 12 inches.", sum: "3 ÷ 12 = 0.25 ft" },
          { title: "Find the volume", body: "Multiply all sides, and divide by 27.", sum: "20 × 10 × 0.25 ÷ 27 = 1.85 cu yd" },
          { title: "Find the weight", body: "Crushed stone has about 1.35 tons in a cubic yard.", sum: "1.85 × 1.35 = 2.5 tons" },
        ],
      },
    },
    steps: [
      { title: "Pick the material", body: "Each one has its own weight. If your seller gives you a number, type it in the panel." },
      { title: "Type the size and the depth", body: "A rectangle, a circle, or an area that you already know. The table below shows usual depths." },
      { title: "Order", body: "You get cubic yards, tons and bags. With a price, you also get the cost." },
    ],
    faqs: [
      { question: "How deep should gravel be?", answer: "Usually 2 to 3 inches in a flower bed and 2 to 4 inches on a path. The base under a patio is 4 to 6 inches, and a driveway 8 to 12 inches in layers." },
      { question: "How much does a cubic yard of gravel weigh?", answer: "Most kinds weigh between 1.3 and 1.7 US tons, or 2,600 to 3,400 pounds. Lava rock is much lighter, at about 0.7 tons. Wet stone weighs more than dry stone." },
      { question: "How much area does a cubic yard cover?", answer: "At 1 inch deep, 324 square feet. At 2 inches it is 162, at 3 inches 108, and at 4 inches 81." },
      { question: "Why is 25% added for crusher run?", answer: "It is made to be packed. Rolled firm, it takes up less room than on the truck, so you need more of it. Stone that is only raked into place needs no extra." },
      { question: "Is a ton here the same as a metric ton?", answer: "No. In feet and inches, the page uses the US ton of 2,000 pounds. If you switch to meters, it shows metric tons of 1,000 kilograms." },
      { question: "Should I buy bags or have it delivered?", answer: "A cubic yard is 54 bags of half a cubic foot. For more than about half a yard, loose stone is usually cheaper, but there is often a delivery fee and a smallest amount. Ask before you order." },
      { question: "How do I send the result to someone?", answer: link },
    ],
    about: [
      "The weights are round numbers from the ranges that sellers give. Your load can differ by a tenth or more, depending on the size of the stone and how wet it is.",
      "In the drawing, the depth is larger than in real life. At the true scale, three inches on a long path would be a thin line.",
    ],
  },
  "home-auto-diy/roofing-calculator": {
    title: "Roofing Calculator: Roof Area, Squares and Bundles",
    lead: "Type the size of the house, set the pitch, and see the shingles and everything else you need.",
    explain: {
      title: "The roof area formula, from the ground",
      lead: "Measure the house and add the overhang on both sides. Then multiply by a number for the slope, because a sloping roof is larger than the ground below it.",
      formulas: [
        { from: "Length × width", by: "× slope factor", to: "Roof area" },
        { from: "Roof area", by: "÷ 100 × 3", to: "Bundles" },
      ],
      second: "Shingles, before the extra for cuts",
      examples: [
        { from: "4 in 12", sum: "18.4°, factor", to: "1.054" },
        { from: "6 in 12", sum: "26.6°, factor", to: "1.118" },
        { from: "8 in 12", sum: "33.7°, factor", to: "1.202" },
        { from: "12 in 12", sum: "45°, factor", to: "1.414" },
      ],
      method: {
        title: "A house of 40 by 28 feet, 6 in 12",
        lead: "The roof sticks out 1 foot on every side.",
        steps: [
          { title: "Find the ground below the roof", body: "Add the overhang twice in each direction.", sum: "42 × 30 = 1,260 sq ft" },
          { title: "Multiply by the slope factor", body: "For 6 in 12 it is 1.118. This works for gable and hip roofs alike.", sum: "1,260 × 1.118 = 1,409 sq ft" },
          { title: "Count the bundles", body: "That is 14.09 squares. Add 10% for cuts, and take three bundles for each.", sum: "14.09 × 1.1 × 3 = 46.5, so 47" },
        ],
      },
    },
    steps: [
      { title: "Choose the kind of roof", body: "A gable has two slopes, a hip has four, and a shed has one. If you know the area, type that." },
      { title: "Type the house and set the pitch", body: "Measure the house from the ground. The drawing changes with your numbers, and you can turn it." },
      { title: "Take the list with you", body: "Shingles, underlayment, nails, ridge caps, starter strip and drip edge are worked out below." },
    ],
    faqs: [
      { question: "How do I find the pitch of my roof?", answer: "Hold a level against the roof or a rafter and mark 12 inches on it. At that mark, measure straight down to the roof. If it is 6 inches, the pitch is 6 in 12. You can do this in the attic, too, and you do not have to climb on the roof." },
      { question: "What is a square of roofing?", answer: "It is 100 square feet of roof. Shingles are priced by the square and packed in bundles, usually three for each square." },
      { question: "How much extra should I add?", answer: "10% is common for a plain gable roof. A hip roof has more cuts, so this page starts at 15%. With many valleys and dormers, take 20%." },
      { question: "Does it work for a house with several roofs?", answer: "Work out each part on its own and add the numbers. Valleys and dormers are not in the drawing, so add more for cuts." },
      { question: "Can I put shingles on a flat roof?", answer: "Asphalt shingles need a pitch of at least 2 in 12. From 2 in 12 up to 4 in 12, US building codes ask for two layers of underlayment. Your town may have other rules." },
      { question: "Is this enough to order the material?", answer: "It is a good estimate to plan with and to compare offers. Before you order, have the roof measured. Chimneys, valleys and old damage change the numbers." },
      { question: "How do I send the result to someone?", answer: link },
    ],
    about: [
      "For roofs with the same pitch on all sides, a gable and a hip on the same house have the same area. What differs is the edges, the ridge and the cuts.",
      "The list counts one layer of No. 15 felt with 4 squares for each roll, 2 pounds of nails for each square, and drip edge in pieces of 10 feet.",
    ],
  },
  "home-auto-diy/board-foot-calculator": {
    title: "Board Foot Calculator: Lumber Volume, Cost and Weight",
    lead: "List your boards and get the board feet, the price and the weight of the whole pile.",
    explain: {
      title: "The board foot formula",
      lead: "A board foot is a piece of wood 1 foot long, 12 inches wide and 1 inch thick. Thickness and width go in inches, and the length in feet.",
      formulas: [
        { from: "Thickness × width × length", by: "÷ 12", to: "Board feet" },
        { from: "Board feet", by: "÷ 12", to: "Cubic feet" },
      ],
      second: "The volume of the wood",
      examples: [
        { from: "1 × 6 × 8", sum: "÷ 12", to: "4 bd ft" },
        { from: "5/4 × 6 × 8", sum: "1.25 × 6 × 8 ÷ 12", to: "5 bd ft" },
        { from: "2 × 4 × 8", sum: "÷ 12", to: "5.33 bd ft" },
        { from: "2 × 10 × 12", sum: "÷ 12", to: "20 bd ft" },
      ],
      method: {
        title: "Six boards of 8/4 walnut",
        lead: "Each is 7 inches wide and 9 feet long. The thickness 8/4 is said “eight quarter”.",
        steps: [
          { title: "Turn quarters into inches", body: "Divide the first number by 4.", sum: "8 ÷ 4 = 2 in" },
          { title: "Work out one board", body: "Inches times inches times feet, divided by 12.", sum: "2 × 7 × 9 ÷ 12 = 10.5 bd ft" },
          { title: "Multiply by the number", body: "Then add 20% to 30% for knots and cuts, if the wood is rough.", sum: "10.5 × 6 = 63 bd ft" },
        ],
      },
    },
    steps: [
      { title: "Type the first board", body: "How many, how thick, how wide and how long. Quarters such as 5/4 and fractions such as 1 3/4 work, too." },
      { title: "Add the other sizes", body: "Up to twelve lines. Tap a usual size below to add it." },
      { title: "Add the price", body: "Type what a board foot costs, choose the wood for its weight, and add something for waste." },
    ],
    faqs: [
      { question: "What does 4/4 or 8/4 mean?", answer: "It is the thickness in quarters of an inch, before the board is planed. 4/4 is 1 inch, 5/4 is 1 1/4 inches, and 8/4 is 2 inches." },
      { question: "Which thickness do I use for a planed board?", answer: "The one it had when it was rough, because that is what you pay for. A 4/4 board that was planed to 13/16 of an inch still counts as 1 inch." },
      { question: "Why does a board of 3/4 inch count as 1 inch?", answer: "Lumberyards count everything under 1 inch as 1 inch. If you only want to know the volume of the wood, turn off “Count under 1 inch as 1 inch” in the panel." },
      { question: "What about a 2×4, which is really 1 1/2 by 3 1/2 inches?", answer: "For board feet you use its name, so 2 and 4. An 8-foot 2×4 has 5.33 board feet. The weight on this page is then a little too high, because the board is smaller than its name." },
      { question: "Is a board foot the same as a linear foot?", answer: "No. A linear foot is only a length, however wide the board is. A board foot is a volume, so a wide or thick board has more of them for each foot." },
      { question: "Why does my seller get another number?", answer: "Many round. By the rules for hardwood in the US, a length is rounded down to full feet, and the result of a board to a whole number. This page counts what you type." },
      { question: "How do I send the list to someone?", answer: link },
    ],
    about: [
      "The weights are for dry wood, at about 12% moisture. Fresh wood from the saw can weigh half as much again or more.",
      "The board foot is used in the United States and Canada. Most other countries sell wood by the cubic meter, which has about 424 board feet.",
    ],
  },
};
