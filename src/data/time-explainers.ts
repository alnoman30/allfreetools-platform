import type { Explainer } from "./types";

/** How each time is worked out, with real numbers. The pages show this below the tool. */

const hoursMinutes = {
  name: "Hours and minutes",
  sign: "8:30",
  body: "How clocks and people say it. The part behind the colon counts minutes, and it goes up to 59.",
  facts: [["1 hour", "60 minutes"], ["1 day", "24 hours"], ["8:30", "8 h 30 min"]],
  picture: "A movie of 135 minutes takes 2 h 15 min.",
} as const;
const decimal = {
  name: "Decimal hours",
  sign: "8.5",
  body: "How payroll and invoices write it. The part behind the point is a share of an hour, so it goes up to 99.",
  facts: [["0.25", "15 minutes"], ["0.5", "30 minutes"], ["0.75", "45 minutes"]],
  picture: "8.5 times an hourly rate gives the pay. 8:30 times a rate does not.",
} as const;

export const timeExplainers = {
  "age-calculator": {
    title: "How to work out an age",
    lead: "Count the birthdays that have passed. Then count the full months since the last one, and then the days that are left.",
    formulas: [
      { from: "Date today", by: "− date of birth", to: "Age" },
      { from: "Days in all", by: "÷ 365.2425", to: "Years, about" },
    ],
    second: "A rough check",
    examples: [
      { from: "Jul 18, 1992", sum: "to Jan 1, 2027", to: "34 y, 5 m, 14 d" },
      { from: "Jan 1, 2000", sum: "to Jan 1, 2027", to: "27 y" },
      { from: "Feb 29, 2004", sum: "to Jan 1, 2027", to: "22 y, 10 m, 3 d" },
      { from: "Aug 31, 2010", sum: "to Jan 1, 2027", to: "16 y, 4 m, 1 d" },
    ],
    method: {
      title: "From July 18, 1992 to January 1, 2027",
      lead: "The same three steps work for every pair of dates.",
      steps: [
        { title: "Count the birthdays", body: "Take one year from the other. Here the birthday of 2027 is still to come, so take off one more.", sum: "2027 − 1992 − 1 = 34 years" },
        { title: "Count full months", body: "Start at the last birthday, July 18, 2026, and go on while a whole month fits.", sum: "July 18 to December 18 = 5 months" },
        { title: "Count what is left", body: "The rest is days, up to the date you are looking at.", sum: "December 18 to January 1 = 14 days" },
      ],
    },
  },
  "hours-calculator": {
    title: "How to count hours between two times",
    lead: "Write both times on the 24-hour clock and subtract. Then take off the break.",
    formulas: [
      { from: "End − start", by: "− break", to: "Hours" },
      { from: "Minutes", by: "÷ 60", to: "Decimal hours" },
    ],
    second: "For a payslip",
    examples: [
      { from: "9 AM to 5 PM", sum: "17:00 − 9:00", to: "8 h" },
      { from: "8:15 AM to 4:45 PM", sum: "16:45 − 8:15", to: "8 h 30 min" },
      { from: "10 PM to 6 AM", sum: "30:00 − 22:00", to: "8 h" },
      { from: "7:50 AM to 3:35 PM", sum: "15:35 − 7:50", to: "7 h 45 min" },
    ],
    method: {
      title: "From 7:50 AM to 3:35 PM",
      lead: "The minutes at the end are fewer than at the start, so one hour has to be broken up.",
      steps: [
        { title: "Use the 24-hour clock", body: "Add 12 to the hours after noon. If the end is on the next day, add 24 as well.", sum: "3:35 PM = 15:35" },
        { title: "Break up an hour", body: "50 does not go out of 35. Turn one hour into 60 minutes first.", sum: "15:35 = 14 h 95 min" },
        { title: "Subtract", body: "Hours from hours and minutes from minutes.", sum: "14 h 95 min − 7 h 50 min = 7 h 45 min" },
      ],
    },
    units: [hoursMinutes, decimal],
  },
  "military-time-converter": {
    title: "How to convert military time",
    lead: "From 1:00 AM to 12:59 PM the numbers are the same. From 1300 on, take off 12 hours and add PM.",
    formulas: [
      { from: "1300 to 2359", by: "− 1200", to: "PM time" },
      { from: "1 PM to 11:59 PM", by: "+ 12 hours", to: "Military time" },
    ],
    examples: [
      { from: "0615", sum: "stays, before noon", to: "6:15 AM" },
      { from: "1200", sum: "stays, noon", to: "12:00 PM" },
      { from: "1830", sum: "1830 − 1200", to: "6:30 PM" },
      { from: "0045", sum: "00 becomes 12", to: "12:45 AM" },
    ],
    method: {
      title: "What time is 1830?",
      lead: "Three small steps, and after a few days you do not need them anymore.",
      steps: [
        { title: "Split it in the middle", body: "The first two digits are the hour, the last two are the minutes.", sum: "18 | 30" },
        { title: "Take off 12", body: "Only if the hour is 13 or more. 00 becomes 12.", sum: "18 − 12 = 6" },
        { title: "Add AM or PM", body: "Hours from 00 to 11 are AM. Hours from 12 to 23 are PM.", sum: "6:30 PM" },
      ],
    },
    units: [
      {
        name: "Military time",
        sign: "24",
        body: "One count from 0000 to 2359, so there is no AM or PM to mix up. The armed forces, hospitals and the police use it in the United States.",
        facts: [["Midnight", "0000"], ["Noon", "1200"], ["One minute before midnight", "2359"]],
        picture: "0900 is said “zero nine hundred”.",
      },
      {
        name: "Standard time",
        sign: "12",
        body: "Two rounds of 12 hours, one before noon and one after it. AM and PM come from Latin: ante and post meridiem, before and after midday.",
        facts: [["Midnight", "12:00 AM"], ["Noon", "12:00 PM"], ["One minute before midnight", "11:59 PM"]],
        picture: "The day starts at 12, not at 0 or 1. That is why 12:30 AM comes before 1:00 AM.",
      },
    ],
  },
  "time-calculator": {
    title: "How to add and subtract time",
    lead: "Add hours to hours, minutes to minutes and seconds to seconds. Then move every full 60 up to the next unit.",
    formulas: [
      { from: "Seconds", by: "÷ 60", to: "Minutes" },
      { from: "Minutes", by: "÷ 60", to: "Hours" },
    ],
    second: "And then",
    examples: [
      { from: "0:45 + 0:30", sum: "75 min", to: "1 h 15 min" },
      { from: "2:50 + 1:25", sum: "3 h 75 min", to: "4 h 15 min" },
      { from: "5:10 − 1:40", sum: "4 h 70 min − 1 h 40 min", to: "3 h 30 min" },
      { from: "3 × 1:20", sum: "3 h 60 min", to: "4 h" },
    ],
    method: {
      title: "What is 2 h 50 min plus 1 h 25 min?",
      lead: "A normal calculator gets this wrong, because it moves up at 100 and time moves up at 60.",
      steps: [
        { title: "Add each unit", body: "Hours and minutes stay apart.", sum: "2 + 1 = 3 h, 50 + 25 = 75 min" },
        { title: "Take out the full hours", body: "60 of the 75 minutes are an hour.", sum: "75 min = 1 h 15 min" },
        { title: "Put it together", body: "Add that hour to the others.", sum: "3 h + 1 h 15 min = 4 h 15 min" },
      ],
    },
  },
  "time-card-calculator": {
    title: "How to fill in a time card",
    lead: "Work out every day on its own, add up the week, and split off what is over 40 hours.",
    formulas: [
      { from: "End − start", by: "− unpaid break", to: "Hours of the day" },
      { from: "Overtime hours", by: "× rate × 1.5", to: "Overtime pay" },
    ],
    second: "Over 40 hours a week",
    examples: [
      { from: "8 AM to 4:30 PM", sum: "minus a 30 min break", to: "8 h" },
      { from: "9:15 AM to 6 PM", sum: "minus a 45 min break", to: "8 h" },
      { from: "10 PM to 6:15 AM", sum: "minus a 30 min break", to: "7.75 h" },
    ],
    method: {
      title: "The pay for 46 hours at $20",
      lead: "With overtime over 40 hours a week, at one and a half times the pay.",
      steps: [
        { title: "Pay the first 40", body: "They count at the normal rate.", sum: "40 × $20 = $800" },
        { title: "Pay the overtime", body: "Six hours are over 40. Each one counts one and a half times.", sum: "6 × $20 × 1.5 = $180" },
        { title: "Add them up", body: "This is the pay before taxes.", sum: "$800 + $180 = $980" },
      ],
    },
    units: [
      hoursMinutes,
      {
        name: "Rounded time",
        sign: "±",
        body: "Some time clocks round every start and end to a step. It has to even out over time, and not only help the employer.",
        facts: [["To 5 minutes", "8:03 becomes 8:05"], ["To 6 minutes", "8:03 becomes 8:06"], ["To 15 minutes", "8:07 becomes 8:00"]],
        picture: "6 minutes are a tenth of an hour, which gives neat decimals such as 7.6.",
      },
    ],
  },
} as const satisfies Record<string, Explainer>;
