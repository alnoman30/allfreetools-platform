import type { PageSections } from "../types";

export const homeSections: Record<string, PageSections> = {
  "home-auto-diy/square-footage-calculator": {
    intro:
      "How many square feet is the room, and how much flooring do you have to buy? This free square footage calculator works it out for rooms, walls, yards and odd shapes, and draws the area to scale while you type. Add up to eight areas, leave out a closet or a window, and include something for cuts. With the price of a square foot, you also see what it will cost.",
    how: ["How to calculate square footage in three steps", "Multiply the length by the width, both in feet. A room of 12 by 15 feet has 180 square feet. Cut other shapes into simple ones and add them up."],
    features: ["Features of our free square footage calculator", "From the tape measure to the shopping list."],
    why: {
      title: "Benefits of knowing the area",
      points: [
        ["Buy once", "too little means a second trip, and the new boxes may have a slightly different color."],
        ["Compare offers", "floors, paint and work are priced by the square foot."],
        ["Check a listing", "the size of an apartment or a yard is quickly measured and worked out again."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Five shapes", "rectangle, L-shape, circle, triangle and trapezoid."],
        ["A plan to scale", "a wrong number shows at once, because the picture looks odd."],
        ["Feet and inches or meters", "type what stands on your tape."],
        ["Boxes and cost", "say what one box covers, and it tells you how many to buy."],
      ],
    },
    uses: {
      title: "Square footage for everyday projects",
      lead: "What to measure, and how much to add for cuts.",
      items: [
        ["home", "New floors", "Measure from wall to wall in two places. Add 10% for boards, and 15% for tiles laid diagonally."],
        ["paint", "Painting walls", "Take the length of all walls times the height. Add the windows and doors as areas of their own, and leave them out."],
        ["garden", "Lawn and seed", "Cut the yard into rectangles and circles. A bag of seed says how many square feet it covers."],
        ["building", "Renting or buying", "Work out each room and add them up. Only finished rooms usually count, so leave out the garage."],
      ],
    },
    close: {
      title: "Measure your room now",
      text: "Type the length and the width at the top of this page and watch the plan appear. Add the next room, and send the result as a link. It is free, without an account.",
      button: "Calculate the area",
    },
  },
  "home-auto-diy/gravel-calculator": {
    intro:
      "Two yards or five? Order too little, and you pay for delivery twice. This free gravel calculator takes the size and the depth of your path, bed or driveway and tells you how many cubic yards, tons or bags to order. Choose the stone first, since each kind has its own weight, and add a price to see the cost. The drawing shows what you are building.",
    how: ["How to calculate gravel in three steps", "Multiply length, width and depth in feet, and divide by 27 to get cubic yards. A path of 20 by 10 feet, 3 inches deep, needs about 1.85 cubic yards."],
    features: ["Features of our free gravel calculator", "The right amount, in the unit your seller uses."],
    why: {
      title: "Benefits of working it out first",
      points: [
        ["One delivery", "a second load costs the trip again."],
        ["No pile left over", "stone is hard to give back and heavy to move."],
        ["You can compare", "one seller quotes by the ton, and another one by the yard."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Each stone has its weight", "lava rock is only about half as heavy as crushed stone."],
        ["Yards, tons and bags", "all three at once, for the truck or for your own car."],
        ["Room for packing", "crusher run is rolled firm, so 25% is added to it."],
        ["Usual depths", "a table tells you what is common for beds, paths and driveways."],
      ],
    },
    uses: {
      title: "Gravel for everyday projects",
      lead: "How deep it should be, and what to take.",
      items: [
        ["garden", "Flower beds", "2 to 3 inches are enough. Put weed fabric under the stone, so that fewer weeds grow through it."],
        ["walk", "Garden paths", "2 to 4 inches of pea gravel or crushed stone, with an edge on both sides. Round stones roll, so crushed ones are easier for a bike or a stroller."],
        ["car", "Driveways", "8 to 12 inches in layers: coarse stone below, finer stone on top. Work out each layer on its own."],
        ["hammer", "Under a patio or shed", "4 to 6 inches of crusher run, packed in layers. For the size of the patio, see the [Square Footage Calculator](home-auto-diy/square-footage-calculator)."],
      ],
    },
    close: {
      title: "Find out how much to order",
      text: "Pick the stone at the top of this page, type the size and the depth, and call your seller with the right number. It is free, and the link keeps your project for later.",
      button: "Calculate gravel",
    },
  },
  "home-auto-diy/roofing-calculator": {
    intro:
      "You do not have to climb on a roof to know how large it is. This free roofing calculator takes the size of the house from the ground and the pitch, and works out the roof area, the squares and the bundles of shingles. It also lists underlayment, nails, ridge caps, starter strip and drip edge. The roof is drawn with your numbers, and you can turn it to look at every side.",
    how: ["How to calculate roofing in three steps", "Add the overhang to the house, multiply length and width, and then multiply by a number for the slope. At 6 in 12 that number is about 1.118."],
    features: ["Features of our free roofing calculator", "From the size of the house to a list for the store."],
    why: {
      title: "Benefits of your own estimate",
      points: [
        ["You understand offers", "two roofers should come to about the same number of squares."],
        ["Safer", "you measure on the ground and stay there."],
        ["You can plan the cost", "shingles are only a part, and the small things add up."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Three kinds of roof", "gable, hip and shed, or an area that you already know."],
        ["A roof you can turn", "it changes with the pitch, so you see if it looks like yours."],
        ["More than shingles", "underlayment, nails, caps and edges are counted too."],
        ["Extra for cuts", "more for a hip roof than for a gable, and you can change it."],
      ],
    },
    uses: {
      title: "When to work out a roof",
      lead: "What to type for each, and what to ask.",
      items: [
        ["home", "Before you call a roofer", "Type the house and the pitch, and write down the squares. Ask each company how many it has counted."],
        ["repair", "A garage or a shed", "Measure the building, set the pitch and take the list to the store. Buy one bundle more and keep it for later repairs."],
        ["sum", "Comparing materials", "Work out the squares once. Then multiply them by the price of asphalt, metal or wood per square."],
        ["building", "An addition", "Type only the new part. Where it meets the old roof there is a valley, so add more for cuts."],
      ],
    },
    close: {
      title: "Work out your roof now",
      text: "Type the length and the width of the house at the top of this page and set the pitch. The roof and the list follow. It is a free estimate to plan with. Before you order, have the roof measured.",
      button: "Calculate a roof",
    },
  },
  "home-auto-diy/board-foot-calculator": {
    intro:
      "Hardwood is sold by the board foot, and a pile of boards in different sizes is not easy to add up. This free board foot calculator does it line by line: how many, how thick, how wide, how long. It reads 5/4 and 1 3/4 as they are written, counts thin boards the way lumberyards do, and adds the price and the weight of the whole pile.",
    how: ["How to calculate board feet in three steps", "Multiply the thickness and the width in inches by the length in feet, and divide by 12. A board of 2 by 7 inches and 9 feet has 10.5 board feet."],
    features: ["Features of our free board foot calculator", "For one board, or for everything on the truck."],
    why: {
      title: "Benefits of knowing the board feet",
      points: [
        ["Prices make sense", "a wide board and a narrow one can be compared."],
        ["No surprise at the register", "you know the sum before the saw starts."],
        ["Your car survives", "a pile of oak is heavier than it looks."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Up to twelve sizes", "one line for each, with one total."],
        ["Quarters and fractions", "8/4 and 1 3/4 are typed as they are said."],
        ["Like the lumberyard", "under 1 inch counts as 1 inch, and you can switch that off."],
        ["Weight by kind of wood", "choose yours, and see what the dry boards weigh."],
      ],
    },
    uses: {
      title: "Board feet for everyday projects",
      lead: "How much to buy, and what to add.",
      items: [
        ["hammer", "A table or a shelf", "List the parts with their rough thickness, and add 20 to 30% for knots and cuts. Few boards are good from end to end."],
        ["shop", "At the lumberyard", "Measure a board, type it on your phone, and see the price before you carry it out."],
        ["delivery", "Getting it home", "Compare the weight with what your car may carry. The number is on the sticker in the door, and the people in the car count too."],
        ["price", "Selling your own wood", "Count the pile, type your price, and send the link to the buyer. Both of you see the same list."],
      ],
    },
    close: {
      title: "Add up your boards",
      text: "Type the first board at the top of this page, and add the next sizes below it. The board feet, the price and the weight grow along. Free, and made for a phone in the lumberyard.",
      button: "Calculate board feet",
    },
  },
};
