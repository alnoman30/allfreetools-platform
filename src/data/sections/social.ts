import type { PageSections } from "../types";

export const socialSections: Record<string, PageSections> = {
  "social-media/discord-timestamp-generator": {
    intro:
      "“Raid at 8.” At whose 8? On a server with people from five countries, half of them come too early or too late. This free Discord timestamp generator turns a date and a time into a short code. Paste it into a message, and Discord shows every reader the time on their own clock. All nine styles are here, and you see what each one looks like before you send it.",
    how: ["How to make a Discord timestamp in three steps", "Pick the date, the time and the time zone, and copy a code such as <t:1798797600:F>. Paste it into your message, and Discord turns it into a time."],
    features: ["Features of our free Discord timestamp generator", "One time for everybody, in their own words."],
    why: {
      title: "Benefits of a timestamp",
      points: [
        ["No time zones to work out", "everyone sees their own hour."],
        ["Counts down by itself", "“in 3 hours” becomes “in 10 minutes” without an edit."],
        ["Right in summer and winter", "one exact moment, even when the clocks change."],
      ],
    },
    here: {
      title: "Benefits of using this generator",
      points: [
        ["All nine styles", "with the day, short, with seconds, or as a countdown."],
        ["Shows other cities", "see if it is night for your friends before you choose."],
        ["Write the whole message", "put the codes where they belong, and copy it all."],
        ["Warns you", "if an hour is skipped or comes twice that night."],
      ],
    },
    uses: {
      title: "Timestamps for everyday servers",
      lead: "Which style to take, and where to put it.",
      items: [
        ["game", "Raids and matches", "Put the full date with F, and the time left with R behind it. People see when it is, and how long they have."],
        ["video", "Streams and premieres", "Use t, the short time, if it is every day. For a premiere, take the full date."],
        ["study", "Study groups", "Look at the list of cities first. An hour earlier can be the difference between evening and night for someone."],
        ["calendar", "Deadlines", "Type the last minute, such as 11:59 PM, in the time zone that the rules name. The code does the rest."],
      ],
    },
    close: {
      title: "Set the time for your event",
      text: "Pick the date and the time at the top of this page, and copy the line that you like. It is free, needs no bot on your server, and works in every channel where you can write.",
      button: "Make a timestamp",
    },
  },
  "social-media/instagram-fonts": {
    intro:
      "A bio has 150 characters to say who you are, and all of them look the same as everyone else’s. This free page gives you letters for Instagram that you can copy and paste: bold, cursive, small caps, bubbles and more. You see them in a profile before you use them, and you can mix looks by marking a word. Links, hashtags and accounts stay plain, so that they still work.",
    how: ["How to change your Instagram font in three steps", "Write your text, pick a look and copy it. Open Instagram, choose Edit profile, and paste it into your bio or your name."],
    features: ["Features of our free Instagram fonts", "Try it here first, and not in front of your followers."],
    why: {
      title: "Benefits of a styled bio",
      points: [
        ["People stop and read", "one line in another look is seen first."],
        ["It shows your style", "cursive says something else than bold."],
        ["Order in a small space", "small caps work like a heading, without using a line."],
      ],
    },
    here: {
      title: "Benefits of using this page",
      points: [
        ["A profile to try it in", "you see the bio, caption or name as others will."],
        ["Mixes looks", "mark a word, and only that word changes."],
        ["Watches the limit", "it tells you before your bio gets too long."],
        ["Keeps links alive", "hashtags, accounts and addresses are left plain."],
      ],
    },
    uses: {
      title: "Fonts for your everyday profile",
      lead: "What to style, and what to leave plain.",
      items: [
        ["person", "Your bio", "Style the first line only. Keep your job and your city plain, because people search for them."],
        ["shop", "A small business", "Opening hours, prices and the address stay plain. Use small caps for what you sell."],
        ["camera", "Captions", "Put a title in bold above the text. The feed shows only the first line or two, so it has to say enough."],
        ["star", "Highlights and names", "Short words in bubbles or squares look good. Check them on an older phone, if you can."],
      ],
    },
    close: {
      title: "Write your new bio",
      text: "Type it at the top of this page and try a few looks. When you like one, copy it and paste it into Instagram. It is free, without signing in, and we never ask for your account.",
      button: "Choose a font",
    },
  },
};
