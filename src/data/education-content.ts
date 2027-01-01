import type { ToolContent } from "./types";

/** What the pages of Education say under the tool. */
export const educationContent: Record<string, ToolContent> = {
  "education/gpa-calculator": {
    title: "GPA Calculator for College and High School",
    lead: "Turn your grades and credits into a GPA, weighted or not, and find out what you need next.",
    explain: {
      title: "The GPA formula, with an example",
      lead: "Turn each grade into points and multiply them by the credits of the course. Then share the sum among all credits.",
      formulas: [
        { from: "Points", by: "× credits", to: "Grade points" },
        { from: "All grade points", by: "÷ all credits", to: "GPA" },
      ],
      second: "Then for all courses together",
      examples: [
        { from: "A", sum: "4.0 × 3 credits", to: "12" },
        { from: "A-", sum: "3.7 × 1 credit", to: "3.7" },
        { from: "B+", sum: "3.3 × 4 credits", to: "13.2" },
        { from: "B", sum: "3.0 × 4 credits", to: "12" },
      ],
      method: {
        title: "An example",
        lead: "One semester with the four courses above.",
        steps: [
          { title: "Add up the grade points", body: "Each course with its own credits.", sum: "12 + 3.7 + 13.2 + 12 = 40.9" },
          { title: "Add up the credits", body: "Only courses with a grade count.", sum: "3 + 1 + 4 + 4 = 12" },
          { title: "Divide the two", body: "Round to two places behind the dot.", sum: "40.9 ÷ 12 = 3.41" },
        ],
      },
    },
    steps: [
      { title: "Choose your school", body: "College or high school. In high school, each course also has a level, such as Honors or AP." },
      { title: "Add your courses", body: "A grade and the credits are enough. Names help you to find a course again." },
      { title: "See your GPA", body: "Each course is a block in the picture. The yellow line is your average." },
    ],
    faqs: [
      { question: "What is a GPA?", answer: "The average of your grades, written as a number. It stands for grade point average. On the usual scale, an A is 4.0, a B is 3.0, a C is 2.0, a D is 1.0 and an F is 0." },
      { question: "What is the difference between weighted and unweighted?", answer: "An unweighted GPA treats every course alike and ends at 4.0. A weighted one gives extra points for hard courses, most often half a point for Honors and a full one for AP and IB. So it can go up to 5.0." },
      { question: "Do credits matter?", answer: "Yes. A course with four credits counts four times as much as one with a single credit. If all your courses have the same credits, it makes no difference." },
      { question: "How can I raise my GPA?", answer: "Type the GPA you want under “What do you need next?”. You see the average it takes in your next courses. The more credits you already have, the slower it moves." },
      { question: "Which percent is an A?", answer: "Most schools begin an A at 93 and an A- at 90. A B begins at 83, a C at 73 and a D at 65. Some schools draw the lines elsewhere, so look at your own first." },
      { question: "Does a pass count?", answer: "No. A course that is only passed gives you credits but no points, so your GPA stays the same. Choose “P, passed” for it." },
      { question: "How do I add my earlier semesters?", answer: "Type your GPA and your credits so far in the panel, or add a semester for each of them. The first way is faster." },
      { question: "Are my grades saved?", answer: "Only in this browser, so that they are here when you come back. They are not sent to us. On a shared computer, choose “Clear all” before you leave." },
    ],
    about: [
      "The scale is the one that the College Board shows, with 3.7 for an A- and 3.3 for a B+. Many colleges work out your GPA again by their own rules, so the number on your transcript is the one that counts.",
    ],
  },
  "education/multiplication-chart": {
    title: "Multiplication Chart 1 to 12, 15 or 20",
    lead: "Point at any answer and see where it comes from. Practice with gaps, and print the chart as a PDF.",
    steps: [
      { title: "Point at a number", body: "The row and the column light up, and the colored field shows why 7 × 8 is 56." },
      { title: "Practice", body: "Choose Practice and fill in the gaps, in all tables or in one of them. Each answer is checked at once." },
      { title: "Print it", body: "Save a PDF with all answers, with gaps or empty, on Letter or A4 paper." },
    ],
    faqs: [
      { question: "How do I read a multiplication chart?", answer: "Find the first number on the left and the second one at the top. The answer is where the row and the column meet. For 7 × 8, go along row 7 until you are under the 8: 56." },
      { question: "What is the best way to learn the times tables?", answer: "Begin with 1, 2, 5 and 10, which are easy. Then take 3, 4 and 9. After that, only a few are left: 6 × 6, 6 × 7, 6 × 8, 7 × 7, 7 × 8 and 8 × 8. Five minutes a day work better than an hour a week." },
      { question: "Do children have to learn all 144 answers?", answer: "No. 3 × 8 is the same as 8 × 3, so the two halves of the chart are alike. Up to 12 × 12, 78 different ones are left, and the easy ones are among them." },
      { question: "How do I get an empty chart to fill in?", answer: "Choose “Empty” under “Print it” and save the PDF. It has lines for a name and a date. With “Gaps”, about half of the answers are missing, and they are different each time." },
      { question: "Can I use the PDF in class?", answer: "Yes, as often as you like, at school and at home. There is no watermark on it." },
      { question: "Why are some numbers framed in yellow?", answer: "They are the same answer in another place. 24 stands on the chart six times, because 2 × 12, 3 × 8 and 4 × 6 all make 24, and each of them can be turned round." },
      { question: "Is anything saved?", answer: "No. The chart and the PDF are made in your browser, and nothing is sent to us." },
    ],
    about: [
      "The colored field is more than decoration. 7 × 8 means 7 rows with 8 in each, and the field has exactly that many numbers in it. Children who see this can work out an answer they forgot.",
    ],
  },
  "education/typing-test": {
    title: "Typing Test: How Fast Do You Type?",
    lead: "Type for one minute and see your speed, your mistakes and the keys that need practice.",
    steps: [
      { title: "Choose a text", body: "Single words, sentences, numbers or a text of your own, from 15 seconds to 5 minutes." },
      { title: "Just type", body: "The clock starts with your first letter, and everything else on the page steps back. A second cursor runs along at the average speed." },
      { title: "Practice what went wrong", body: "You see your speed, your mistakes and the keys you missed. One click gives you words with exactly these letters." },
    ],
    faqs: [
      { question: "What is a good typing speed?", answer: "In a study with 168,000 people, the average was 52 words a minute, and most were between 30 and 60. With 60 or more you are faster than most. The fastest ones reached 120." },
      { question: "How are words a minute counted?", answer: "One word is five letters, and a space counts as a letter. So “typing” is a little more than one word. That way, a text with long words is not harder than one with short words." },
      { question: "Do mistakes change my speed?", answer: "Yes. Only words without a mistake count, as in most typing tests. “With mistakes counted in” shows you how fast your fingers were." },
      { question: "Should I correct my mistakes?", answer: "If you notice one at once, yes: a wrong word counts nothing. If you are already two words further, go on. The mistake still counts against “Right at once”." },
      { question: "Who is the second cursor?", answer: "It moves at 52 words a minute, the average of the study. If it is behind you, you are faster. Later you can race your own best, or turn it off below the text." },
      { question: "What does “Even pace” mean?", answer: "How steady you were. At 100%, every second was as fast as the others. A low number means that you typed in bursts, with stops between them." },
      { question: "How do I get faster?", answer: "Slow down until you are right, then speed comes by itself. Use all fingers, look at the screen and not at your hands, and practice the keys the test shows you. “Show the keys” tells you which finger comes next. Ten minutes a day are enough." },
      { question: "Which fingers go where?", answer: "Put your left hand on A, S, D and F, and your right hand on J, K, L and the semicolon. F and J have a small bump, so you find them without looking. Both thumbs share the space bar." },
      { question: "Can I take the test on a phone?", answer: "Yes. Tap the text, and the keyboard of your phone opens. Words that your phone finishes for you make the result look faster than it is." },
      { question: "Is what I type saved?", answer: "No. Only your best speeds are kept, in this browser. Your own text and everything you type stay on the page and are gone when you close it." },
    ],
    about: [
      "All sentences were written for this site, so nobody knows them by heart. “Same text” gives you the same words again, if you want to see how much better you get.",
      "The study is by Aalto University and the University of Cambridge from 2018. Most of the people in it were young and interested in typing, so the average of all people is probably lower.",
    ],
  },
};
