import type { ToolContent } from "./types";

/** What the game pages say under the game. */
export const gameContent: Record<string, ToolContent> = {
  "fun-games/2048-game": {
    title: "2048 Game: Play Online, with Undo",
    lead: "Slide the tiles, join equal numbers, and work your way up to 2048.",
    steps: [
      { title: "Slide the tiles", body: "Press an arrow key, or swipe on the board. All tiles move at once, as far as they can." },
      { title: "Join equal numbers", body: "Two tiles with the same number become one with their sum. After every move, a new 2 or 4 appears." },
      { title: "Make 2048", body: "The game ends when the board is full and nothing can be joined. After 2048 you can keep going." },
    ],
    faqs: [
      { question: "How does the score work?", answer: "Each time two tiles join, you get the number on the new tile. Joining two 8s gives 16 points. New tiles that appear give nothing." },
      { question: "Can I take back a move?", answer: "Yes, up to 20 moves. Press Undo or the U key. It also brings back the last game if you started a new one by mistake." },
      { question: "What is the best strategy?", answer: "Keep your largest tile in one corner and never move it out. Slide in two directions most of the time, for example left and down, and use the others only when you have to." },
      { question: "Is every game winnable?", answer: "Nobody can promise that, because new tiles appear by chance. With a good plan, most games on the 4 × 4 board can be won, and the 5 × 5 board is much easier." },
      { question: "Why is the goal 256 on the small board?", answer: "Nine squares are too few for 2048. The largest tile that fits there is 1024, and 256 is already a good game." },
      { question: "Is my game saved?", answer: "Yes, in this browser. Close the page and come back later, and the board is as you left it. Each board size has its own game and its own best score." },
      { question: "How often does a 4 appear?", answer: "One time in ten. The other nine times it is a 2. The square is picked at random from the free ones." },
    ],
    about: [
      "Gabriele Cirulli wrote 2048 in 2014, in one weekend, and gave the code away for free. It grew out of similar games, 1024 and Threes. This is our own version with other colors, three board sizes and undo.",
      "The largest tile that is possible on the 4 × 4 board is 131,072. You would need a perfect game and a lot of luck for it.",
    ],
  },
  "fun-games/snake-game": {
    title: "Snake Game: Play Online, Free",
    lead: "Steer the snake to the apples. It grows with every one, so mind your tail.",
    steps: [
      { title: "Start with an arrow", body: "Press an arrow key or W, A, S and D. On a phone, swipe on the board or use the buttons below it." },
      { title: "Eat the apples", body: "Every apple is one point, and makes the snake one square longer." },
      { title: "Do not crash", body: "The game ends if you hit a wall or bite yourself. Switch the walls off to come back on the other side." },
    ],
    faqs: [
      { question: "How do I pause?", answer: "Press the space bar or P, or use the Pause button. The game also pauses by itself when you switch to another tab or window." },
      { question: "Can I play on a phone?", answer: "Yes. The board is tall there, to fit the screen. Swipe on it, and keep your finger down to turn again and again. The four buttons under the board work too." },
      { question: "Does the snake get faster?", answer: "No. It keeps the speed you choose: slow, normal or fast. It only gets longer, which is hard enough." },
      { question: "What do the walls do?", answer: "With solid walls, the edge ends the game. Without them, the snake leaves on one side and comes back on the other. Both have their own best scores." },
      { question: "How do I get a high score?", answer: "Stay near the edge and leave the middle free. When the snake is long, go up and down in neat rows, so there is always a way out." },
      { question: "What is the highest score?", answer: "All squares but the three of the snake at the start. On a computer that is 27 by 13 squares, so 348 apples. On a phone the board is tall and has fewer." },
      { question: "Are my scores saved?", answer: "Your best score for every speed is kept in this browser. It is not sent to us, and other people do not see it." },
    ],
    about: [
      "Games like this have been around since Blockade, an arcade game from 1976. Many people know it from Nokia phones, which came with Snake from 1997.",
      "Quick turns are not lost here. If you press two keys right after each other, the snake makes both turns, one square after the other.",
    ],
  },
  "fun-games/tic-tac-toe": {
    title: "Tic Tac Toe: Against the Computer or a Friend",
    lead: "Get three in a row before the other side does. Alone, or two on one screen.",
    steps: [
      { title: "Choose who you play", body: "The computer on easy, medium or hard, or a friend next to you." },
      { title: "Take a square", body: "Click or tap it. With a keyboard, use the arrow keys, or the number pad, which is laid out like the board." },
      { title: "Get three in a row", body: "Across, down or diagonally. If the board is full and nobody has three, it is a draw." },
    ],
    faqs: [
      { question: "Can I beat the hard level?", answer: "No, and nobody can. It looks at every game that is still possible and picks a square that cannot lose. If you play well too, every round ends in a draw." },
      { question: "How do I never lose?", answer: "If you can win, do it. If the other side has two in a row, block it. If they start in a corner, take the middle. If they start in the middle, take a corner." },
      { question: "Who starts?", answer: "X starts the first round. After that you take turns, because the first move is a real advantage." },
      { question: "What do the levels do?", answer: "Easy picks any free square. Medium takes a win and blocks yours, but does not plan ahead. Hard never makes a mistake." },
      { question: "Can we play on two phones?", answer: "Not yet. Two players share one screen and take turns. Nothing is sent over the internet." },
      { question: "Is it the same as noughts and crosses?", answer: "Yes. That is its name in the United Kingdom. The rules are the same." },
      { question: "Is the score saved?", answer: "It counts while the page is open. It starts again when you change the level or the side you play." },
    ],
    about: [
      "There are 255,168 ways a game can go. That sounds like a lot, but a computer checks them in a moment, which is why the hard level cannot be beaten.",
      "Tic tac toe is a solved game: if neither side makes a mistake, it is always a draw. In 1952, a computer in Cambridge played it on a screen as OXO, one of the first video games.",
    ],
  },
  "fun-games/cps-test": {
    title: "CPS Test: Clicks per Second",
    lead: "See how fast you can click, with your mouse, your finger or the space bar.",
    steps: [
      { title: "Choose how long", body: "From 1 second to a full minute. Most people compare 5 or 10 seconds." },
      { title: "Click the yellow field", body: "Your first click starts the clock. Then click as often as you can, anywhere on the field." },
      { title: "See your speed", body: "You get the clicks per second and a chart of how your pace changed. Your best result is kept for each length." },
    ],
    faqs: [
      { question: "How is the speed worked out?", answer: "The clicks divided by the seconds. 42 clicks in 5 seconds are 8.4 clicks per second. The first click counts, because it starts the clock." },
      { question: "What is a good result?", answer: "It depends on your mouse, your finger and how long you click. The best number to beat is your own. The animals on this page are our own scale and only meant for fun." },
      { question: "Why is my result better over 1 second?", answer: "Your hand gets tired. Almost everyone starts fast and slows down, which you can see in the chart. So only compare tests of the same length." },
      { question: "Do both mouse buttons count?", answer: "Yes, and on a phone every finger counts. If you compare with a friend, agree on one way first." },
      { question: "Can I hold the space bar down?", answer: "No. Only real presses count, not the repeats of a key that is held." },
      { question: "Can clicking fast hurt my hand?", answer: "It can if you do a lot of it. Take breaks, and stop if your hand or your arm hurts." },
      { question: "Are my results saved?", answer: "The best one for each length stays in this browser. The list of your last tests is gone when you close the page." },
    ],
    about: [
      "CPS stands for clicks per second. Players use it to train for games in which quick clicks matter, and some people just want to know.",
      "Your fastest second is the most clicks within any one second of the test, and it does not have to start on a full second. That is why it can be higher than every bar in the chart.",
    ],
  },
  "fun-games/magic-8-ball": {
    title: "Magic 8 Ball Online: Ask a Yes or No Question",
    lead: "Think of a yes or no question, shake the ball, and see what comes up.",
    steps: [
      { title: "Ask your question", body: "Type it, or just think of it. It should be one that can be answered with yes or no." },
      { title: "Shake the ball", body: "Tap it, press the button or hit the space bar. On a phone, you can shake for real if you switch that on." },
      { title: "Read the answer", body: "It comes up in the round window. Your questions and answers gather below, so you can compare them." },
    ],
    faqs: [
      { question: "How does the ball decide?", answer: "By chance. It picks one of 20 answers, and each is equally likely. It does not read your question, so asking again can give another answer." },
      { question: "How often does it say yes?", answer: "Half of the time. Of the 20 answers, 10 mean yes, 5 mean no, and 5 leave it open." },
      { question: "Should I do what it says?", answer: "Only if it does not matter much. It is a toy. For anything about your health, your money or other people, talk to someone who knows about it." },
      { question: "Can you see my question?", answer: "No. It stays on this page, and it is gone when you close it. The ball works without the internet once the page is open." },
      { question: "Shaking my phone does nothing. Why?", answer: "Switch on Shake your phone first. An iPhone then asks if it is allowed. If you said no, tap the ball instead." },
      { question: "Can I use it to choose between two things?", answer: "Ask about one of them: Should we have pizza? For two names of your own, Flip a Coin fits better." },
    ],
    about: [
      "The answers were written for this page, and the ball was drawn for it. This page is not connected to Mattel, which makes the Magic 8 Ball toy and owns that name.",
      "The chance comes from the cryptographic generator of your browser, the same one that Flip a Coin uses. The answer is picked at the moment the ball stops.",
    ],
  },
};
