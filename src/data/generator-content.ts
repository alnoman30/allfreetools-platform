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
      { question: "How does best of 3 work?", answer: "You flip until one side has won twice, so after two or three flips there is a winner. Best of 5 needs three wins, best of 7 needs four. The circles next to the names show how far each side is." },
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
};
