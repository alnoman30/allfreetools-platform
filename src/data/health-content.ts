import type { ToolContent } from "./types";

const link = "Copy the link in the panel. It holds your numbers behind the # sign, and browsers do not send that part to a website. Anyone who gets the link can read them.";
const local = "No. Everything is worked out in your browser, and nothing is sent to us.";
const cycleLocal = "No, neither here nor on your phone. The dates are worked out in your browser and are gone when you close the page. That is also why this page makes no link with your dates in it.";

/** What the pages of Health & Fitness say under the tool. */
export const healthContent: Record<string, ToolContent> = {
  "health-fitness/tdee-calculator": {
    title: "TDEE Calculator: Calories You Use in a Day",
    lead: "Find out how many calories your body uses, at rest and moving, and what to eat to stay, lose or gain.",
    explain: {
      title: "The TDEE formula, by hand",
      lead: "First find what your body uses at rest. For men, add 5 at the end. For women, take off 161. Then multiply it by how much you move.",
      formulas: [
        { from: "10 × kg + 6.25 × cm − 5 × age", by: "+ 5 or − 161", to: "Calories at rest" },
        { from: "Calories at rest", by: "× activity", to: "Calories a day" },
      ],
      second: "Activity goes from 1.2 to 1.9",
      examples: [
        { from: "Sitting", sum: "desk work, little exercise", to: "× 1.2" },
        { from: "Light", sum: "exercise 1 to 3 days a week", to: "× 1.375" },
        { from: "Medium", sum: "exercise 3 to 5 days a week", to: "× 1.55" },
        { from: "Active", sum: "hard exercise 6 or 7 days", to: "× 1.725" },
      ],
      method: {
        title: "An example",
        lead: "A woman of 35 years, 150 pounds and 5 feet 5, who goes for a run twice a week.",
        steps: [
          { title: "Turn it into kg and cm", body: "Pounds × 0.4536, and inches × 2.54.", sum: "68 kg and 165 cm" },
          { title: "Work out the calories at rest", body: "With the formula for women.", sum: "680 + 1,032 − 175 − 161 = 1,376" },
          { title: "Add her activity", body: "Light, so times 1.375.", sum: "1,376 × 1.375 = 1,892" },
        ],
      },
    },
    steps: [
      { title: "Type your numbers", body: "Sex, age, height and weight, in pounds or kilograms." },
      { title: "Choose how much you move", body: "Take an average week, not your best one. Most people with a desk job are at the first or the second level." },
      { title: "Choose a goal", body: "Stay, lose or gain slowly. One tap splits the calories into protein, carbs and fat." },
    ],
    faqs: [
      { question: "What is TDEE?", answer: "Total daily energy expenditure: all the calories your body uses in a day: for breathing, warmth, digestion, moving and sport. If you eat about as much, your weight stays the same." },
      { question: "What is the difference between BMR and TDEE?", answer: "BMR is what you use if you lie in bed all day. TDEE has your activity in it, so it is always higher. For most people, rest is by far the larger part." },
      { question: "Which formula do you use?", answer: "The one by Mifflin and St Jeor from 1990, which dietitians use a lot. If you type your body fat, we switch to Katch and McArdle, which counts muscle and not only weight." },
      { question: "How right is the number?", answer: "It is an average for people like you. You can be 10% above or below it. Watch your weight for three weeks. If it moves although you eat this much, change the number by 100 or 200." },
      { question: "How many calories should I eat to lose weight?", answer: "The National Heart, Lung, and Blood Institute says that 500 to 750 calories less a day lead to about 1 to 1½ pounds a week. We show 250 and 500 less, because slower is easier to keep up." },
      { question: "Why do you not show less than 1,200 calories?", answer: "Because eating that little needs a doctor. The same institute names 1,200 to 1,500 calories for most women who want to lose weight, and 1,500 to 1,800 for men." },
      { question: "Can children or pregnant women use it?", answer: "No. The formula was made for adults from 19 to 78 years. Children grow, and a pregnancy needs more, so please ask a doctor or midwife." },
      { question: "Is anything saved or sent?", answer: `${local} To keep the result, copy its link. Your numbers are in it, so only share it with people who may know them.` },
    ],
    about: [
      "The formula is from a study with 498 healthy adults, printed in the American Journal of Clinical Nutrition in 1990. The levels of activity are the usual ones, from 1.2 to 1.9.",
      "A calculator cannot see your health. If you are ill, take medicine that changes your weight, or feel that food takes up too much of your thoughts, a doctor or dietitian helps more than a number.",
    ],
  },
  "health-fitness/macro-calculator": {
    title: "Macro Calculator: Protein, Carbs and Fat",
    lead: "Cut the plate your way and see the grams of protein, carbs and fat for a day and for each meal.",
    steps: [
      { title: "Type your calories", body: "The number for one day. If you do not know it, the TDEE Calculator finds it for you." },
      { title: "Choose a split", body: "Take a ready one, or drag the white dots on the plate until it fits." },
      { title: "Take the grams with you", body: "See them for the day and for each meal, and copy them for your shopping list or app." },
    ],
    faqs: [
      { question: "What are macros?", answer: "Protein, carbs and fat, the three parts of food that give you energy. Protein and carbs have 4 calories in a gram and fat has 9." },
      { question: "What is a good split?", answer: "For adults, the National Academies advise 45 to 65% carbs, 10 to 35% protein and 20 to 35% fat. Inside these ranges, take what you like to eat and can keep up." },
      { question: "How do I turn percent into grams?", answer: "Take that part of your calories and divide it by the calories in a gram. 30% of 2,000 are 600 calories. As protein, that is 600 ÷ 4 = 150 grams." },
      { question: "How much protein do I need?", answer: "At least 0.8 grams for each kilogram you weigh, about 0.36 grams for a pound. People who train hard often eat more, between 1.2 and 2 grams for a kilogram." },
      { question: "Do I have to hit the numbers every day?", answer: "No. Your body does not count in days. If a week is about right, that is enough." },
      { question: "Are low carb splits healthy?", answer: "Many people do well with them, but “Lower carb” is below the usual range, and the page says so. With diabetes, a kidney disease or a pregnancy, ask a doctor first." },
      { question: "How do I send the result to someone?", answer: link },
    ],
    about: [
      "Food labels use the same numbers: 4, 4 and 9 calories. Alcohol has 7 calories in a gram and is none of the three, and fiber has fewer than 4. So the sum on a label can be a little off.",
    ],
  },
  "health-fitness/water-intake-calculator": {
    title: "Water Intake Calculator: How Much to Drink",
    lead: "Get an amount for your weight, your exercise and the weather, and tick off each glass.",
    steps: [
      { title: "Type your weight", body: "Then say how long you exercise today and if it is hot." },
      { title: "See your amount", body: "In ounces or liters, and in glasses of your own size." },
      { title: "Tick off your glasses", body: "Tap a glass when it is empty, and the large one fills up. Tomorrow it starts again." },
    ],
    faqs: [
      { question: "How much water should I drink a day?", answer: "There is no number that is right for everyone. The National Academies found that healthy women drink about 9 cups a day and men about 13, with all drinks together. Food adds about a fifth more." },
      { question: "How do you work it out?", answer: "Half an ounce for each pound you weigh, and 24 ounces for each hour of exercise. We add 16 ounces on a hot day, 8 in a pregnancy and 32 while breastfeeding. It is a rule of thumb, not a medical number." },
      { question: "Is it true that everyone needs eight glasses?", answer: "No. Eight glasses of 8 ounces are easy to remember, but there is no study behind that number. For most healthy people, thirst is a good guide." },
      { question: "Do coffee and tea count?", answer: "Yes. Coffee, tea, milk and juice all count. Water is the better choice for most of it, because it has no sugar and costs next to nothing." },
      { question: "How do I know if I drink enough?", answer: "You are rarely thirsty, and your urine is pale yellow. If it is dark, drink more. Some vitamins change the color too." },
      { question: "Can I drink too much?", answer: "Yes. A lot of water in a short time thins the salt in your blood, and that can be dangerous. Never drink more than 48 ounces, or 1.4 liters, in an hour. With a heart or kidney disease, your doctor sets the amount." },
      { question: "Is anything saved?", answer: "Only how much you ticked off today, and only in this browser. Your weight is not saved and nothing is sent to us." },
    ],
    about: [
      "The amounts for healthy adults come from the National Academies: 2.7 liters of water a day for women and 3.7 for men, with the water in food. The limit for an hour comes from NIOSH, the US institute for safety at work.",
    ],
  },
  "health-fitness/one-rep-max-calculator": {
    title: "One Rep Max Calculator with Plates",
    lead: "Type a weight and how often you lifted it. See the most you could lift once, and the plates for it.",
    explain: {
      title: "The one rep max formulas, by hand",
      lead: "Take a weight that you can lift a few times. With these two formulas you can do it by hand.",
      formulas: [
        { from: "Weight", by: "× (1 + reps ÷ 30)", to: "One rep max, Epley" },
        { from: "Weight × 36", by: "÷ (37 − reps)", to: "One rep max, Brzycki" },
      ],
      second: "The two agree at 10 reps",
      examples: [
        { from: "135 lb × 8", sum: "135 × 1.267", to: "171 lb" },
        { from: "185 lb × 5", sum: "185 × 1.167", to: "216 lb" },
        { from: "225 lb × 3", sum: "225 × 1.1", to: "248 lb" },
        { from: "315 lb × 2", sum: "315 × 1.067", to: "336 lb" },
      ],
      method: {
        title: "Plan a workout with it",
        lead: "You lifted 185 pounds five times, and your plan asks for 80%.",
        steps: [
          { title: "Find your maximum", body: "With the formula of Epley.", sum: "185 × 1.167 = 216 lb" },
          { title: "Take 80% of it", body: "Multiply by 0.8.", sum: "216 × 0.8 = 173 lb" },
          { title: "Load the bar", body: "The nearest weight you can load. The bar itself has 45 pounds.", sum: "45 + 2 × (45 + 10 + 10) = 175 lb" },
        ],
      },
    },
    steps: [
      { title: "Type the weight", body: "One that you lifted with good form, together with the bar." },
      { title: "Choose the reps", body: "How often you lifted it without a break. Three to six give the best estimate." },
      { title: "Load the bar", body: "Tap a line in the table, such as 80%, and see which plates go on each side." },
    ],
    faqs: [
      { question: "What is a one rep max?", answer: "The most weight you can lift once with good form. Training plans are often written in parts of it, such as five reps with 80%." },
      { question: "How right is the estimate?", answer: "Close for up to about ten reps. After that it gets rough, because then endurance decides and not only strength. The lighter the weight, the larger the mistake." },
      { question: "Why do you use six formulas?", answer: "Each one was made with other people and other lifts, and none is right for everyone. The average is a calm number in the middle, and you see how far they are apart." },
      { question: "Does it work for squat, bench press and deadlift?", answer: "Yes. It fits lifts that use large muscles best. For small ones, such as a biceps curl, it is less exact, and nobody needs a maximum there." },
      { question: "Should I test my real maximum?", answer: "Most people do not have to. The estimate is enough for a plan and is easier on your joints. If you do it, warm up well, use safety bars and have someone next to you." },
      { question: "Why is the weight on the bar not exactly my percent?", answer: "Because plates come in fixed sizes. We take the nearest weight that you can load, in steps of 5 pounds or 2.5 kilograms." },
      { question: "How do I send the result to someone?", answer: link },
    ],
    about: [
      "The formulas are by Epley, Brzycki, Lombardi, Mayhew, O’Conner and Wathen. Coaches and researchers have used them since the 1980s and 1990s.",
    ],
  },
  "health-fitness/sleep-calculator": {
    title: "Sleep Calculator: When to Go to Bed",
    lead: "Tell us when you get up. We count back in sleep cycles and show the times to go to bed.",
    steps: [
      { title: "Type a time", body: "When you want to wake up, or when you go to bed. “I am going to bed now” takes the time of your device." },
      { title: "Choose your age", body: "Children and teenagers need more sleep than adults." },
      { title: "Take one of the times", body: "Those with a check mark give you enough hours. Tap one to see the night." },
    ],
    faqs: [
      { question: "How does it work?", answer: "Sleep comes in cycles of about 90 minutes: from light to deep and up again to dreams. We count full cycles and add 15 minutes to fall asleep, so the alarm rings when your sleep is light." },
      { question: "How many hours of sleep do I need?", answer: "The CDC advises at least 7 hours for adults, 7 to 8 from 65 on, 8 to 10 for teenagers and 9 to 12 for children from 6 to 12." },
      { question: "Is a cycle always 90 minutes?", answer: "No. It is about 80 to 110 minutes, and it changes from person to person and in the same night. That is why no calculator can promise you an easy morning. If you know yours, change it in the panel." },
      { question: "What is more important, cycles or hours?", answer: "Hours. An hour more sleep helps you more than the perfect minute for the alarm. Use the cycles to choose between two times that are both long enough." },
      { question: "What time should I go to bed to wake up at 6 or 7?", answer: "To wake up at 6:00 AM, go to bed at 10:15 PM. For 7:00 AM, take 11:15 PM. Both give you five cycles, or seven and a half hours, with 15 minutes to fall asleep." },
      { question: "Why am I tired after eight hours?", answer: "Late meals, alcohol, noise or a different bedtime each day can be enough. If it goes on for weeks, or if someone hears you stop breathing at night, see a doctor." },
      { question: "Is anything saved or sent?", answer: local },
    ],
    about: [
      "The hours come from the Centers for Disease Control and Prevention. The curve of the night is a drawing of a usual night, not a measurement of yours: most of the deep sleep is in the first cycles, and most of the dreams are in the last ones.",
    ],
  },
  "health-fitness/period-calculator": {
    title: "Period Calculator: When Is My Next Period?",
    lead: "Choose the first day of your last period and see the next ones in a calendar. Nothing is saved.",
    point: "Your dates are not saved or sent",
    steps: [
      { title: "Choose a date", body: "The first day of your last period, the day the bleeding began." },
      { title: "Set your cycle", body: "28 days are only an average. If yours changes, choose “It varies” and set the shortest and the longest." },
      { title: "See what comes", body: "The calendar shows your next periods and the fertile days between them." },
    ],
    faqs: [
      { question: "How do I count my cycle?", answer: "From the first day of one period to the day before the next one begins. Count three to six cycles. If they are not all the same, choose “It varies”." },
      { question: "What is a normal cycle?", answer: "For most adults 24 to 38 days, with 4 to 8 days of bleeding. In the first years, and in the years before the periods stop, it often changes more." },
      { question: "Why is my period late?", answer: "Stress, travel, illness, hard training, a change in weight or some medicines can move it by days. A pregnancy is possible too. A home test works from the first day your period is late." },
      { question: "When should I talk to a doctor?", answer: "If your cycles are often shorter than 24 or longer than 38 days, if you bleed for more than 8 days or very heavily, if the pain keeps you from your day, or if your period stays away for three months." },
      { question: "Can I use it to avoid a pregnancy?", answer: "No. An egg can come earlier or later than any calendar says. Please talk to a doctor or a pharmacist about birth control." },
      { question: "Does it work with the pill?", answer: "Not really. The bleeding in the break of the pill is not a normal period. It follows your pack, so look there for the days." },
      { question: "Are my dates saved?", answer: cycleLocal },
    ],
    about: [
      "The next period is the last one plus the length of your cycle. The further away it is, the less sure is the date. With “It varies” you see that, because the days get more and more apart.",
      "The usual numbers of days are from the Merck Manual.",
    ],
  },
  "health-fitness/ovulation-calculator": {
    title: "Ovulation Calculator: Your Most Fertile Days",
    lead: "See on which days a pregnancy is most likely, when to test, and when a baby would be due. Nothing is saved.",
    point: "Your dates are not saved or sent",
    steps: [
      { title: "Choose a date", body: "The first day of your last period." },
      { title: "Set your cycle", body: "Its usual length, or the shortest and the longest if it varies." },
      { title: "Read the ring", body: "Each dot is a day. The fertile days are yellow, and the strongest yellow is the day the egg is released." },
    ],
    faqs: [
      { question: "When am I most fertile?", answer: "On the five days before the egg is released and on that day. Sperm can live for up to five days, but the egg lives for less than one. The two or three days before are the best." },
      { question: "When does ovulation happen?", answer: "About 14 days before the next period begins, not 14 days after the last one. In a cycle of 28 days that is around day 14, and in one of 32 days around day 18." },
      { question: "How sure are the days?", answer: "They are an estimate. Even in a regular cycle the egg can come several days earlier or later. Ovulation tests from a pharmacy and the feel of cervical mucus tell you more about this month." },
      { question: "When can I take a pregnancy test?", answer: "From the first day your period is late. Before that, a test can say no although you are pregnant. If it says no and your period does not come, test again after a few days." },
      { question: "How do you work out the due date?", answer: "We add 266 days to the day the egg is released. That is the same as 280 days from the last period in a cycle of 28 days. Only few babies come on the day itself." },
      { question: "Can I use it as birth control?", answer: "No. The days are not sure enough for that. A doctor or pharmacist can tell you which methods are safe for you." },
      { question: "When should we ask a doctor for help?", answer: "If you have tried for a year, or for six months if you are 35 or older. Go earlier if your cycles are very irregular or stay away." },
      { question: "Are my dates saved?", answer: cycleLocal },
    ],
    about: [
      "We count back 14 days from the next period, because the second half of a cycle changes less than the first. The five days before it are added for the time that sperm can live.",
    ],
  },
  "health-fitness/reaction-time-test": {
    title: "Reaction Time Test: How Fast Are You?",
    lead: "Wait for yellow, then click. Five rounds give you your reaction time in milliseconds.",
    steps: [
      { title: "Start the test", body: "Click the box, and it turns dark red. Now wait." },
      { title: "Click on yellow", body: "The color comes after one and a half to four and a half seconds. If you click too early, the round starts again." },
      { title: "See your average", body: "After five rounds you get your average, and your best one is kept in this browser." },
    ],
    faqs: [
      { question: "What is a good reaction time?", answer: "In a study with 1,469 people between 18 and 65, the average was 231 milliseconds. So 200 is fast, and 260 is nothing to worry about." },
      { question: "Why am I slower here than elsewhere?", answer: "Your screen, your mouse and your browser need time too, and it adds up to a few dozen milliseconds. A wireless mouse, a television or an old phone can add more. Compare only results from the same device." },
      { question: "How can I get faster?", answer: "Sleep well, sit up and keep your finger on the button. Practice helps a little at first. Being tired or drinking alcohol makes everyone slower." },
      { question: "What counts as too early?", answer: "Every click before the color, and every click within 100 milliseconds after it. Nobody can see and press that fast, so it was a guess." },
      { question: "Does age change it?", answer: "Yes, a little. The same study found that people get slower by about half a millisecond with each year." },
      { question: "Can this test tell if I am ill or fit to drive?", answer: "No. It is a game. If you notice that you suddenly react much slower, talk to a doctor." },
      { question: "Is my result saved?", answer: "Your best average stays in this browser until you choose “Forget it”. Nothing is sent to us." },
    ],
    about: [
      "The clock starts with the picture in which the color changes, and stops with the time your device gives the click. The delay of the screen itself cannot be measured by a website, so it is still in your result.",
      "The average is from David Woods and his team, printed in Frontiers in Human Neuroscience in 2015. It also has the delay of their screen and mouse in it. Without that it was 213 milliseconds.",
    ],
  },
};
