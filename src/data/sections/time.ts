import type { PageSections } from "../types";

export const timeSections: Record<string, PageSections> = {
  "date-time/age-calculator": {
    intro:
      "How old are you exactly, and how long is it until your next birthday? This free age calculator counts full years, months and days between a date of birth and today, or any other day you choose. It also shows the weekday you were born on, your age in weeks, days and hours, and dates such as your 10,000th day. Nothing is stored, and the date is gone when you close the page.",
    how: ["How to calculate your age in three steps", "To find an exact age, count the full years since birth, then the full months, then the days that are left. Fill in the date, and the page does it at once."],
    features: ["Features of our free age calculator", "The age to the day, and everything people ask right after it."],
    why: {
      title: "Benefits of knowing an exact age",
      points: [
        ["Forms ask for it", "schools, clubs and offices often want years and months, not only a year of birth."],
        ["Deadlines depend on it", "some rights and prices start on a certain birthday, not in a certain year."],
        ["Parties can be planned", "the next birthday comes with its weekday and the days that are left."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Follows the calendar", "leap years and months of different lengths are counted as they are."],
        ["Any day you like", "see how old someone was, or will be, on another date."],
        ["Two people side by side", "a second card shows the age difference and who is older."],
        ["Private and free", "your date of birth is not stored and not part of any link."],
      ],
    },
    uses: {
      title: "What people use an age calculator for",
      lead: "Four usual questions, and which date to change for each.",
      items: [
        ["school", "Starting school", "Set the other date to the day your district uses for the cutoff. You see in years and months if your child is old enough."],
        ["work", "Retirement and benefits", "Choose the day you plan to stop working. Then check the rule itself with the office that pays, since the exact month can matter."],
        ["gift", "Birthdays and milestones", "Look under Milestones for the 10,000th day or a billion seconds. Both make a nice surprise for a card."],
        ["people", "Family and friends", "Use the second card to see how far apart two people are, to the day."],
      ],
    },
    close: {
      title: "Find out your exact age",
      text: "Type a date of birth at the top of this page and read the years, months and days right away. It is free, it needs no account, and nobody else sees the date.",
      button: "Calculate an age",
    },
  },
  "date-time/countdown-to-christmas": {
    intro:
      "How many days are left until Christmas? This free countdown shows the days, hours, minutes and seconds, live and in your own time zone. Choose Christmas Eve, Christmas Day or January 7, put it on a big screen in class or in the shop, and see how many sleeps and Saturdays there still are. It starts again by itself every year, so you can keep the page for the next one.",
    how: ["How to use the Christmas countdown in three steps", "Open this page, choose your day, and watch it count. The large number is the full days that are left until midnight."],
    features: ["Features of our free Christmas countdown", "For children who cannot wait, and for adults who still need presents."],
    why: {
      title: "Benefits of counting down",
      points: [
        ["Waiting is easier", "children can see the number get smaller, and sleeps are easier to grasp than dates."],
        ["Time to plan", "the Saturdays that are left are the days for shopping and baking."],
        ["No missed dates", "Thanksgiving, Advent and Christmas Eve are listed on the way there."],
      ],
    },
    here: {
      title: "Benefits of using this countdown",
      points: [
        ["Three days to choose from", "December 24, December 25 and January 7."],
        ["Made for big screens", "full screen works on a TV, a beamer and in a shop window."],
        ["Snow if you like it", "it can be switched off, for example in the office."],
        ["Nothing to install", "it is free, and it runs on any device with a browser."],
      ],
    },
    uses: {
      title: "Where a Christmas countdown comes in handy",
      lead: "Some ideas for the weeks before.",
      items: [
        ["school", "In the classroom", "Open it full screen in the morning. Let the class work out how many school days are in the number."],
        ["home", "At home with children", "Count the sleeps together at bedtime. If they do not trust the number, the list shows the weekday as well."],
        ["shop", "In a shop or a café", "Put it on a screen near the counter. Customers see how little time is left for presents."],
        ["delivery", "Parcels and cards", "Look up the last posting dates of your mail service and compare them with the days that are left here."],
      ],
    },
    close: {
      title: "See how long it still takes",
      text: "The countdown at the top of this page is already running. Choose your day, switch on full screen, and let it snow. It is free, and next year it starts all over again.",
      button: "Back to the countdown",
    },
  },
  "date-time/time-calculator": {
    intro:
      "1 hour 45 plus 50 minutes minus 20 seconds: an ordinary calculator is no help there, because time turns over at 60. This free time calculator adds and subtracts hours, minutes and seconds line by line, or counts on from a time of day. Paste a whole list if you have one. The total is shown in every unit, ready to copy.",
    how: ["How to add and subtract time in three steps", "To add times, add the seconds, minutes and hours on their own, and carry one over for every full 60. This page does the carrying for you."],
    features: ["Features of our free time calculator", "Sums with time, without the mistakes at 60."],
    why: {
      title: "Benefits of adding up time the right way",
      points: [
        ["No wrong hundred", "1:50 plus 0:20 is 2:10 and not 1:70, which is easy to miss on paper."],
        ["Bills that add up", "hours for a client are only worth something if the total is right."],
        ["Plans that work", "you know when to put the roast in, and when to leave for the train."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Up to 50 lines", "each one can be added or taken off."],
        ["Reads what you have", "1:20:30, 90 min and 2h 15m all work in a list."],
        ["From a time of day", "it tells you if the answer falls on the next day or the day before."],
        ["Every unit", "the total also comes in hours, minutes, seconds and days."],
      ],
    },
    uses: {
      title: "What people add up time for",
      lead: "Which mode to choose, and how to fill it in.",
      items: [
        ["cooking", "Cooking backwards", "Choose From a time of day, type when dinner should be on the table, and take off the cooking time. That is when you have to start."],
        ["music", "Playlists and videos", "Paste the lengths under Add up a list. A time such as 3:45 is read as hours there, so write 0:03:45."],
        ["travel", "Flights and trains", "Type the departure and add the hours of the trip. Then add or take off the time difference in a second line."],
        ["work", "Hours for a client", "One line per task, and the total in decimal hours for the bill. For a full week, use the [Time Card Calculator](date-time/time-card-calculator)."],
      ],
    },
    close: {
      title: "Add up your times now",
      text: "Fill in the first two lines at the top of this page, and the total is there. Add more lines, take some off, or paste a list. It is free and works on your phone as well.",
      button: "Calculate a time",
    },
  },
  "date-time/hours-calculator": {
    intro:
      "How many hours are there from 8:45 to 17:30, without the lunch break? This free hours calculator counts the time between a start and an end, also past midnight and over several days. Take off a break with one tap, and read the answer in hours and minutes and in the decimal hours that payslips use. You can also paste many shifts at once.",
    how: ["How to calculate hours in three steps", "To count the hours between two times, take the start off the end, and then take off the break. 9:00 AM to 5:00 PM makes 8 hours, or 7.5 with a break of 30 minutes."],
    features: ["Features of our free hours calculator", "From clock times to hours you can put on a form."],
    why: {
      title: "Benefits of counting hours exactly",
      points: [
        ["You are paid for all of it", "ten minutes a day are more than three hours a month."],
        ["Forms want decimals", "7 hours 45 minutes are 7.75 and not 7.45, which is a common mistake."],
        ["Night shifts are tricky", "10 PM to 6 AM looks like a minus, and is 8 hours."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Types like you do", "9, 930, 9:30 pm and 17:30 are all understood."],
        ["Breaks in one tap", "15, 30, 45 or 60 minutes, or any number you type."],
        ["Over several days", "set both dates, and it counts a whole weekend."],
        ["A link to send", "it holds the times, so a colleague sees the same answer."],
      ],
    },
    uses: {
      title: "What people count hours for",
      lead: "Four cases, and what to set for each.",
      items: [
        ["work", "A day at work", "Type the start and the end and tap the break. Copy the decimal hours into your timesheet."],
        ["night", "Night shifts", "Just type both times. An end before the start counts as the next day, so nothing has to be changed."],
        ["pet", "Babysitters and sitters", "Agree on the hours with a link to the result. Both sides then see the same times and the same total."],
        ["car", "Parking and rentals", "Switch on Over several days and set both dates. Many garages charge for every hour that has begun, so round up."],
      ],
    },
    close: {
      title: "Count your hours now",
      text: "Type two times at the top of this page and read the hours between them. For a full week with overtime and pay, the Time Card Calculator takes over. Both are free.",
      button: "Calculate hours",
    },
  },
  "date-time/military-time-converter": {
    intro:
      "What is 1845 in normal time, and how do you say 0705? This free converter turns military time into AM and PM and back while you type. It explains how each answer comes about, tells you how the time is spoken, and shows the same moment in Zulu time. There is a chart with every 15 minutes, and a list for up to 2,000 times at once.",
    how: ["How to convert military time in three steps", "From 1300 on, take off 12 hours and write PM: 1845 is 6:45 PM. Before noon the time stays as it is, and 0000 is 12:00 AM."],
    features: ["Features of our free military time converter", "Read it, say it and write it without a mix-up."],
    why: {
      title: "Benefits of military time",
      points: [
        ["No AM or PM to forget", "every minute of the day has a number of its own."],
        ["Noon and midnight are clear", "1200 and 0000 cannot be confused, while 12:00 AM often is."],
        ["Used where it counts", "hospitals, airlines, the police and the armed forces work with it."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Both ways", "type in either box, with or without a colon."],
        ["Tells you how to say it", "zero seven zero five, or eighteen forty-five."],
        ["Zulu time included", "worked out for today from your own time zone."],
        ["Lists", "paste a schedule and copy it back in the other form."],
      ],
    },
    uses: {
      title: "Who needs military time",
      lead: "And what to look out for in each case.",
      items: [
        ["health", "Hospitals and care", "Medication times are written with four digits. Write 0800 and not 800, so nobody has to guess."],
        ["travel", "Trips abroad", "Trains and shops in most countries show 18:30. Take off 12, or read it from the chart."],
        ["people", "Families of service members", "When a call is set for 2100, that is 9:00 PM on their clock. Ask if they mean their own time zone or Zulu."],
        ["work", "Shift plans", "Paste the plan under Convert a list. Times with AM or PM become military time, the others turn into standard time."],
      ],
    },
    close: {
      title: "Convert a time now",
      text: "Type a time at the top of this page, the way you have it, and read the other form next to it. It is free, and the chart below the converter is easy to keep open on a phone.",
      button: "Convert military time",
    },
  },
  "date-time/stopwatch": {
    intro:
      "A stopwatch that you can trust, right in your browser. Press Start or the space bar, take laps, and see the fastest and the slowest at once. It goes by the clock of your device, so it stays right in a hidden tab, with the laptop closed and even after a reload. Show it full screen, and save the laps as a file when you are done. It is free and needs no app.",
    how: ["How to use the online stopwatch in three steps", "Press Start, press Lap as often as you like, and press Stop. The keys are the space bar for start and stop, L for a lap and R for reset."],
    features: ["Features of our free online stopwatch", "Everything a good stopwatch has, and a few things only a screen can do."],
    why: {
      title: "Benefits of timing things",
      points: [
        ["You see progress", "a lap that is two seconds faster is hard to feel and easy to read."],
        ["You keep the pace", "the total and the lap together show if you started too fast."],
        ["It is fair", "the same clock for everyone ends most arguments."],
      ],
    },
    here: {
      title: "Benefits of using this stopwatch",
      points: [
        ["Does not lose time", "it remembers when you started instead of counting along."],
        ["Up to 999 laps", "with the fastest, the slowest and the average."],
        ["Large on any screen", "full screen can be read from across a hall."],
        ["Laps to take with you", "copy them, or save a CSV file for a spreadsheet."],
      ],
    },
    uses: {
      title: "What people time with it",
      lead: "A few jobs it does well, and how to set it up.",
      items: [
        ["walk", "Running and swimming", "Press Lap at the same point each time. Save the laps, and compare them with last week’s file."],
        ["study", "Presentations", "Practice with the stopwatch full screen, and take a lap for each slide. You see at once where you talk too long."],
        ["school", "School and sports", "On a projector, everyone sees the same time. Use the L key, so that you do not have to look for the button."],
        ["cooking", "Coffee and cooking", "Start it with the first drop of water. For a fixed time, count forward and stop at the number you want."],
      ],
    },
    close: {
      title: "Start the stopwatch",
      text: "It is at the top of this page, set to zero. One click or one press of the space bar, and it runs, also while you look at something else. Free, with no account and no app.",
      button: "Go to the stopwatch",
    },
  },
  "date-time/time-card-calculator": {
    intro:
      "Seven days of start and end times, lunch breaks and a bit of overtime: this free time card calculator adds it all up. Fill in when you started and stopped, choose the rules for overtime and rounding, and see the hours and the pay before taxes. Print a clean card with lines to sign, or take it into a spreadsheet. Your card stays in your own browser, so you can fill it in day by day.",
    how: ["How to fill in a time card in three steps", "For each day, take the start off the end and take off the unpaid break. Then add up the week. What goes over 40 hours is usually overtime in the United States."],
    features: ["Features of our free time card calculator", "A whole week on one page, from the first minute to the pay."],
    why: {
      title: "Benefits of keeping a time card",
      points: [
        ["You can check your pay", "with your own record, a missing hour is easy to show."],
        ["Overtime is not forgotten", "it only appears when the whole week is added up."],
        ["Clear for both sides", "a printed card with two signatures leaves little to argue about."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["Overtime rules to choose", "over 40 hours a week, and over 8 hours a day if that applies to you."],
        ["Rounding like the time clock", "to 5, 6 or 15 minutes, or not at all."],
        ["Fill once, copy to all", "if every day is the same, Monday is enough."],
        ["Kept in your browser", "the card is there tomorrow, and nobody else has it."],
      ],
    },
    uses: {
      title: "Who uses a time card calculator",
      lead: "Four situations, with the settings that fit.",
      items: [
        ["work", "Employees paid by the hour", "Fill it in every evening and compare the total with your payslip. Set the same rounding as your employer."],
        ["shop", "Small teams", "Print a card for each person, sign it, and keep it with the payroll. Under federal rules, employers keep time cards for at least two years."],
        ["home", "Nannies and helpers at home", "Type the real times, also for short days. The pay before taxes is at the bottom."],
        ["pen", "Freelancers", "Leave overtime off and type your hourly rate. Save the CSV file and put it next to the bill."],
      ],
    },
    close: {
      title: "Add up your week now",
      text: "Type Monday at the top of this page, copy it to the other days, and change what was different. The hours and the pay follow along. It is free, and your card stays with you.",
      button: "Fill in a time card",
    },
  },
};
