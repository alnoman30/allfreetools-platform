import type { PageSections } from "../types";

export const healthSections: Record<string, PageSections> = {
  "health-fitness/tdee-calculator": {
    intro:
      "Your body uses energy all day, even while you sleep. This free TDEE calculator estimates how many calories that is: first at rest, and then with the way you move. It uses the formula by Mifflin and St Jeor, and a better one if you know your body fat. Choose if you want to stay, lose or gain slowly, and it splits the calories into protein, carbs and fat.",
    how: ["How to calculate your TDEE in three steps", "Work out what your body uses at rest, and multiply it by how much you move: 1.2 for a day at a desk, up to 1.9 for hard training."],
    features: ["Features of our free TDEE calculator", "A number to start from, and what to do with it."],
    why: {
      title: "Benefits of knowing your TDEE",
      points: [
        ["A place to start", "without it, every plan for your weight is a guess."],
        ["It explains a lot", "why two people who eat the same do not weigh the same."],
        ["Small steps are enough", "you see that a change of 250 calories already counts."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Rest and movement apart", "you see how much your body needs before you do anything."],
        ["Pounds or kilograms", "and feet or centimeters."],
        ["Slow goals only", "no crash diets, and nothing below 1,200 calories."],
        ["Private", "your weight and age are not saved and not sent."],
      ],
    },
    uses: {
      title: "When to work out your TDEE",
      lead: "What to choose, and how to check it.",
      items: [
        ["walk", "Keeping your weight", "Choose the level of an average week. Weigh yourself for three weeks, and change the number by 100 or 200 if your weight moves."],
        ["gym", "A new training plan", "Going from no sport to three times a week is a new level. Work it out again after the first month."],
        ["work", "A new job", "From a shop floor to a desk, you can use several hundred calories less a day. Type it, and see how many."],
        ["food", "Planning what to eat", "Take the calories of the day to the [Macro Calculator](health-fitness/macro-calculator), which shows the grams for each meal."],
      ],
    },
    close: {
      title: "Find your number",
      text: "Type your age, height and weight at the top of this page and choose how much you move. It is free and takes half a minute. It is an estimate for healthy adults, so with an illness or in a pregnancy, ask your doctor.",
      button: "Calculate your TDEE",
    },
  },
  "health-fitness/macro-calculator": {
    intro:
      "Protein, carbs and fat are the three parts of food that give you energy. This free macro calculator turns the calories of your day into grams of each, and then into grams for every meal. You see them as a plate. Take a ready split, such as more protein, or drag the dots on the plate until it fits the way you like to eat. If a part is outside the usual range, the page tells you.",
    how: ["How to calculate your macros in three steps", "Take the part of your calories and divide it by 4 for protein and carbs, or by 9 for fat. 30% of 2,000 calories as protein is 150 grams."],
    features: ["Features of our free macro calculator", "From percent on paper to grams on your plate."],
    why: {
      title: "Benefits of knowing your macros",
      points: [
        ["Labels make sense", "you see if 12 grams of protein is a lot or a little."],
        ["Meals that fill you", "protein keeps most people full for longer."],
        ["Room for what you like", "no food is forbidden, and you only look at the balance."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["A plate you can change", "drag the dots, and the grams follow."],
        ["For each meal", "say how often you eat, from one to eight times."],
        ["Shows the usual range", "the one that the National Academies advise for adults."],
        ["Easy to take with you", "copy the grams for your list or your app."],
      ],
    },
    uses: {
      title: "Macros for everyday eating",
      lead: "Which split to take, and what to watch.",
      items: [
        ["food", "Cooking for the week", "Take Balanced, and look at the grams for one meal. Two or three days that are about right are better than one perfect day."],
        ["gym", "Building strength", "Choose More protein, and share it among all your meals."],
        ["walk", "Running and cycling", "Endurance has more carbs, because long training uses them. Put more of them before and after the long run."],
        ["shopping", "Reading labels", "Compare the grams in a pack with the grams for your meal. Look at the size of a serving first, since it is often small."],
      ],
    },
    close: {
      title: "Cut your plate",
      text: "Type your calories at the top of this page and move the dots. If you do not know the calories, the TDEE Calculator finds them first. It is free, and with diabetes or a kidney disease, please talk to your doctor before you change much.",
      button: "Calculate your macros",
    },
  },
  "health-fitness/water-intake-calculator": {
    intro:
      "Eight glasses a day is easy to remember, but there is no study behind that number. This free water intake calculator gives you an amount for your own weight, your exercise and the weather, in ounces or liters and in glasses of your size. Then it helps you to get there: tap a glass when it is empty, and the large one fills up. Tomorrow it starts again.",
    how: ["How to find out how much water to drink in three steps", "Take half an ounce for each pound you weigh, and add 24 ounces for each hour of exercise. At 150 pounds, that is 75 ounces on a quiet day."],
    features: ["Features of our free water intake calculator", "An amount for you, and a way to keep track of it."],
    why: {
      title: "Benefits of keeping an eye on it",
      points: [
        ["Days run away", "in a busy week it is easy to drink nothing until noon."],
        ["Heat changes things", "a hot day or a long run needs more than you think."],
        ["Not too much either", "you also see how much is too much in an hour."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Your own glass", "set its size, and count in glasses and not in ounces."],
        ["Shows where it comes from", "weight, exercise and weather, line by line."],
        ["Remembers today", "in this browser, until midnight."],
        ["Honest numbers", "a rule of thumb, next to what healthy people really drink."],
      ],
    },
    uses: {
      title: "Drinking enough on everyday days",
      lead: "What to type, and what helps.",
      items: [
        ["laptop", "At the desk", "Set the size of your bottle as the glass. One before lunch and one after is easy to remember."],
        ["walk", "On a training day", "Type the minutes you exercise. Drink some of it before you start, and not everything at the end."],
        ["sun", "In the summer", "Switch on the hot day. Water with a meal also gives back some of the salt that you sweat out."],
        ["travel", "On a trip", "On a long flight the air is dry. Buy a bottle after security and tick it off on your phone."],
      ],
    },
    close: {
      title: "Fill your first glass",
      text: "Type your weight at the top of this page and see your amount for today. It is free, and nothing is sent to us. With a heart or kidney disease, your doctor sets the amount and not this page.",
      button: "Calculate your water",
    },
  },
  "health-fitness/one-rep-max-calculator": {
    intro:
      "How much could you lift once, if you had to? You do not have to try it. This free one rep max calculator works it out from a weight that you lifted a few times, with six known formulas and their average. A table shows what 90, 80 or 70 percent of it is, and for each line you see the bar with the plates to load on each side. In pounds or in kilograms.",
    how: ["How to calculate your one rep max in three steps", "Multiply the weight by the reps, divide by 30, and add the weight. 185 pounds for 5 reps gives about 216 pounds."],
    features: ["Features of our free one rep max calculator", "From one good set to a whole plan."],
    why: {
      title: "Benefits of an estimate",
      points: [
        ["Easier on your joints", "a set of five is safer than a single try at your limit."],
        ["Plans need it", "“five reps with 80%” means nothing without a maximum."],
        ["You see progress", "100 pounds eight times can be more than 110 pounds four times."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Six formulas", "you see each of them, and how far they are apart."],
        ["Plates for each side", "no adding in your head between two sets."],
        ["Weights you can load", "rounded to steps of 5 pounds or 2.5 kilograms."],
        ["A link to send", "your coach sees the same numbers."],
      ],
    },
    uses: {
      title: "One rep max in everyday training",
      lead: "What to type, and what to take from it.",
      items: [
        ["gym", "Starting a plan", "Do a set of three to six with good form, and type it. Plan with a little less than the result for the first week."],
        ["chart", "Checking your progress", "Take the same lift every four to six weeks, on a day when you are rested, and compare."],
        ["person", "Training alone", "Stay with the estimate, and use the safety bars. Nobody has to find a real maximum without help."],
        ["people", "Coaching others", "Type the best set of each person and send the link. Beginners should learn the movement first."],
      ],
    },
    close: {
      title: "Work out your maximum",
      text: "Type your last good set at the top of this page. The table and the plates are ready at once. It is free, and a real test should only be done warmed up, with someone next to you.",
      button: "Calculate your max",
    },
  },
  "health-fitness/sleep-calculator": {
    intro:
      "If the alarm rings in the middle of deep sleep, the morning is hard. This free sleep calculator counts in full sleep cycles of about 90 minutes. Say when you have to get up, and it shows the times to go to bed. Or tell it that you are going now, and it shows when to wake up. A check mark stands next to the times that give you enough hours for your age.",
    how: ["How to calculate your bedtime in three steps", "Count back from the time you get up: five cycles of 90 minutes and 15 minutes to fall asleep. For 7:00 AM, that is 11:15 PM."],
    features: ["Features of our free sleep calculator", "Good times to go to bed, and why they are good."],
    why: {
      title: "Benefits of a fixed bedtime",
      points: [
        ["Mornings get easier", "your body likes the same time every day."],
        ["You see what is missing", "six hours look fine until you count a whole week."],
        ["Fewer late decisions", "“one more episode” has a clear answer."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Both ways", "from the alarm back, or from now on."],
        ["For your age", "children and teenagers need more, and it knows that."],
        ["Shows the night", "a curve with light sleep, deep sleep and dreams."],
        ["Your own cycle", "if yours is shorter or longer than 90 minutes, change it."],
      ],
    },
    uses: {
      title: "Better nights in everyday life",
      lead: "What to type, and when to start.",
      items: [
        ["work", "A normal working day", "Type the time of your alarm. Choose the earliest time with a check mark that you can really keep."],
        ["school", "Children on a school night", "Choose 6 to 12 years. They need 9 to 12 hours, so for 7:00 AM the light goes out at about 8:15 PM."],
        ["travel", "An early flight", "Count back tonight, and not tomorrow. If only four cycles are left, lay out your clothes before you go to bed."],
        ["night", "Shift work", "Type the time when you come home and want to sleep. Keep the room dark, because daylight shortens the sleep."],
      ],
    },
    close: {
      title: "When do you get up tomorrow?",
      text: "Type the time at the top of this page, and pick one of the bedtimes. It is free and saves nothing. If you sleep badly for weeks, or are tired after enough hours, see a doctor.",
      button: "Find your bedtime",
    },
  },
  "health-fitness/period-calculator": {
    intro:
      "When will it come: before the vacation, or in the middle of it? This free period calculator takes the first day of your last period and the length of your cycle, and shows the next ones in a calendar. If your cycle changes, it shows a span of days and not one date that pretends to be sure. And it is private: your dates are not saved, not even on your own device.",
    how: ["How to calculate your next period in three steps", "Take the first day of your last period and add the length of your cycle. With 28 days, a period that began on March 3 is followed by one on March 31."],
    features: ["Features of our free period calculator", "A calendar for you, and for nobody else."],
    why: {
      title: "Benefits of knowing the date",
      points: [
        ["Fewer surprises", "you have what you need in your bag."],
        ["Plans get easier", "trips, sport and busy weeks can be moved a little."],
        ["Good for the doctor", "the first question is often the date of the last one."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Nothing is saved", "no app, no account, and no record of your cycle."],
        ["Made for real cycles", "choose “It varies”, and set the shortest and the longest."],
        ["Several months", "the next periods are marked in a calendar."],
        ["Plain words", "it also says when a change is a reason to see a doctor."],
      ],
    },
    uses: {
      title: "When the calendar helps",
      lead: "What to type, and what to keep in mind.",
      items: [
        ["luggage", "Before a trip", "Look at the month of the trip. The further away it is, the less sure the date, so pack for both."],
        ["walk", "Sport and races", "Some people feel stronger in some weeks than in others. Write it down for three months before you plan with it."],
        ["health", "An appointment", "Know the first day of your last period and the usual length. Mention it if the cycle has changed."],
        ["school", "The first years", "Cycles often change a lot at the beginning. Use “It varies”, and do not worry about a few days."],
      ],
    },
    close: {
      title: "See your next dates",
      text: "Choose the first day of your last period at the top of this page. It is free, and the dates are gone when you close it. Please do not use it as birth control, because the days are never sure.",
      button: "Calculate the next period",
    },
  },
  "health-fitness/ovulation-calculator": {
    intro:
      "There are only about six days in each cycle when a pregnancy can begin. This free ovulation calculator shows you which ones they probably are, drawn as a ring with one dot for each day. It also tells you when a test makes sense and when a baby would be due. If your cycle changes from month to month, the days are spread wider. Your dates are not saved and not sent.",
    how: ["How to calculate your fertile days in three steps", "Ovulation is about 14 days before the next period. Add the five days before it, and you have the fertile days. In a cycle of 28 days, ovulation is around day 14."],
    features: ["Features of our free ovulation calculator", "The days that matter, with what we can and cannot know."],
    why: {
      title: "Benefits of knowing the days",
      points: [
        ["Better timing", "the two or three days before ovulation are the best."],
        ["Less waiting", "you know from which day a test can give an answer."],
        ["Easier talks", "with your partner, and with your doctor."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["One ring for the cycle", "the stronger the yellow, the more fertile the day."],
        ["Works if it varies", "type the shortest and the longest cycle."],
        ["Test day and due date", "both are worked out with it."],
        ["Private", "your dates are gone when you close the page."],
      ],
    },
    uses: {
      title: "When the fertile days help",
      lead: "What to do with them, and what else to look at.",
      items: [
        ["heart", "Trying for a baby", "Do not wait for the one day. Every day or every other day in the fertile days is enough."],
        ["calendar", "Planning with two jobs", "Look at the next months together. If one of you travels, it is good to know it early."],
        ["baby", "After a positive test", "The due date here is an estimate. Your doctor or midwife will set it with an ultrasound."],
        ["health", "If it takes longer", "See a doctor after a year, or after six months from the age of 35. Bring the dates of your last cycles."],
      ],
    },
    close: {
      title: "See your fertile days",
      text: "Choose the first day of your last period at the top of this page and set your cycle. It is free and private. It is not birth control, and ovulation tests tell you more about this month.",
      button: "Show the days",
    },
  },
  "health-fitness/reaction-time-test": {
    intro:
      "The box turns yellow, and you click. How long did it take? This free reaction time test measures it in milliseconds over five rounds, and shows each round and your average. The wait is different every time, so you cannot guess, and a click that comes too early does not count. Your best average is kept in this browser, and you can try to beat it or hand over to a friend.",
    how: ["How to test your reaction time in three steps", "Click to start, wait for yellow, and click as fast as you can. After five rounds you see your average. About 231 milliseconds is normal."],
    features: ["Features of our free reaction time test", "One minute, five rounds and a clear result."],
    why: {
      title: "Benefits of a short test",
      points: [
        ["Shows how awake you are", "after a bad night the number is often higher."],
        ["A fair contest", "nobody can talk their way to a good result."],
        ["Good for the class", "everyone gets a number, and you can make a chart from it."],
      ],
    },
    here: {
      title: "Benefits of using this test",
      points: [
        ["Exact start", "the clock begins with the picture in which the color changes."],
        ["Guesses do not count", "clicks before the color start the round again."],
        ["Mouse, key or finger", "use what you have, and stay with it."],
        ["Honest about delays", "it tells you that your screen and mouse need time too."],
      ],
    },
    uses: {
      title: "Reaction tests for everyday fun",
      lead: "How to play, and how to compare.",
      items: [
        ["game", "Before a game", "Do five rounds to warm up. Take a mouse with a cable, if you have one, because it is often a little faster."],
        ["people", "Against friends", "All on the same device, one after the other. The best average of five counts, and not the best single click."],
        ["school", "A science lesson", "Test the class before and after lunch. Write down the averages, and talk about why they differ."],
        ["chart", "Following yourself", "Same time, same device, once a day for two weeks. Single days jump, and the average tells you more."],
      ],
    },
    close: {
      title: "Ready? Wait for yellow",
      text: "Click the box at the top of this page and watch it closely. Five rounds take less than a minute. It is free, and it is a game: it cannot tell you if you are fit to drive.",
      button: "Start the test",
    },
  },
};
