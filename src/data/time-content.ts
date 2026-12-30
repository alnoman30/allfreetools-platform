import { timeExplainers } from "./time-explainers";
import type { ToolContent } from "./types";

/** What the date and time pages say under the tool. */
export const timeContent: Record<string, ToolContent> = {
  "date-time/age-calculator": {
    explain: timeExplainers["age-calculator"],
    title: "Age Calculator: Years, Months and Days",
    lead: "Get an exact age in years, months and days, today or on any other date.",
    steps: [
      { title: "Fill in the date of birth", body: "Pick the month and type the day and the year. You can also paste a date such as 7/18/1992, or open the calendar." },
      { title: "Change the other date if you need to", body: "It starts at today. Set it to the first day of school or to a trip to see the age on that day." },
      { title: "Read or copy the age", body: "Next to it are the next birthday, the weekday of birth and the total in months, weeks, days and hours." },
    ],
    faqs: [
      { question: "How is the age counted?", answer: "In full years first, then full months, then days. You turn a year older on your birthday itself." },
      { question: "I was born on February 29. When is my birthday?", answer: "In a leap year on February 29. In other years this page counts March 1. Some people celebrate on February 28 instead, and a few laws do the same, so check the rule if a deadline depends on it." },
      { question: "Can I see how old I will be on a future date?", answer: "Yes. Change the date on the right. It can lie in the future or in the past, as long as it is after the date of birth." },
      { question: "How do I find the age difference between two people?", answer: "Use the second card on this page. Fill in both dates of birth, and you get the years, months and days between them and who is older." },
      { question: "How old is someone born in 2000?", answer: "That depends on whether the birthday has passed this year. The table by year of birth shows both ages for every year, back to a hundred years ago." },
      { question: "When was I 10,000 days old?", answer: "A little over 27 years after you were born. The exact date is under Milestones, together with a billion seconds, which takes almost 32 years." },
      { question: "Why does another site show a day more or less?", answer: "Months have 28 to 31 days, so there is more than one way to count what is left over. This page counts from the last full month. Some sites also count the first and the last day." },
    ],
    about: [
      "The age follows the calendar and not an average. A year is a year, whether it has 365 or 366 days, and a month ends on the same day of the next one. The total in days counts every leap day in between.",
      "The hours are the days times 24, because the page does not ask for a time of birth. The date of birth is not part of any link, and it is gone when you close the page.",
    ],
  },
  "date-time/countdown-to-christmas": {
    title: "Countdown to Christmas: How Many Days Are Left?",
    lead: "A live countdown to Christmas Day, with the sleeps, weeks and Saturdays that are left.",
    steps: [
      { title: "Choose your day", body: "Christmas Eve on December 24, Christmas Day on December 25, or January 7, when many Orthodox churches celebrate." },
      { title: "Watch it count", body: "Days, hours, minutes and seconds run to midnight at the start of that day, in your own time zone." },
      { title: "Put it on a big screen", body: "Full screen works well in a classroom, a shop or on the TV. The snow can be switched off." },
    ],
    faqs: [
      { question: "How many days until Christmas?", answer: "The big number on this page shows the full days that are left, and the hours, minutes and seconds under it are the rest. It follows the clock of your device." },
      { question: "Why does it say one more sleep than days?", answer: "The countdown shows full days of 24 hours. In the evening of December 23 there is one full day and a few hours left, but you will sleep twice." },
      { question: "When does Christmas start?", answer: "This countdown ends at midnight, when December 25 begins. Many families celebrate on the evening before. For that, choose Dec 24." },
      { question: "Why do some people celebrate on January 7?", answer: "Several Orthodox churches set their feasts by the Julian calendar. It runs 13 days behind the one we use, so its December 25 falls on January 7." },
      { question: "What day of the week is Christmas?", answer: "It moves on by one day each year, and by two after a leap day. The list next to the countdown shows the next five." },
      { question: "How many weekends are left?", answer: "Look at Saturdays next to the countdown. That is the number of Saturdays before Christmas, with today if it is one." },
      { question: "Will it keep counting next year?", answer: "Yes. On the day itself it says Merry Christmas, and the day after it starts on the next one." },
    ],
    about: [
      "The date of Christmas is fixed, but some of the days before it are not. Thanksgiving is the fourth Thursday in November, so it can fall anywhere from the 22nd to the 28th. The first Sunday of Advent is the fourth Sunday before Christmas Day.",
      "The countdown uses the clock of your device, so two people in different time zones see different hours. A day has 24 hours here, also in the weeks when the clocks change.",
    ],
  },
  "date-time/hours-calculator": {
    explain: timeExplainers["hours-calculator"],
    title: "Hours Calculator: Hours Between Two Times",
    lead: "Count the hours and minutes between two times, with a break and also past midnight.",
    steps: [
      { title: "Set the start and the end", body: "Type 9, 930 or 9:30 pm, and choose AM or PM. An end before the start counts as the next day." },
      { title: "Take off a break", body: "Tap 15, 30, 45 or 60 minutes, or type another number. Leave it at none if every minute counts." },
      { title: "Copy the hours", body: "You get them as hours and minutes and as decimal hours, which is what most payslips use." },
    ],
    faqs: [
      { question: "How many hours is 9 to 5?", answer: "8 hours. With an unpaid lunch of 30 minutes it is 7 hours and 30 minutes, or 7.5 in decimal hours." },
      { question: "Does it work for a night shift?", answer: "Yes. If the end is earlier than the start, it counts as the next day. 10:00 PM to 6:00 AM makes 8 hours." },
      { question: "How do I turn minutes into decimal hours?", answer: "Divide them by 60. 45 minutes are 0.75 hours, and 20 minutes are 0.33. The table on this page has all 60." },
      { question: "Can I count hours over several days?", answer: "Yes. Switch on Over several days and set both dates. Friday 5:00 PM to Monday 8:00 AM makes 63 hours." },
      { question: "Can I type 24-hour times?", answer: "Yes. 17:30 works in every field, and AM or PM changes by itself. To see everything that way, choose 24 hours under Clock." },
      { question: "What about the night the clocks change?", answer: "The tool counts a day as 24 hours. A shift through the night in March when the clocks go forward is one hour shorter, and in November one hour longer." },
      { question: "Can I add up a whole list of shifts?", answer: "Yes. Paste them under Many shifts at once, one on each line. For a week with overtime and pay, use the Time Card Calculator." },
    ],
    about: [
      "The answer is in hours and minutes, because that is how people say it, and in decimal hours, because that is how pay is worked out. Both show the same time: 7 h 45 min is 7.75 hours, not 7.45.",
      "A link to this result holds the two times, the break and the dates if you set them. Nothing else is in it, so check it before you send it if the times are private.",
    ],
  },
  "date-time/military-time-converter": {
    explain: timeExplainers["military-time-converter"],
    title: "Military Time Converter with Chart",
    lead: "Turn military time into AM and PM, or the other way round, and see how to say it.",
    steps: [
      { title: "Type a time in either box", body: "1830, 18:30 and 630 all work on the left. On the right, type 6:30 and choose AM or PM." },
      { title: "Or pick one", body: "Tap Now, or choose a row in the chart. It has every hour and every 15 minutes." },
      { title: "Copy it or read it out", body: "Next to the boxes you see how it is worked out, how it is said, and the same moment in Zulu time." },
    ],
    faqs: [
      { question: "What is 1800 in standard time?", answer: "6:00 PM. From 1300 on, take off 12 hours: 18 minus 12 is 6." },
      { question: "How do you write midnight, 0000 or 2400?", answer: "0000 is the start of a day, and most clocks show it. 2400 is the end of a day, and you see it on schedules, such as 1600 to 2400. This page reads both." },
      { question: "Is 12:00 PM noon or midnight?", answer: "Noon. 12:00 PM is 1200, and 12:00 AM is midnight, 0000. This is the mistake that military time avoids." },
      { question: "How do you say military time?", answer: "Full hours end in hundred: 0900 is zero nine hundred. Other times are said in pairs: 1845 is eighteen forty-five. Many people add hours at the end." },
      { question: "What is Zulu time?", answer: "Another name for UTC, the time that all time zones are counted from. A Z at the end marks it, as in 2330Z. This page uses the time zone of your device to work it out, for today." },
      { question: "Is military time the same as the 24-hour clock?", answer: "The hours are the same. Military time leaves out the colon and always has four digits: 0705 instead of 7:05. Most of the world writes 07:05." },
      { question: "Can I convert a list of times?", answer: "Yes. Paste up to 2,000 times under Convert a list. Lines with AM or PM become military time, and the others become standard time." },
    ],
    about: [
      "In the United States, the armed forces, hospitals, the police and airlines use the 24-hour clock, because a mix-up between AM and PM can be costly. In much of the world it is on every train ticket and in every shop window.",
      "The Zulu time on this page takes the time zone and the clock change of today. For a date in another season, it can be one hour off.",
    ],
  },
  "date-time/stopwatch": {
    title: "Online Stopwatch with Laps",
    lead: "Time anything to a hundredth of a second. Laps, full screen and keys included.",
    steps: [
      { title: "Press Start", body: "Or press the space key. The time also shows in the browser tab, so you can keep an eye on it from another page." },
      { title: "Take laps", body: "Press Lap or L. Each lap gets a line with its own time and the total, and the fastest and the slowest are marked." },
      { title: "Stop, and go on or reset", body: "Resume picks up where you stopped. Reset clears the time and the laps. Copy or save the laps before that." },
    ],
    faqs: [
      { question: "Does it keep running in another tab?", answer: "Yes. It goes by the clock of your device and not by counting, so it stays right in a hidden tab, with the laptop closed and after a reload." },
      { question: "What happens if I close the page?", answer: "The time and the laps stay in this browser. If the stopwatch was running, it is still running when you open the page again." },
      { question: "How exact is it?", answer: "It shows hundredths of a second. Your finger is slower than that: people need about two tenths of a second to react. For races where that counts, use timing with sensors." },
      { question: "Will my phone lock while it runs?", answer: "Not if your browser can keep the screen on, and most can. The switch is next to the stopwatch. With a low battery, a phone may still say no." },
      { question: "Can I use the keyboard?", answer: "Yes. Space starts and stops, L takes a lap, and R resets once it is stopped." },
      { question: "Can I save the laps?", answer: "Yes. Copy them into a spreadsheet or a message, or save them as a CSV file." },
      { question: "Is there a limit?", answer: "The time has none that you will reach. The list holds 999 laps." },
    ],
    about: [
      "The stopwatch remembers when you pressed Start and works out the rest from the clock. That is why it does not lose time when a browser slows down a hidden tab.",
      "A lap is the time since the lap before it, and the total is the time since the start. The average is the total of the finished laps, divided by how many there are.",
    ],
  },
  "date-time/time-calculator": {
    explain: timeExplainers["time-calculator"],
    title: "Time Calculator: Add and Subtract Time",
    lead: "Add and subtract hours, minutes and seconds, or count on from a time of day.",
    steps: [
      { title: "Fill in the lines", body: "Each line takes hours, minutes and seconds. Leave out what you do not need. You can paste 1:20:30 into a line." },
      { title: "Choose plus or minus", body: "Every line can be added or taken off. Add as many lines as you need, up to 50." },
      { title: "Copy the total", body: "It is also shown in hours, minutes, seconds and days." },
    ],
    faqs: [
      { question: "What is 45 minutes plus 45 minutes?", answer: "1 hour and 30 minutes. 90 minutes have one full hour in them, and 30 minutes are left." },
      { question: "Can I type more than 59 minutes?", answer: "Yes. Type 90 minutes or 200 seconds, and the total comes out in full hours and minutes. Decimals work too: 1.5 hours are 1 h 30 min." },
      { question: "How do I find out what time it is in 8 hours?", answer: "Choose From a time of day, type the start, and put 8 in the hours of the first line. The answer also says if it is on the next day." },
      { question: "How do I count back from a time?", answer: "Choose From a time of day and set the line to minus. Dinner at 6:30 PM that takes 2 h 15 min to make starts at 4:15 PM." },
      { question: "Can the total be less than zero?", answer: "Yes. If you take off more than there is, the total has a minus sign. From a time of day, it goes back to the day before." },
      { question: "How do I add up many times at once?", answer: "Paste them under Add up a list, one on each line. 1:20 is read as an hour and 20 minutes, and 0:03:45 has seconds. 90 min and 2h 15m work as well." },
      { question: "Can I multiply a time?", answer: "Not directly. Turn it into minutes, multiply, and type the result in the minutes. 3 times 1 h 20 min is 240 minutes, which is 4 hours." },
    ],
    about: [
      "People use it for playlists and videos, for recipes and flights, for training plans and for billing. A normal calculator does not help much there, because time moves up at 60 and not at 100.",
      "A time of day follows the 24 hours of a normal day. In the two nights a year when the clocks change, the real time is an hour earlier or later.",
    ],
  },
  "date-time/time-card-calculator": {
    explain: timeExplainers["time-card-calculator"],
    title: "Time Card Calculator with Lunch and Overtime",
    lead: "Add up a work week from start and end times, with breaks, overtime and pay.",
    steps: [
      { title: "Fill in your days", body: "Type when you started and stopped, and the minutes of an unpaid break. If every day is the same, fill in Monday and copy it." },
      { title: "Set the rules", body: "Choose how overtime counts, whether times are rounded, and your hourly rate. Leave the rate empty if you only need the hours." },
      { title: "Print it or take it with you", body: "Print a clean card with lines to sign, save it as a PDF, copy it into a spreadsheet or download a CSV file." },
    ],
    faqs: [
      { question: "When does overtime start?", answer: "In the United States, federal law sets it at more than 40 hours in a workweek, with at least one and a half times the regular rate, for employees who are covered. Some states add rules for each day. In California, hours over 8 in a day count as well. This page is a calculator and not legal advice, so ask your state labor office if you are not sure." },
      { question: "How does Also over 8 hours a day work?", answer: "Every hour over 8 in one day is overtime. Then the other hours are added up, and what is over 40 is overtime too. No hour counts twice. Double pay after 12 hours or on a seventh day, as in California, is not part of it." },
      { question: "Do I take off my lunch break?", answer: "Usually yes, if it is at least 30 minutes long and you do not work during it. Short breaks are usually paid. Your contract or your employer has the last word." },
      { question: "How does the rounding work?", answer: "Each start and end goes to the closest step on its own. With 15 minutes, 8:07 becomes 8:00 and 8:08 becomes 8:15. Rounding has to even out over time, and some states set limits." },
      { question: "Does it work for night shifts?", answer: "Yes. An end before the start is on the next day. The hours count for the day the shift started on." },
      { question: "Is the pay what I get on my account?", answer: "No. It is the pay before taxes and other deductions." },
      { question: "Is my time card saved?", answer: "In this browser only, so you can fill it in day by day. Clear removes the times. On a shared computer, do that before you leave." },
    ],
    about: [
      "The hours are kept in minutes until the very end, so nothing is lost by rounding along the way. Only the pay is rounded, to the cent.",
      "The overtime uses the hourly rate you type in. If you also get bonuses or commissions, your regular rate for overtime can be higher, and the real pay with it.",
    ],
  },
};
