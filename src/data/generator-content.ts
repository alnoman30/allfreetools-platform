import type { ToolContent } from "./types";

/** What the generator pages say under the tool. */
export const generatorContent: Record<string, ToolContent> = {
  "generators/flip-a-coin": {
    lead: "Heads or tails in one tap. Use your own names, play best of 3, or flip thousands.",
    steps: [
      { title: "Name the sides, or don’t", body: "Leave it at Heads or Tails, or type what you are choosing between, such as Pizza and Burgers." },
      { title: "Choose how to play", body: "One flip, best of 3, 5 or 7, or up to 10,000 coins at once." },
      { title: "Flip", body: "Tap the coin, press the button or hit the space bar. The score below keeps count until you start over." },
    ],
    faqs: [
      { question: "Is it really 50/50?", answer: "Yes. Every flip is one random bit from your browser’s cryptographic generator, so both sides are equally likely. The result is fixed before the coin takes off, and the animation only shows it." },
      { question: "How does best of 3 work?", answer: "You flip three times, and the side that comes up most wins the match. Best of 5 is five flips and best of 7 is seven. The number is always odd, so there is never a tie." },
      { question: "Why did I get the same side five times in a row?", answer: "That is normal. A coin does not remember its last flip. In five flips, all five are the same about once in 16 tries." },
      { question: "Will my friend see the same result when I share the link?", answer: "No. The link holds the names and the rules, not the result, so everyone flips their own coin. To settle something together, flip on one screen that both of you can see." },
      { question: "Can I flip many coins at once?", answer: "Yes, up to 10,000. Up to ten are shown as coins, more as one dot per coin. You get the count and the share of each side." },
      { question: "Is anything saved?", answer: "Your names, flips and score stay on this page and are gone when you close it. The one thing this tool keeps, in your own browser, is whether you turned the sound off." },
    ],
    about: [
      "The coin shows a peacock: its head on Heads, its open tail on Tails. One side is amber and the other green, so you can tell them apart at a glance when many land at once.",
      "A real coin is a little less fair than people think. A team led by the University of Amsterdam recorded 350,757 tosses and found that a coin lands on the side it started on 50.8% of the time. Here there is no starting side that matters, so it stays at 50%.",
    ],
  },
  "generators/qr-code-generator": {
    lead: "Make a QR code for a link, Wi-Fi, a contact and more, in your own colors.",
    steps: [
      { title: "Choose what the code holds", body: "A link, text, Wi-Fi, a contact, an email or a phone number. Then fill in the fields." },
      { title: "Make it yours", body: "Pick the dots and colors, and add a logo if you like. After every change the code is read back, and you see if it would be hard to scan." },
      { title: "Download", body: "PNG for screens, SVG for print." },
    ],
    faqs: [
      { question: "Does the code expire?", answer: "No. Your link or text is stored in the code itself, so it works as long as the page behind the link does. We are not in between." },
      { question: "Can I change the link later?", answer: "No. What is in the code stays in it. If the address may change, use a link on your own site that you can forward." },
      { question: "Can I see how often it was scanned?", answer: "Not with this kind of code, because nothing is sent to us. You can add a tag to your link, such as ?from=poster, and look for it in your website’s own statistics." },
      { question: "How large should I print it?", answer: "At least 2 cm wide for something people hold in their hand. For a poster, about a tenth of the distance people stand away. Keep the empty border, and test it with a phone before you print many." },
      { question: "Is my Wi-Fi password safe?", answer: "It is put into the code in your browser and not sent to us. Anyone who can scan the code can read it, so only hang it where guests may see it." },
    ],
    about: [
      "A QR code is text written as dots. Phones have read them with the normal camera for years, so nobody needs an app.",
      "Part of the code is spare, so it still scans with a scratch or a logo on it. With a logo, this tool uses the strongest level, which can make up for about 30% of the code.",
    ],
  },
  "generators/yes-or-no-wheel": {
    title: "Yes or No Wheel: Spin to Decide",
    lead: "Ask, spin, and let the wheel say yes or no. Add maybe if you want a third way out.",
    steps: [
      { title: "Ask your question", body: "Type it, or just think of it. Choose “Or maybe” if the wheel may stay undecided." },
      { title: "Spin", body: "Press the button, click the wheel, give it a push with your finger or hit the space bar." },
      { title: "Read the answer", body: "The slice under the pointer wins. Every answer goes on the list below, next to your question." },
    ],
    faqs: [
      { question: "Is the wheel fair?", answer: "Yes. All slices have the same size, and one of them is picked by your browser’s cryptographic generator before the wheel starts to move. With five slices each, yes and no both come up half of the time." },
      { question: "Does it matter how hard I push the wheel?", answer: "No. You choose the direction, and that is all. The result does not depend on your push." },
      { question: "Can I make yes more likely?", answer: "Yes. Change the number of slices for each answer. With six slices for yes and two for no, yes comes up three times out of four. The wheel shows the slices, so everyone can see the odds." },
      { question: "Can I spin faster?", answer: "Turn on “Quick spin”. The wheel then stops after about two seconds." },
      { question: "Are my questions saved?", answer: "No. They stay on this page and are gone when you close it. Nothing is sent to us." },
    ],
    about: [
      "A wheel cannot know what is good for you. It can end a discussion about something small, such as who takes out the trash or if there will be dessert.",
      "It also helps in another way. Watch what you hope for while the wheel slows down. Many people know their answer before it stops.",
    ],
  },
  "generators/random-number-wheel": {
    title: "Random Number Wheel: 1 to 10, 100 or 1,000",
    lead: "Spin for a number from any range. For a raffle, let each number come up only once.",
    steps: [
      { title: "Set the range", body: "Type the first and the last number, or take a ready range such as 1–100." },
      { title: "Choose the rules", body: "Turn on “Each number only once” for a raffle. Count in steps of 5 or 10 if you need to." },
      { title: "Spin", body: "Press the button, push the wheel or hit the space bar. The numbers line up below in the order they came." },
    ],
    faqs: [
      { question: "Is every number equally likely?", answer: "Yes. All slices have the same size, and the number is picked by your browser’s cryptographic generator before the wheel moves. The spin only shows it." },
      { question: "How many numbers fit on the wheel?", answer: "Up to 1,000. From about 160 numbers on, the slices get too thin for a label. The middle of the wheel then shows the number under the pointer while it turns." },
      { question: "How do I draw winners for a raffle?", answer: "Give every ticket a number, set the range to match, and turn on “Each number only once”. Spin once for each prize. The list below shows the first, the second and the third number." },
      { question: "Can I get only even numbers?", answer: "Yes. Start at 2 and count in steps of 2. For odd numbers, start at 1 and do the same." },
      { question: "Why did a number come up twice?", answer: "Because each spin starts from scratch. If you do not want that, turn on “Each number only once”." },
      { question: "Does it work with negative numbers or decimals?", answer: "Not on this wheel. It takes whole numbers from 0 to 999,999." },
    ],
    about: [
      "A list of random numbers does the same job in less time. A wheel is for the moments when people are watching: a class, a stream, a party or a prize draw.",
      "Put it on the full screen, turn the sound on, and everyone can follow it from the back of the room.",
    ],
  },
  "generators/icebreaker-questions-generator": {
    title: "Icebreaker Questions Generator for Work, Friends and Class",
    lead: "Draw a card and start talking. 150 questions for work, friends, family and class.",
    steps: [
      { title: "Choose the occasion", body: "Work, friends, class, family, quick ones or questions that go deeper. Or leave it at All." },
      { title: "Add names, if you like", body: "Each card then calls on someone. Everybody gets a turn before a name comes back." },
      { title: "Draw a card", body: "Press the button, swipe or use the arrow keys. Tap the heart to keep a good one for later." },
    ],
    faqs: [
      { question: "How many questions are there?", answer: "150 in six groups. The deck is shuffled, and no question comes back until you have seen all the others in that group." },
      { question: "Which ones are good for a meeting?", answer: "Take “Quick ones” if you have two minutes, because they can be answered in a few words. “Work” needs about a minute per person." },
      { question: "Are the questions safe for work?", answer: "They were written for mixed groups. None of them asks about money, health, politics, religion or love. Still, let people pass if they want to." },
      { question: "Can I prepare questions in advance?", answer: "Yes. Tap the heart on the ones you like. They stay in this browser, and you can copy the whole list into your notes." },
      { question: "Are the names I type sent anywhere?", answer: "No. The names and your list are kept in your own browser. Clear the box to remove them." },
    ],
    about: [
      "A good icebreaker is easy to answer and hard to answer with only yes or no. It asks for a small story, not for a secret.",
      "Go first yourself. The first answer sets the length and the tone for all that follow.",
    ],
  },
  "generators/would-you-rather-questions": {
    title: "Would You Rather Questions: Play Alone or as a Group",
    lead: "Two choices, and you have to take one. 120 questions, from silly to hard.",
    steps: [
      { title: "Choose a kind", body: "Funny, food, everyday, for kids, work or hard ones. Or take them all." },
      { title: "Pick a side", body: "Tap the one you would rather do. With “A group votes”, everyone taps once, and the larger side grows." },
      { title: "Go on", body: "Press “Next question” or the space bar. What you chose is listed below." },
    ],
    faqs: [
      { question: "How do we play with a group?", answer: "Choose “A group votes” and put the page on a screen that everyone can see. Each person taps a side, or one person counts hands and taps for all. The numbers are the votes of your group." },
      { question: "Why don’t you show what other visitors chose?", answer: "Because nothing you tap is sent to us, so we do not know. We would rather show no number than one that is made up." },
      { question: "Are the questions fine for children?", answer: "All of them were written to be fine for any age. The group “For kids” is made for children from about six." },
      { question: "How many questions are there?", answer: "120, with 20 in each group. None comes back until you have seen all the others." },
      { question: "Do I really have to choose?", answer: "Those are the rules. The fun starts when you have to explain why." },
    ],
    about: [
      "A good question has two sides that are about equally good or equally bad. If everyone takes the same side, it was too easy.",
      "Ask “why?” after each vote. The reasons are usually better than the choice itself.",
    ],
  },
  "generators/fantasy-name-generator": {
    title: "Fantasy Name Generator: Elves, Dragons, Towns and Worlds",
    lead: "Names for characters, places and worlds, with a hint on how to say them.",
    steps: [
      { title: "Choose what needs a name", body: "An elf, a dwarf, an orc, a human, a fairy, a dragon, a town, a kingdom, a tavern or a whole world." },
      { title: "Set the sound", body: "Pick a length and a first letter. For characters, choose how the name sounds and if there is a last name." },
      { title: "Keep the good ones", body: "Click a name to see it large, copy it, or tap the heart to put it on your list." },
    ],
    faqs: [
      { question: "Can I use the names in my book or game?", answer: "Yes. We claim no rights to them. They are put together by chance, so before you publish something, search the web to see if the name is already in use." },
      { question: "How are the names made?", answer: "From parts. Every kind has its own beginnings, middles and endings, and a few rules drop names that are hard to say. The dots under a name show its parts." },
      { question: "Will I ever run out?", answer: "Hardly. The elves alone have tens of thousands of combinations. Taverns and towns have fewer, about 800 each before you add the longer form." },
      { question: "Why do I not see famous names?", answer: "The best-known names from books, films and games are left out when they come up by chance. The list is not complete, so check a name before you publish it." },
      { question: "Is my list saved?", answer: "Yes, in this browser. It is still there when you come back, and it is not sent to us." },
    ],
    about: [
      "A name that people can say is a name they remember. Read it aloud once. If you stumble, your players or readers will, too.",
      "Give names from the same place something in common, such as an ending. A village of Marens, Torens and Ellens feels real without a word of explanation.",
    ],
  },
  "generators/nickname-generator": {
    title: "Nickname Generator: Cute, Cool, Funny and Gamer Names",
    lead: "Type a name and see what it could turn into.",
    steps: [
      { title: "Type a name", body: "The ideas change while you type. A first name, a last name or the name of your cat will do." },
      { title: "Add something the person likes", body: "This is optional. With “coffee” or “chess”, some of the nicknames will use it." },
      { title: "Choose one", body: "Click an idea to put it on the badge. Copy it, or tap the heart to keep it." },
    ],
    faqs: [
      { question: "Where do the nicknames come from?", answer: "From the name itself. The page takes its first bit or a piece from the middle, and adds an ending or a second word. “Benjamin” turns into Ben, Benny or Benosaurus." },
      { question: "Is the name I type sent to you?", answer: "No. Everything is worked out in your browser. Only the nicknames you keep are stored, and only on your device." },
      { question: "Can I use one as a username?", answer: "Yes, if nobody has it yet. The ones under “Gamer” have no spaces, so most sites accept them as they are." },
      { question: "Why is an idea strange or not nice?", answer: "The ideas are made by rules, not by a person. We filter rude words, but a harmless bit in one language can mean something else in another. Ask before you call someone by a new name." },
      { question: "Does it work with names from any language?", answer: "It works best with names in Latin letters. Accents are fine. Names in other scripts are not shortened, because the rules do not fit them." },
    ],
    about: [
      "Most nicknames are short, easy to call across a street, and end in a vowel. That is why Benjamin becomes Benny in so many places.",
      "The best ones are given by others. So let your friends choose from the list, and see which one sticks.",
    ],
  },
  "generators/random-object-generator": {
    title: "Random Object Generator: Things to Draw, Describe or Guess",
    lead: "Roll for one thing or for twelve. Each of the 223 has a drawing.",
    steps: [
      { title: "Choose how many", body: "One, three, six or twelve. Stay with one group, such as animals, or take a mix." },
      { title: "Roll", body: "Press the button or the space bar. Click one card to exchange only that one, or the lock to hold it." },
      { title: "Keep them hidden", body: "For a guessing game, choose “Keep hidden”. A card then shows its thing only when someone taps it." },
    ],
    faqs: [
      { question: "What can I do with it?", answer: "Draw one thing in two minutes, write a story with three, or let one person describe a hidden thing while the others guess. Teachers use lists like this for vocabulary and for warm-ups." },
      { question: "How many things are there?", answer: "223 in seven groups. Nothing comes up twice in one round, and the things of the last round do not come right back when there are enough others." },
      { question: "How does the lock work?", answer: "Click the lock on a card, and it stays when you roll again. That way you can keep the two that you like and change the third." },
      { question: "Can I use the drawings?", answer: "The drawings are from the Lucide icon set, which is free to use, also for commercial work. Its license is on lucide.dev." },
      { question: "Can I get the names as a list?", answer: "Yes. The copy button below takes all names of the current round." },
    ],
    about: [
      "Three things that have nothing to do with each other are a good start for a story. The mind begins to connect them by itself.",
      "For drawing practice, set a timer and do not start over. Ten quick drawings teach you more than one perfect one.",
    ],
  },
};
