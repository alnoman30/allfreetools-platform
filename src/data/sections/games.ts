import type { PageSections } from "../types";

export const gameSections: Record<string, PageSections> = {
  "fun-games/2048-game": {
    intro:
      "Slide, join, and try not to run out of room. In 2048, equal tiles become one with double the number, until a 2048 appears on the board. Play it free in your browser, on a small, a normal or a large board, and take back a move when your finger was faster than your head. Your game is kept, so you can close the page and go on later. There is no app to install and no account to create.",
    how: ["How to play 2048 in three steps", "Press an arrow key or swipe, and all tiles slide that way. Two equal tiles that meet become one. Reach 2048 before the board is full."],
    features: ["Features of our free 2048 game", "The game you know, with a few things that make it friendlier."],
    why: {
      title: "Why people love 2048",
      points: [
        ["Learned in a minute", "there is one rule, and four directions to go."],
        ["Good for a short break", "you can stop after any move, and nothing is lost."],
        ["It makes you plan", "the next move is easy, and the one after that is the game."],
        ["Never the same", "new tiles appear by chance, so no plan works twice."],
      ],
    },
    here: {
      title: "Benefits of playing it here",
      points: [
        ["Three boards", "3 x 3 for a quick round, 4 x 4 for the classic, and 5 x 5 for a long one."],
        ["Undo", "take back up to 20 moves, or bring back a game you left by mistake."],
        ["Keeps your game", "each board remembers its own state and its own best score."],
        ["Keys, mouse or finger", "it plays the same on a computer and on a phone."],
      ],
    },
    uses: {
      title: "Four ways to play it",
      lead: "Pick the board that fits the time you have.",
      items: [
        ["timer", "Two minutes to spare", "Take the small board. The goal there is 256, and a round is over quickly."],
        ["trophy", "Your first 2048", "Stay on the normal board and keep the largest tile in one corner. Use Undo while you learn, and go without it later."],
        ["night", "A quiet evening", "On the large board there is room for mistakes. See how far you get after 2048."],
        ["study", "Powers of two", "For children who learn to double: 2, 4, 8, 16 and so on come by themselves while they play."],
      ],
    },
    close: {
      title: "Play a round of 2048",
      text: "The board is at the top of this page, with two tiles on it. Slide them together and see where it goes. It is free, and your best score stays in this browser.",
      button: "Play 2048",
    },
  },
  "fun-games/snake-game": {
    intro:
      "The snake is hungry, and it only gets longer. Steer it to the apples with the arrow keys, by swiping or with the buttons, and do not bite your own tail. Choose slow, normal or fast, and decide if the walls are solid or let you through. The game is free, runs in your browser on computers and phones, and keeps your best score for every speed.",
    how: ["How to play Snake in three steps", "Press an arrow to start, eat the apples, and stay away from the walls and your own tail. Every apple makes the snake one square longer."],
    features: ["Features of our free Snake game", "An old favorite with smooth turns and your own rules."],
    why: {
      title: "Why people still play Snake",
      points: [
        ["No rules to read", "you know what to do after the first apple."],
        ["Gets harder by itself", "you make the problem longer with every success."],
        ["Trains quick thinking", "you have to see the way out before you go in."],
      ],
    },
    here: {
      title: "Benefits of playing it here",
      points: [
        ["Quick turns count", "two keys right after each other make two turns, and none is lost."],
        ["Three speeds, walls or none", "every mix has a best score of its own."],
        ["Made for phones too", "the board is tall there, and you can steer without lifting your finger."],
        ["Pauses by itself", "when you switch to another tab, the snake waits."],
      ],
    },
    uses: {
      title: "Four ways to play it",
      lead: "Set the speed and the walls to suit the moment.",
      items: [
        ["game", "Your first round", "Choose slow and switch the walls off. You learn to steer before you learn to plan."],
        ["trophy", "A high score", "Stay with normal and go up and down in neat rows. Keep one free lane to the other side."],
        ["people", "Against a friend", "Agree on speed and walls, then take turns on the same device. The best score stays on the screen."],
        ["clock", "A break at work", "Press the space bar to pause. Nothing is lost when someone walks in."],
      ],
    },
    close: {
      title: "Start the snake",
      text: "Press an arrow key at the top of this page, and it is off. Free, without an app or an account, and the next apple is never far.",
      button: "Play Snake",
    },
  },
  "fun-games/tic-tac-toe": {
    intro:
      "Three in a row, and you win. Play tic tac toe against the computer on three levels, or against a friend on the same screen. Easy lets you win, medium makes you think, and hard has never lost a game. It works with a mouse, a finger or the number pad, it is free, and it is called noughts and crosses in some parts of the world.",
    how: ["How to play tic tac toe in three steps", "Choose who you play, take turns putting X and O on the board, and get three in a row across, down or diagonally."],
    features: ["Features of our free tic tac toe", "Nine squares, three levels and no waiting."],
    why: {
      title: "Why it is still a good game",
      points: [
        ["Everyone can play", "small children learn it in a minute, and adults remember it."],
        ["Teaches looking ahead", "you have to see what the other side wants before you move."],
        ["Over in a minute", "there is always time for another round."],
      ],
    },
    here: {
      title: "Benefits of playing it here",
      points: [
        ["Three honest levels", "easy is random, medium wins and blocks, and hard checks every game that can still happen."],
        ["Fair starts", "X and O take turns with the first move."],
        ["Two on one screen", "pass the phone, or sit next to each other."],
        ["Plays from the keyboard", "the number pad is laid out like the board."],
      ],
    },
    uses: {
      title: "Four ways to play it",
      lead: "Which level to take, and when.",
      items: [
        ["baby", "With small children", "Start on easy, or play against them yourself. Ask why before every move, and they soon see the traps."],
        ["school", "In class", "Medium on the big screen, and the whole class decides. It is a short lesson in planning."],
        ["sum", "To learn the trick", "Play hard and try for a draw every time. Take the middle if they start in a corner, and a corner if they start in the middle."],
        ["food", "To settle something", "Best of five decides who does the dishes. If you want pure luck instead, [Flip a Coin](generators/flip-a-coin)."],
      ],
    },
    close: {
      title: "Play a round now",
      text: "Pick a level at the top of this page and take the first square. It is free, and a round is over before the kettle boils.",
      button: "Play tic tac toe",
    },
  },
  "fun-games/cps-test": {
    intro:
      "How many times can you click in five seconds? This free CPS test counts your clicks per second with the mouse, a finger or the space bar, over any time from one second to a minute. A chart shows how your pace changed, and your best result is kept for each length. There is nothing to install, and your first click starts the clock.",
    how: ["How to test your clicks per second in three steps", "Choose a length, click the field as fast as you can, and read the result. Clicks per second are the clicks divided by the seconds."],
    features: ["Features of our free CPS test", "More than one number: it shows where you were fast and where you got tired."],
    why: {
      title: "Benefits of knowing your click speed",
      points: [
        ["See if practice helps", "a number tells you more than a feeling."],
        ["Compare mice", "a light button can make a real difference, and the test shows it."],
        ["Find your length", "some people sprint, others last a full minute."],
      ],
    },
    here: {
      title: "Benefits of using this test",
      points: [
        ["Counts every real press", "both mouse buttons, several fingers and the space bar. A key that is held down counts once."],
        ["A chart of your pace", "with your fastest second, wherever it was."],
        ["A best score for each length", "so you only compare what can be compared."],
        ["Free and private", "results stay in your browser."],
      ],
    },
    uses: {
      title: "What people use a CPS test for",
      lead: "And which length to choose.",
      items: [
        ["game", "Games with quick clicks", "Train with 5 or 10 seconds, the same each day. Stop when your hand gets stiff."],
        ["laptop", "Trying a new mouse", "Do three tests with the old one and three with the new one, and compare the middle results."],
        ["people", "A contest with friends", "Agree on one finger and 10 seconds. Without that, someone will use both hands."],
        ["repair", "A button that fails", "If the count is far too high or too low, the button may be worn. For keys, there is the [Keyboard Tester](network-web/keyboard-tester)."],
      ],
    },
    close: {
      title: "Test your click speed now",
      text: "Choose a length at the top of this page and click the yellow field. Five seconds later you know. It is free, and your best result waits for the next try.",
      button: "Start the test",
    },
  },
  "fun-games/magic-8-ball": {
    intro:
      "Should you, or should you not? Think of a yes or no question, shake the ball, and read what comes up in the window. This free online 8 ball gives one of 20 answers, and each is equally likely. Tap it, press the space bar, or shake your phone for real. Your questions stay on your own screen, and the ball does not remember them.",
    how: ["How to ask the magic 8 ball in three steps", "Ask something that can be answered with yes or no, shake the ball, and wait for the answer to rise in the window."],
    features: ["Features of our free magic 8 ball", "A ball that turns, answers and keeps a secret."],
    why: {
      title: "Why it is fun to ask",
      points: [
        ["It breaks the tie", "when both options are fine, any answer helps."],
        ["It shows what you want", "if you are sorry about a no, you know your answer already."],
        ["It is good for a laugh", "the best questions are the silly ones."],
      ],
    },
    here: {
      title: "Benefits of this ball",
      points: [
        ["Really random", "the chance comes from the same part of your browser that makes secure keys."],
        ["Fair to both sides", "10 answers mean yes, 5 mean no and 5 leave it open. You can read that here, so nobody is fooled."],
        ["Shake it for real", "on a phone, switch on shaking and give it a good one."],
        ["Keeps your questions", "they gather below the ball, and are gone when you close the page."],
      ],
    },
    uses: {
      title: "When to ask the ball",
      lead: "It is a toy, so give it questions that a toy may decide.",
      items: [
        ["party", "At a party", "Everyone asks one question out loud. Whoever gets a clear no has to ask the next one."],
        ["food", "Dinner tonight", "Ask about one thing at a time: should we have pizza? For two options, [Flip a Coin](generators/flip-a-coin) fits better."],
        ["pen", "Ideas for a story", "Let the ball decide what your character does next. It is a quick way out of a stuck page."],
        ["school", "A lesson about chance", "Write down 40 answers and count the yeses. Then talk about why it is not exactly half."],
      ],
    },
    close: {
      title: "Ask your question",
      text: "The ball is at the top of this page. Think of something, shake it, and see what it says. It is free, and it never gets tired of being asked.",
      button: "Shake the ball",
    },
  },
};
