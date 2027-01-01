import type { ToolContent } from "./types";

const stays = "No. The work is done in your browser, and your text never reaches us. It is gone when you close the page.";
const readers = "Often badly. Screen readers may skip these letters or read each one with its long name. Keep names, links, prices and anything important in plain letters.";
const boxes = "The app or the font on that device does not know the letters. That happens on older phones and in some programs. Try another style, or keep the plain text.";

/** What the pages of Writing & Text say under the tool. */
export const textContent: Record<string, ToolContent> = {
  "text/character-counter": {
    title: "Character Counter: Letters, Words and Limits",
    lead: "Type or paste your text. See the characters, the words and the limits of X, Instagram, Google and more.",
    steps: [
      { title: "Add your text", body: "Type it, paste it or open a text file. The numbers follow while you write." },
      { title: "Choose a limit", body: "Pick an app, such as X or Instagram. What is too long turns red in your text." },
      { title: "Shorten and copy", body: "The line shows how much room is left. Then copy your text and post it." },
    ],
    faqs: [
      { question: "Do spaces count as characters?", answer: "Yes, almost everywhere. That is why the large number counts them. Next to it you see the number without spaces, which some schools and publishers ask for." },
      { question: "How long can a post on X be?", answer: "280 characters. Every link counts as 23, however long it is, and an emoji counts as 2. We count it the same way. People who pay for X can write longer posts." },
      { question: "How long can an Instagram caption be?", answer: "2,200 characters, and 150 for the bio. In the feed, only the first line or two can be seen before “more”, so begin with what matters." },
      { question: "How many characters fit into a text message?", answer: "160. With one emoji or an unusual letter in it, only 70 fit. Longer messages are sent in parts, and each part is a little shorter: 153 or 67." },
      { question: "How many words are in 1,000 characters?", answer: "About 160 to 200 in English, with spaces. An average word has nearly five letters, and one space follows." },
      { question: "How is the reading time worked out?", answer: "We take 238 words a minute, an average for adults who read English silently, and 150 words a minute for speaking. Hard texts take longer." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: [
      "An emoji is one character here, because that is what you see. Inside a computer it can be more than ten. Apps do not agree on this, so each limit is counted the way that app does it.",
      "The limits were checked in December 2026. Apps change them now and then.",
    ],
  },
  "text/syllable-counter": {
    title: "Syllable Counter for Poems, Haiku and Songs",
    lead: "Write your lines and see the syllables of each one. Check a haiku, or find out how easy your text is to read.",
    steps: [
      { title: "Write or paste your text", body: "One word is enough. For a poem, begin a new line where the poem does." },
      { title: "See each line", body: "The number stands next to the line, and one arc is drawn for each syllable." },
      { title: "Change what you say differently", body: "Tap a word, such as “fire”, and choose how many syllables it has for you." },
    ],
    faqs: [
      { question: "What is a syllable?", answer: "A part of a word with one vowel sound. “Cat” has one, “water” has two and “banana” has three. Put your hand under your chin and say the word: your jaw drops once for each syllable." },
      { question: "How many syllables does a haiku have?", answer: "17 in the form that schools teach: 5, 7 and 5 in three lines. Choose haiku above, and the page tells you which line is too long or too short." },
      { question: "How sure is the count?", answer: "We compared it with the pronouncing dictionary of Carnegie Mellon University. The 48,000 most common words in it give the same number here. Names and new words follow a rule that is right more than 9 times out of 10." },
      { question: "Why do some words have two answers?", answer: "Because people say them differently. “Fire” is one syllable for many and two for others, and “every” can be two or three. Tap the word and choose yours." },
      { question: "What does “easy to read” mean?", answer: "It is the Flesch score from 0 to 100. Short sentences and short words give a high score. A text with 60 or more is plain English that most teenagers can read." },
      { question: "Does it work in other languages?", answer: "Not well. The rules and the dictionary are for American English." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: [
      "The word list was made from the CMU Pronouncing Dictionary, which is free to use. It holds how Americans say a word, and we only keep the ones that do not follow the usual rules.",
    ],
  },
  "text/cursive-text-generator": {
    title: "Cursive Text Generator: Copy and Paste",
    lead: "Type a name or a line and get it in cursive. Copy it into a bio, a caption or a chat.",
    steps: [
      { title: "Type your text", body: "A name, a wish or a short line looks best." },
      { title: "Pick a style", body: "Cursive, fine cursive, italic or Old English. Put hearts, stars or flowers around it if you like." },
      { title: "Copy it", body: "Paste it where you want it. It stays cursive, because the letters are cursive and not the font." },
    ],
    faqs: [
      { question: "Where can I use cursive text?", answer: "In most places where you can type: Instagram, Facebook, X, WhatsApp, Discord, YouTube and many games. Some apps allow only plain letters in a user name." },
      { question: "Is this a font?", answer: "No. These are letters of their own, like an emoji is a sign of its own. They come from Unicode, the list of all signs that computers know, where they were added for mathematics." },
      { question: "Why do I see empty boxes?", answer: boxes },
      { question: "Why do numbers and accents stay the same?", answer: "Unicode has only the letters A to Z in cursive. A number stays as it is, and an accent is put on top of the cursive letter where that is possible." },
      { question: "Can screen readers read it?", answer: readers },
      { question: "Can I use it for a logo or a tattoo?", answer: "Better not. The letters look a little different on each device, because every system draws them its own way. For print, choose a real script font and check its licence." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: ["A few of the fine cursive letters look a little different, such as B, E and F. They were in Unicode before all the others, and each font draws them in its own way."],
  },
  "text/bold-text-generator": {
    title: "Bold Text Generator for Posts and Bios",
    lead: "Make words bold or italic where there is no button for it: LinkedIn, Instagram, X, Facebook and chats.",
    steps: [
      { title: "Type or paste your text", body: "Write the whole post here if you like. New lines and emoji stay as they are." },
      { title: "Mark a word and choose Bold", body: "Only the marked part changes. Choose Plain to turn it back." },
      { title: "Copy and paste", body: "Or take the whole text in one of the styles below." },
    ],
    faqs: [
      { question: "How do I write bold text on LinkedIn or Instagram?", answer: "Write it here, mark the words, choose Bold and copy the text. Then paste it into your post. The apps have no bold button of their own for posts, so the letters have to be bold already." },
      { question: "Is this a font?", answer: "No. These are letters of their own from Unicode, the list of all signs that computers know. That is why they stay bold wherever you paste them." },
      { question: "Why do I see empty boxes?", answer: boxes },
      { question: "Can screen readers read it?", answer: readers },
      { question: "Does bold text change how many people find my post?", answer: "It can. A search for “sale” does not find a bold “𝘀𝗮𝗹𝗲”, because these are other letters. Leave hashtags, names and search words plain." },
      { question: "Why is my post longer than I thought?", answer: "On X, each bold letter counts as two characters. The panel above shows how long your text is for X." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: ["For an email, a document or a website, use the bold button there. It keeps your text easy to search, to translate and to read aloud."],
  },
  "text/morse-code-translator": {
    title: "Morse Code Translator with Sound and Light",
    lead: "Turn text into Morse code and back. Hear it, watch the lamp, or tap your own message.",
    steps: [
      { title: "Type text or Morse", body: "Both boxes work. Use a dot, a dash, a space between letters and a slash between words." },
      { title: "Play it", body: "You hear the message and see each sign light up. Speed and pitch are yours to choose." },
      { title: "Copy, save or tap", body: "Take the code with you, save it as a sound, or send letters with the Morse key." },
    ],
    faqs: [
      { question: "What is SOS in Morse code?", answer: "··· −−− ··· Three short, three long, three short, without a break. It is not short for anything. It was chosen because nobody can mistake it." },
      { question: "How long are a dot and a dash?", answer: "A dash is as long as three dots. Between the signs of a letter there is one dot of silence, between letters three and between words seven." },
      { question: "What do words a minute mean?", answer: "It is counted with the word PARIS, which is exactly 50 dots long with the space after it. Beginners start at about 5 words a minute, and 20 is fluent." },
      { question: "How do I write Morse on a keyboard?", answer: "A period for a dot and a hyphen for a dash. One space ends a letter, and a slash ends a word: .... .. / .--. .- ..- .-.. is “hi Paul”." },
      { question: "Which letters does it know?", answer: "The international alphabet: A to Z, the numbers, the usual signs, and some accents such as é and ü. A sign without a code is shown, so you know what is missing." },
      { question: "Is Morse code still used?", answer: "Yes. Radio amateurs use it all over the world, and many radio beacons for airplanes send their name in Morse." },
      { question: "Is my message uploaded?", answer: stays },
    ],
    about: ["The sound is made in your browser from numbers, with soft edges, so it does not click. The saved file is a WAV, which every phone and computer can play."],
  },
  "text/binary-translator": {
    title: "Binary Translator: Text to Binary and Back",
    lead: "Type text and read it in zeros and ones, or paste binary and read the text. Hex, decimal and octal too.",
    steps: [
      { title: "Type in either box", body: "Text on one side, binary on the other. The other box follows." },
      { title: "Choose how it is written", body: "Binary, hex, decimal or octal, with or without a space after each group." },
      { title: "Play with the switches", body: "Turn on single bits and see which letter comes out. Then copy your result." },
    ],
    faqs: [
      { question: "How does binary code work?", answer: "Each place is worth twice as much as the one on its right: 1, 2, 4, 8, 16, 32, 64 and 128. Add up the places that have a 1. 01000001 is 64 + 1 = 65, and 65 is the letter A." },
      { question: "How do I read binary?", answer: "Cut it into groups of eight. Work out the number of each group, and look up the letter for that number. “Letter by letter” below the tool shows you each step." },
      { question: "Why does an emoji need so many zeros and ones?", answer: "One group of eight has only 256 values, enough for English letters but not for all the signs in the world. So “é” takes two groups and most emoji take four or more. This is called UTF-8." },
      { question: "What is “hello” in binary?", answer: "01101000 01100101 01101100 01101100 01101111. That is 104, 101, 108, 108 and 111." },
      { question: "Why does it say that something is wrong?", answer: "Binary text needs full groups of eight zeros and ones. If one is missing, everything after it moves. Check the start and the end, because that is where copying goes wrong most of the time." },
      { question: "What is the difference between binary and hex?", answer: "They say the same thing. One hex sign, 0 to 9 or A to F, stands for four bits. So a group of eight becomes two signs, which is easier to read." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: ["Letters are turned into numbers the way almost every website does it, with UTF-8. The first 128 numbers are the same as in ASCII, which is from the 1960s."],
  },
  "text/nato-phonetic-alphabet-converter": {
    title: "NATO Phonetic Alphabet Converter",
    lead: "Spell a name, a code or an email address so that nobody mishears it. Alfa, Bravo, Charlie, ready to read out.",
    steps: [
      { title: "Type what you want to spell", body: "A name, a booking code, a license plate or an email address." },
      { title: "Read it out", body: "Each letter gets its word. Numbers and signs, such as “at” and “dot”, are included." },
      { title: "Copy or listen", body: "Copy the words for later, or let your device say them." },
    ],
    faqs: [
      { question: "What is the NATO phonetic alphabet?", answer: "26 words, one for each letter, that sound so different that nobody mixes them up, even on a bad line. Pilots, ships, the military and many call centers use it all over the world." },
      { question: "Why is it Alfa and Juliett?", answer: "So that everyone says them right. In some languages “ph” is not an f, and a single t at the end of a French word is silent. The official list spells them Alfa and Juliett." },
      { question: "What is the police alphabet?", answer: "Adam, Boy, Charles, David and so on. Many police departments in the United States still use it on the radio. The words differ a little from place to place." },
      { question: "How do I say numbers?", answer: "One at a time. Pilots say “tree” for three, “fife” for five and “niner” for nine, so that they do not sound like other words. On the phone, the normal words are fine." },
      { question: "How do I spell an email address on the phone?", answer: "Say the normal words first, and spell only what is hard: “J as in Juliett, smith, at gmail dot com”. Turn on “Copy it as a sentence” to get it like that." },
      { question: "Can I turn the words back into letters?", answer: "Yes. Type Alfa Bravo Charlie, and you get ABC." },
      { question: "Is what I type uploaded?", answer: "No. The words are found on your device. The voice belongs to your browser or phone, and some browsers use a voice from the internet for that. So do not let it read a password aloud." },
    ],
    about: ["NATO, civil aviation and shipping have shared this alphabet since 1956. The words were tested with people from many countries before they were chosen."],
  },
  "text/invisible-character": {
    title: "Invisible Character: Copy a Blank Space",
    lead: "Copy a character that nobody can see, for an empty message or name. Or find the hidden ones in your text.",
    steps: [
      { title: "Copy the character", body: "One click is enough. Choose more than one if a single one is too short." },
      { title: "Paste it", body: "Into a chat, a name or a caption. If the app does not take it, try the next one in the list." },
      { title: "Or check a text", body: "Paste a text below, and everything hidden in it shows up in yellow. Copy it back clean." },
    ],
    faqs: [
      { question: "What is an invisible character?", answer: "A sign that takes up room but shows nothing. For the computer it is a letter like any other, so an app that refuses an empty message may accept it." },
      { question: "How do I send an empty message on WhatsApp?", answer: "Copy the character, paste it into the message and send it. If the send button does not appear, try another one from the list. WhatsApp can change what it accepts." },
      { question: "Why does my game not accept it as a name?", answer: "Many games block blank names, because players use them to hide. A blank name can also be against the rules, and then your account is at risk. Read them first." },
      { question: "What is the difference to a normal space?", answer: "Apps cut off normal spaces at the start and the end. The first sign in our list, the Hangul filler, counts as a letter, so it stays." },
      { question: "Why should I look for hidden characters?", answer: "They come along when you copy from websites, PDFs and chats. A password with one of them does not work, a link breaks, and code stops with an error that nobody can see." },
      { question: "Is a text with hidden characters dangerous?", answer: "Rarely. Most of them are only there for the layout. But some can make a file name or a link look like another one, so check a text that you do not trust." },
      { question: "Is my text uploaded?", answer: stays },
    ],
    about: ["The first one is U+3164 and comes from the Korean alphabet. The second is U+2800, a braille pattern without a dot. Both look empty in almost every font."],
  },
};
