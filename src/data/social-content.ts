import type { ToolContent } from "./types";

/** What the pages of Social Media say under the tool. */
export const socialContent: Record<string, ToolContent> = {
  "social-media/discord-timestamp-generator": {
    title: "Discord Timestamp Generator: All 9 Styles",
    lead: "Pick a time and copy its code. In your message, everyone sees it on their own clock.",
    steps: [
      { title: "Pick the time", body: "Choose the date, the time and the place that it is meant for. It starts with your own time zone." },
      { title: "See it from elsewhere", body: "The list on the side shows the hour in other cities, and if it is night there. Pick a city to read the texts the way people there do." },
      { title: "Copy and paste", body: "Pick a line to copy its code, or write the whole message here. Discord turns the code into a time when you send it." },
    ],
    faqs: [
      { question: "What is a Discord timestamp?", answer: "A short code, such as <t:1798797600:F>. Discord shows it as a date or a time, and every reader sees it in their own time zone and language. The number counts the seconds since January 1, 1970." },
      { question: "What do the letters at the end mean?", answer: "They choose the style. F is the day, the date and the time, f leaves out the day, and R says how long it is from now, such as “in 3 hours”. t and T are times, d and D are dates, and s and S are a short date with the time. Without a letter, Discord takes f." },
      { question: "How do I make a countdown?", answer: "Take the line with the time left. Its code ends with R. It changes by itself from “in 3 hours” to “in 10 minutes”, and later to “2 days ago”." },
      { question: "Does Discord have this built in?", answer: "Yes, since February 2026 you can type @time in a message. This page helps when the time belongs to another time zone, when you want to compare all nine styles, or when you write the message before you post it." },
      { question: "What happens when the clocks change?", answer: "We take the rules of the place you chose, for the date you chose. If an hour is skipped or comes twice that night, the page tells you which one the code takes." },
      { question: "Why does it look a little different in my Discord?", answer: "Discord writes dates in the language that is set in the app, so the order and the words can change. The time itself is always the same." },
      { question: "Is anything uploaded?", answer: "No. The codes are made in your browser. Only your list of cities is kept there for the next visit." },
    ],
    about: [
      "The code holds one moment, not a time of day. That is why nobody has to work out a time zone, and why a wrong zone on this page gives a wrong time for everyone. Check the line with your own city before you post.",
      "All nine styles follow the list that Discord has for developers, checked in January 2027. This page is not made by Discord.",
    ],
  },
  "social-media/instagram-fonts": {
    title: "Instagram Fonts for Bios, Captions and Names",
    lead: "Write your bio, pick a look and see it in a profile. Then copy it and paste it into Instagram.",
    steps: [
      { title: "Write your text", body: "Choose bio, caption or name. The page counts the characters and warns you before it gets too long." },
      { title: "Pick a look", body: "It changes all of your text. Select a word first, and only that word changes, so you can mix." },
      { title: "Copy and paste", body: "Copy the text, open Instagram and paste it. The letters keep their look, because they are letters of their own." },
    ],
    faqs: [
      { question: "How do I change the font in my Instagram bio?", answer: "Instagram has no setting for it. Write the bio here, pick a look and copy it. Then open your profile, choose Edit profile, and paste it into the bio." },
      { question: "Can I use these letters in my user name?", answer: "No. A user name can only have plain letters, numbers, periods and underscores. The name above your bio is another field, and it takes them." },
      { question: "How long can my bio be?", answer: "150 characters. A caption can have 2,200. Instagram does not say if a styled letter counts as one or as two, so the page tells you when it could become too long." },
      { question: "Will people still find me?", answer: "A search for your name may not find styled letters, because for a computer they are other letters. Keep your name and the words that people look for plain." },
      { question: "Do links and hashtags still work?", answer: "Yes, because we leave them plain. A hashtag in styled letters would not lead anywhere." },
      { question: "Why do some people see boxes?", answer: "Their phone does not know these letters. That happens on older devices. Bold, cursive and small caps are known by most of them, bubbles and squares by fewer." },
      { question: "Can everyone read it?", answer: "Not everyone. Screen readers may skip these letters or read each one with a long name. Use them for a few words, and keep dates, prices and contacts plain." },
      { question: "Is my text uploaded?", answer: "No. The work is done in your browser, and your text never reaches us. It is gone when you close the page." },
    ],
    about: [
      "These are not fonts. Unicode, the list of all letters that computers share, has bold, cursive and round letters for math and other uses. We swap each letter for its sister there, and accents stay where they are.",
      "The limits of Instagram were checked in January 2027. This page is not made by Instagram.",
    ],
  },
};
