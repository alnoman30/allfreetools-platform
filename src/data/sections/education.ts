import type { PageSections } from "../types";

export const educationSections: Record<string, PageSections> = {
  "education/gpa-calculator": {
    intro:
      "Your GPA is one number made from many grades, and the credits decide how much each of them counts. This free GPA calculator adds them up for college and for high school, weighted or not. Each course is drawn as a block, so you can see what pulls the average up and what pulls it down. Type the GPA you want, and it tells you what you need in your next courses.",
    how: ["How to calculate your GPA in three steps", "Turn each grade into points, multiply them by the credits, add everything up and divide by all credits. An A is worth 4.0, a B 3.0 and a C 2.0."],
    features: ["Features of our free GPA calculator", "See where you stand, and what is still possible."],
    why: {
      title: "Benefits of knowing your GPA",
      points: [
        ["No surprises", "you know the number before the transcript arrives."],
        ["Use your time well", "a course with four credits moves your GPA more than one with a single credit."],
        ["Plan ahead", "scholarships and programs often ask for a minimum."],
      ],
    },
    here: {
      title: "Benefits of using this calculator",
      points: [
        ["College and high school", "with extra points for Honors, AP and IB."],
        ["Your earlier semesters", "type your GPA so far, or add each semester."],
        ["What you need next", "the average it takes to reach your goal."],
        ["Stays with you", "your grades are kept in this browser and not sent to us."],
      ],
    },
    uses: {
      title: "When to work out your GPA",
      lead: "What to type, and what to look at.",
      items: [
        ["school", "During the semester", "Type the grades you expect. Change one of them, and see how much that course really matters."],
        ["study", "College applications", "Look at both numbers, weighted and unweighted. Many colleges work it out again by their own rules."],
        ["star", "Keeping a scholarship", "Type the GPA it asks for as your goal. If the average you need is above 4.0, talk to an advisor early."],
        ["people", "Helping your child", "Add the courses together and look at the blocks. A low grade in a small course is often less bad than it feels."],
      ],
    },
    close: {
      title: "Work out your GPA now",
      text: "Choose college or high school at the top of this page, and add your first course. The average changes with every grade. It is free, and there is no account to make.",
      button: "Add your grades",
    },
  },
  "education/multiplication-chart": {
    intro:
      "A chart full of numbers is easy to print and hard to understand. On this one you can point at any answer and see where it comes from: the row, the column, and a colored field with exactly that many squares. Choose 1 to 12, 15 or 20. Practice with gaps when you feel ready, and save the chart as a PDF with all answers, with some missing, or empty.",
    how: ["How to use the multiplication chart in three steps", "Find the first number on the left and the second one at the top. The answer is where the row and the column meet. 7 × 8 is 56."],
    features: ["Features of our free multiplication chart", "For looking up, for practicing, and for the wall."],
    why: {
      title: "Benefits of knowing the tables",
      points: [
        ["Everything later gets easier", "long division, fractions and percentages all use them."],
        ["Less to carry in your head", "a child who knows 7 × 8 can think about the real question."],
        ["Useful every day", "six packs of eight, and you know it without a phone."],
      ],
    },
    here: {
      title: "Benefits of using this chart",
      points: [
        ["It shows why", "7 rows with 8 in each, and not only the number 56."],
        ["Practice on the same page", "fill in the gaps, in all tables or in one."],
        ["Ready to print", "PDF on Letter or A4, with lines for a name and a date."],
        ["New gaps each time", "no two practice sheets have to be the same."],
      ],
    },
    uses: {
      title: "Use the chart at home and in class",
      lead: "What works well, and for how long.",
      items: [
        ["home", "Five minutes a day", "Take one table at a time and begin with 2, 5 and 10. Short and often works better than an hour on Sunday."],
        ["school", "In the classroom", "Put it on the big screen and point at a number. Ask what the field looks like before you show it."],
        ["print", "Worksheets", "Print the sheet with gaps for practice, and the empty one for a test. The full chart is the answer key."],
        ["study", "Looking for patterns", "Look at the 9s, or at the numbers on the diagonal. 1, 4, 9, 16: these are the square numbers."],
      ],
    },
    close: {
      title: "Start with one number",
      text: "Point at 7 × 8 at the top of this page and see what 56 looks like. Then try the gaps, or print a sheet for tomorrow. It is free for home and school, without a watermark.",
      button: "Open the chart",
    },
  },
  "education/typing-test": {
    intro:
      "How fast do you really type, and which keys slow you down? This free typing test starts with your first letter and hides everything else, so that you can concentrate. Type words, sentences, numbers or a text of your own, from 15 seconds to 5 minutes. At the end you see your speed, your mistakes and the keys you missed, and one click makes a practice from exactly these.",
    how: ["How to test your typing speed in three steps", "Choose a text, type for a minute and read your words a minute. One word is five letters, and only words without a mistake count."],
    features: ["Features of our free typing test", "It measures, and then it helps."],
    why: {
      title: "Benefits of typing faster",
      points: [
        ["Your hands keep up", "the sentence is on the screen before you forget it."],
        ["Less looking down", "you see a mistake at once, because your eyes are on the text."],
        ["It adds up", "at 60 words a minute instead of 40, a page of 300 words takes 5 minutes and not 7½."],
      ],
    },
    here: {
      title: "Benefits of using this test",
      points: [
        ["Practice made for you", "words with the letters that went wrong."],
        ["Someone to race", "a second cursor runs at the average speed, or at your own best."],
        ["Shows the right finger", "turn on the keys, and see which one comes next."],
        ["Your best is kept", "in this browser, and never on a server."],
      ],
    },
    uses: {
      title: "Typing tests for every day",
      lead: "What to choose, and how long.",
      items: [
        ["work", "Applying for a job", "Some jobs ask for a speed. Take the sentences for 1 minute, three times, and use the middle result."],
        ["school", "Learning with ten fingers", "Turn on “Show the keys” and go slowly. Ten minutes a day, and accuracy first."],
        ["sum", "Numbers and data", "Choose numbers if you fill in tables all day. It is a skill of its own, and most people are slower there."],
        ["keyboard", "Trying a new keyboard", "Use “Same text” on the old one and on the new one. To check each key, there is the [Keyboard Tester](network-web/keyboard-tester)."],
      ],
    },
    close: {
      title: "Ready? Just start typing",
      text: "Click the text at the top of this page, and the clock waits for your first letter. One minute is enough for a good result. It is free, and nobody else sees it.",
      button: "Start the test",
    },
  },
};
