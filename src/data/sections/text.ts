import type { PageSections } from "../types";

export const textSections: Record<string, PageSections> = {
  "text/character-counter": {
    intro:
      "Every app has its own limit, and most of them cut your text without asking. This free character counter shows the letters, words, sentences and reading time while you write. Choose X, Instagram, LinkedIn, YouTube or Google, and everything that is too long turns red right in the text. It counts links and emoji the way each app does, so the last word of your post is not a surprise.",
    how: ["How to count characters in three steps", "Type or paste your text. The number of characters appears at once, with and without spaces, and next to it the words and the reading time."],
    features: ["Features of our free character counter", "More than a number at the bottom of the page."],
    why: {
      title: "Benefits of counting first",
      points: [
        ["Nothing is cut off", "the end of a post is often the part with the link."],
        ["The start gets read", "many apps show only the first lines, so put the news there."],
        ["Short is clear", "a limit makes you drop the words that say nothing."],
      ],
    },
    here: {
      title: "Benefits of using this counter",
      points: [
        ["Counts like the app", "on X a link is 23 characters, however long it is."],
        ["Shows where it ends", "the part that is too long turns red in your text."],
        ["Reading and speaking time", "good to know for a talk or a video."],
        ["Opens text files", "no need to copy a long text by hand."],
      ],
    },
    uses: {
      title: "Counting characters for everyday writing",
      lead: "The limit for each, and what to put first.",
      items: [
        ["chat", "Posts on X", "280 characters. Write the post first, then add the link and see what is left."],
        ["web", "Google titles", "About 60 characters for the title and 160 for the description. Put the words that people search for at the front."],
        ["phone", "Text messages", "160 characters fit in one message, or 70 with an emoji. Longer ones are sent in parts."],
        ["study", "Essays and forms", "Look at the words for an essay and at the characters for a form. Check if spaces count."],
      ],
    },
    close: {
      title: "Check your text now",
      text: "Paste your text at the top of this page, choose the app and see how much room is left. It is free, without an account, and your text stays on your device.",
      button: "Count characters",
    },
  },
  "text/syllable-counter": {
    intro:
      "Poems, songs and speeches live from their rhythm, and rhythm is made of syllables. This free syllable counter reads your text line by line, writes the number next to each one and draws an arc for every syllable. It checks a haiku for 5, 7 and 5, and shows how easy a text is to read. If you say a word in your own way, tap it and change the count.",
    how: ["How to count syllables in three steps", "Write your lines, and the number of syllables stands next to each of them. A syllable is a part of a word with one vowel sound: “ba-na-na” has three."],
    features: ["Features of our free syllable counter", "For writers, singers and everyone who learns to read."],
    why: {
      title: "Benefits of counting syllables",
      points: [
        ["Lines that fit", "two lines with the same count are easy to sing to the same tune."],
        ["Easier reading", "short words make a text simple, and you can see which ones are long."],
        ["Better spelling", "children who hear the parts of a word leave fewer letters out."],
      ],
    },
    here: {
      title: "Benefits of using this counter",
      points: [
        ["Line by line", "not just one number for everything."],
        ["Checks a haiku", "and tells you which line is too long or too short."],
        ["Tested with a dictionary", "the 48,000 most common words match the one of Carnegie Mellon University."],
        ["Your way counts", "“fire” has one syllable or two, as you say it."],
      ],
    },
    uses: {
      title: "Syllables for everyday writing",
      lead: "What to look at, and what to change.",
      items: [
        ["pen", "A haiku", "5, 7 and 5. If a line has one too many, look for a small word such as “the” or “very” to drop."],
        ["music", "Songs and raps", "Write the first verse, then give the second one the same numbers. The melody will fit without changes."],
        ["school", "Learning to read", "Type the words of the week and clap along with the arcs. Long words lose their fright when they come in parts."],
        ["news", "Clear texts", "Watch the reading score. Under 60, cut a long sentence in two and swap one long word for a short one."],
      ],
    },
    close: {
      title: "Count your first line",
      text: "Write a line at the top of this page and see its arcs. Add the next one and compare. Free, as long as your poem is, and the text never leaves your browser.",
      button: "Count syllables",
    },
  },
  "text/cursive-text-generator": {
    intro:
      "Most apps have one font, and your name looks like everyone else’s in it. This free cursive text generator turns what you type into flowing letters that you can copy and paste. Pick cursive, fine cursive, italic or Old English, and put hearts, stars or flowers around it. It works for bios, captions, wishes and chats, because the letters themselves are cursive.",
    how: ["How to make cursive text in three steps", "Type a name or a line, pick a style and copy it. Then paste it into your app, where it stays cursive."],
    features: ["Features of our free cursive text generator", "Small, quick, and made for a few words."],
    why: {
      title: "Benefits of cursive letters",
      points: [
        ["It stands out", "between plain lines, one in cursive is seen first."],
        ["It sounds like you", "soft letters for a wish, black ones for a band."],
        ["No app needed", "the letters travel with the text when you paste it."],
      ],
    },
    here: {
      title: "Benefits of using this generator",
      points: [
        ["All styles at once", "compare them with your own words."],
        ["Signs around it", "hearts, stars, waves, flowers or arrows with one tap."],
        ["Accents stay", "in names such as José, where that is possible."],
        ["Honest about limits", "it tells you where cursive letters do not work well."],
      ],
    },
    uses: {
      title: "Cursive text for everyday use",
      lead: "Where it looks good, and which style to take.",
      items: [
        ["person", "Your name in a profile", "Take Cursive, the strong one. It is easier to read when it is small."],
        ["heart", "Wishes and love notes", "Fine cursive with hearts around it. One line in cursive and the rest plain looks best."],
        ["game", "Game and group names", "Old English suits a clan. Try it first, because some games allow only plain letters."],
        ["camera", "Captions", "Put the title of a photo in cursive and the story below it in plain letters. For a whole bio, try [Instagram Fonts](social-media/instagram-fonts)."],
      ],
    },
    close: {
      title: "See your name in cursive",
      text: "Type it at the top of this page, and every style appears at once. Copy the one you like and paste it. It is free, and there is nothing to install.",
      button: "Write in cursive",
    },
  },
  "text/bold-text-generator": {
    intro:
      "LinkedIn, Instagram and most chats have no button for bold, but bold text works there all the same. This free bold text generator is a small editor: paste your post, mark a word and choose Bold, Italic or both. The rest stays plain, so your text is still easy to read. Then copy the post with one click and paste it where you need it.",
    how: ["How to make bold text in three steps", "Type or paste your text, mark the words and choose Bold. Copy it, and paste it into your post. It stays bold, because the letters themselves are bold."],
    features: ["Features of our free bold text generator", "Bold where you want it, and nowhere else."],
    why: {
      title: "Benefits of bold words",
      points: [
        ["Posts are skimmed", "a bold first line tells people what they get."],
        ["Long posts get order", "small headings make steps and lists clear."],
        ["Nobody misses it", "a date or a place can be found at once."],
      ],
    },
    here: {
      title: "Benefits of using this generator",
      points: [
        ["Marks single words", "many pages turn your whole text bold, and this one does not have to."],
        ["Goes back to plain", "one click, and the letters are normal again."],
        ["Simple or with serifs", "take the one that looks like the app you use."],
        ["Counts for X", "bold letters count twice there, and you see the length."],
      ],
    },
    uses: {
      title: "Bold text for everyday posts",
      lead: "What to make bold, and what to leave alone.",
      items: [
        ["work", "LinkedIn posts", "Make the first line bold, and the small headings further down. Keep names and hashtags plain, so that search finds them."],
        ["shop", "Offers and events", "Put the day and the place in bold. Prices are safer in plain numbers, for people who have the text read to them."],
        ["chat", "Group chats", "One bold line for what everybody should do. WhatsApp can do it by itself, with a star on both sides of a word."],
        ["mail", "Plain text emails", "For a signature or a form that knows no styles. In a normal email, use the bold button there."],
      ],
    },
    close: {
      title: "Make your first line bold",
      text: "Paste your post at the top of this page and mark the words that matter. Copy, paste and done. It is free, and what you write stays in your browser.",
      button: "Make text bold",
    },
  },
  "text/morse-code-translator": {
    intro:
      "Three short, three long, three short: everybody knows SOS, and the other letters are not much harder. This free Morse code translator turns text into dots and dashes and back again. Play the message, and you hear it and see a lamp flash with every sign. There is also a Morse key to tap your own letters, and the sound can be saved as a file.",
    how: ["How to translate Morse code in three steps", "Type text in one box or Morse in the other. Use a period for a dot, a hyphen for a dash, a space between letters and a slash between words."],
    features: ["Features of our free Morse code translator", "To read, to hear, to see and to tap."],
    why: {
      title: "Benefits of knowing some Morse",
      points: [
        ["Works with anything", "a lamp, a whistle, a knock on the wall."],
        ["Gets through", "a weak signal that no voice survives can still be read."],
        ["Good for the ear", "you learn to listen to rhythm, not only to sounds."],
      ],
    },
    here: {
      title: "Benefits of using this translator",
      points: [
        ["Both ways at once", "text and code sit next to each other."],
        ["Speed and pitch are yours", "start slowly, and get faster."],
        ["A key to tap", "send letters with your finger or the keyboard."],
        ["Save the sound", "as a WAV file that every device can play."],
      ],
    },
    uses: {
      title: "Morse code for everyday fun",
      lead: "How fast to play it, and what to try first.",
      items: [
        ["gift", "A hidden message", "Write a name, copy the dots and dashes, and put them on a bracelet or a card. Short words work best."],
        ["study", "Learning the letters", "Begin at 5 words a minute with E, T, A and N. Listen first, and look only when you are stuck."],
        ["radio", "Amateur radio", "Play a text at 15 words a minute and write along. Go up by one when you get nine letters out of ten."],
        ["game", "Puzzles and escape rooms", "Save the sound as a file and play it from a hidden speaker. Put a space between the letters when you type a code you found."],
      ],
    },
    close: {
      title: "Send your first message",
      text: "Type your name at the top of this page and press play. Then try to tap it with the key. It is free, works on a phone too, and needs no app.",
      button: "Translate Morse",
    },
  },
  "text/binary-translator": {
    intro:
      "Every text on your screen is made of zeros and ones, and here you can look at them. This free binary translator turns letters into binary and binary back into text, and it knows hex, decimal and octal as well. A table shows letter by letter how it works, and eight switches let you build a letter bit by bit. If something is missing in your code, it says where.",
    how: ["How to translate binary in three steps", "Type text in one box and read the binary in the other, or paste zeros and ones to get text. Each group of eight is one number, and 01000001 stands for A."],
    features: ["Features of our free binary translator", "For homework, for puzzles, and for curious people."],
    why: {
      title: "Benefits of understanding binary",
      points: [
        ["Computers lose their mystery", "it is only adding, with eight places."],
        ["Errors make sense", "you see why an é turns into two strange signs."],
        ["Useful in class", "binary comes up in every course on computers."],
      ],
    },
    here: {
      title: "Benefits of using this translator",
      points: [
        ["Two boxes, both alive", "type in either, and the other one follows."],
        ["Four ways to write it", "binary, hex, decimal and octal."],
        ["Shows each step", "the letter, its number and its bits in one line."],
        ["Emoji and accents", "they work too, with UTF-8, as on websites."],
      ],
    },
    uses: {
      title: "Binary for everyday curiosity",
      lead: "What to choose, and what to look for.",
      items: [
        ["school", "Homework", "Work it out on paper first. Then type it here and compare the line of each letter."],
        ["gift", "Secret notes", "Write a short message, copy the zeros and ones, and put them on a card. Keep the spaces, or it is hard to read."],
        ["code", "Looking at a file", "Choose hex. Two signs for each group are easier to compare than eight."],
        ["game", "Puzzles", "If the result makes no sense, count the signs. Eight to a group is binary, and two to a group are probably hex."],
      ],
    },
    close: {
      title: "Write your name in binary",
      text: "Type it at the top of this page and watch the zeros and ones appear. Then switch one bit and see what changes. It is free, and nothing you type is uploaded.",
      button: "Translate binary",
    },
  },
  "text/nato-phonetic-alphabet-converter": {
    intro:
      "“Was that a B or a D?” On the phone, half of the alphabet sounds the same. This free converter turns any name, code or email address into the words that pilots use: Alfa, Bravo, Charlie. Numbers and signs such as “at” and “dot” are included. Read the words out, copy them as a sentence, or let your device say them. The American police alphabet is there as well.",
    how: ["How to spell with the NATO alphabet in three steps", "Type the name or the code, and each letter gets its word. “Kim” becomes Kilo, India, Mike. Read the words out with a short pause between them."],
    features: ["Features of our free NATO alphabet converter", "Ready to read out while the other person waits."],
    why: {
      title: "Benefits of spelling with words",
      points: [
        ["Right the first time", "M and N sound alike, but Mike and November do not."],
        ["Works on a bad line", "if half of a word is lost, people still know it."],
        ["Known everywhere", "call centers, hotels and airlines understand it."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Signs are included", "at, dot, dash and the numbers."],
        ["Two alphabets", "NATO, and the one that US police use."],
        ["As a sentence", "“J as in Juliett”, for people who do not know the alphabet."],
        ["Back to letters", "type the words, and get the letters."],
      ],
    },
    uses: {
      title: "Spelling for everyday calls",
      lead: "What to type, and how to say it.",
      items: [
        ["mail", "Your email address", "Say the easy words normally and spell only the hard part. Turn on “Copy it as a sentence” for that."],
        ["travel", "Booking codes", "Type the six signs before you call. Read them in two groups of three, and wait after each group."],
        ["car", "A license plate", "For an insurance call after a small accident. Numbers are said one at a time: one, seven, and not seventeen."],
        ["id", "An unusual last name", "Copy the words into your notes once. Next time, you can read them from there."],
      ],
    },
    close: {
      title: "Spell your name now",
      text: "Type it at the top of this page and read the words out loud. After a few calls you will know them by heart. It is free, and it works on your phone during the call.",
      button: "Spell a word",
    },
  },
  "text/invisible-character": {
    intro:
      "An empty message, a blank line in a bio, a name that nobody can see: a normal space does not do it, because apps cut it off. This free page gives you characters that look like nothing but count as a letter. Copy one with a click, or ten at once. It also works the other way round: paste a text, and every hidden character in it shows up in yellow and can be removed.",
    how: ["How to copy an invisible character in three steps", "Click Copy and paste the character where you need it. If the app does not take the first one, try the next one in the list."],
    features: ["Features of our free invisible character page", "To hide something, or to find what is hidden."],
    why: {
      title: "Benefits of a blank character",
      points: [
        ["Room to breathe", "blank lines stay blank in a bio or a caption."],
        ["Apps accept it", "where an empty field is refused, this one often passes."],
        ["No more mystery errors", "a hidden sign in a password or in code is found in a second."],
      ],
    },
    here: {
      title: "Benefits of using this page",
      points: [
        ["Six to choose from", "with and without width, each with a note what it is for."],
        ["As many as you need", "set the number, and copy them together."],
        ["Finds the hidden ones", "with their place, their name and their code."],
        ["Cleans a text", "take them all out and copy it back."],
      ],
    },
    uses: {
      title: "Blank characters for everyday use",
      lead: "Which one to take, and when to be careful.",
      items: [
        ["chat", "An empty message", "Take the first one, the blank letter. If the send button stays gray, try the blank braille."],
        ["person", "Lines in a bio", "Put one on each line that should stay empty. Apps often remove lines without anything on them."],
        ["lock", "A password that fails", "Paste it into a text editor and not into a website. For other copied texts, use the check on this page."],
        ["code", "Code that will not run", "Paste the line where the error is. Copied code often holds a space that is not a normal one."],
      ],
    },
    close: {
      title: "Copy it, or check a text",
      text: "The first button at the top of this page copies a blank character. Further down, you can paste a text and see what hides in it. Both are free, and nothing is sent to us.",
      button: "Copy the character",
    },
  },
};
