import type { ToolContent } from "./types";

/**
 * Page text for the image tools. Everything here describes what the tools really do,
 * so change it together with them.
 */

type Question = NonNullable<ToolContent["faqs"]>[number];

const uploaded: Question = {
  question: "Is my picture uploaded?",
  answer: "No. The work happens in your browser, on your own phone or computer. Your picture never reaches our servers, so there is nothing for us to keep or delete.",
};

const large: Question = {
  question: "How large can a picture be?",
  answer: "Up to about 160 megapixels on a computer and 64 megapixels on a phone. Phone photos usually have 12 to 50. If your device runs out of memory, the page says so and your other pictures carry on.",
};

const hidden: Question = {
  question: "What happens to the date and location in my photo?",
  answer: "They are removed unless you turn on “Keep date, camera and location”. Photos are turned the right way up first, and their colors stay as they are.",
};

const add = (what: string, extra: string) => ({ title: `Add your ${what}`, body: `Drop them on the panel, choose them or paste one with Ctrl V. ${extra}` });

export const imageContent: Record<string, ToolContent> = {
  "image/image-compressor": {
    lead: "Make photos and graphics smaller, and see the difference before you save.",
    steps: [
      add("pictures", "Add as many as you like. The work starts by itself."),
      { title: "Choose how small", body: "Pick a look, or type the largest size a form or site allows. Drag the handle over the picture to compare it with the original." },
      { title: "Download", body: "Save one picture, or all of them together in a ZIP file." },
    ],
    faqs: [
      {
        question: "Will my picture look worse?",
        answer: "“Best look” aims for a result you cannot tell from the original at normal size. “Balanced” is much smaller and still looks right on a screen. Zoom in to 200% and compare before you save.",
      },
      {
        question: "Can I get a file under 100 KB?",
        answer: "Yes. Choose “Stay under a size” and type 100. The tool first lowers the quality, and only makes the picture itself smaller when that is not enough.",
      },
      uploaded,
      { question: "Which files can I use?", answer: "JPG, PNG, WebP, HEIC and AVIF. You get the same type back, except that HEIC and AVIF become JPG so they open everywhere. You can also choose the type yourself." },
      { question: "Why did one picture hardly shrink?", answer: "It was already saved in a small size. As long as you keep the file type, you never get a file larger than the one you added." },
      hidden,
      large,
    ],
    about: [
      "Most compressors use one quality number for every picture. That wastes space on a plain sky and ruins a busy forest. This tool tries several settings on each picture, measures how close each result looks to the original, and keeps the smallest one that is still good enough.",
      "JPG files are written with the methods of Mozilla’s MozJPEG. PNG graphics get a set of colors picked for that one picture, and stay exact when that would show.",
    ],
  },
  "image/image-resizer": {
    lead: "Set a width, a percentage or a ready size, for one picture or a whole batch.",
    steps: [
      add("pictures", "Every picture you add gets the same treatment."),
      { title: "Set the new size", body: "Type a width or height, move the percentage, or pick a ready size for posts, banners and screens." },
      { title: "Decide what happens to the shape", body: "Fill the size and cut the edges, show everything with a border, or stretch." },
      { title: "Download", body: "Save one picture, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "How do I keep my picture from looking stretched?", answer: "Leave the link between width and height on. Change one, and the other follows. With a ready size, choose “Fill” or “Show everything”." },
      { question: "Can I make a picture larger?", answer: "Yes, but this only spreads out the pixels that are there, so it gets softer. Image Upscaler adds detail and gives a sharper result." },
      uploaded,
      { question: "Can I resize many pictures at once?", answer: "Yes. Add them all. With one width set, each picture keeps its own shape and gets a matching height." },
      { question: "What is the difference between resizing and compressing?", answer: "Resizing changes how many pixels a picture has. Compressing keeps the pixels and saves them in less space. For a website, do both." },
      large,
    ],
    about: [
      "A phone photo is often 4,000 pixels wide, while a web page rarely needs more than 2,000. A picture in the right size loads faster and still looks sharp.",
      "When a photo gets smaller, its colors are mixed as light instead of as numbers. Small bright things, such as leaves, hair and city lights, keep their brightness that way.",
    ],
  },
  "image/crop-image": {
    lead: "Cut a picture to a free shape, a fixed ratio or an exact size.",
    steps: [
      { title: "Add a picture", body: "Drop it on the panel, choose it or paste it with Ctrl V." },
      { title: "Move the frame", body: "Drag the corners and sides, or pick a shape such as 1:1 or 16:9. You can also type the exact size in pixels." },
      { title: "Turn it if needed", body: "Turn it left or right, mirror it or flip it." },
      { title: "Download", body: "The size of the result is shown above the button." },
    ],
    faqs: [
      { question: "Does cropping lower the quality?", answer: "No detail is lost in the part you keep. PNG and WebP are saved exactly as they are, and JPG is saved in a very high quality." },
      { question: "Which shape do I need?", answer: "1:1 for profile pictures, 4:5 for portrait posts, 9:16 for stories and 16:9 for video thumbnails and slides." },
      uploaded,
      { question: "Can I crop without a mouse?", answer: "Yes. Move to the frame with the Tab key. The arrow keys move it, and Shift with an arrow key changes its size." },
      { question: "Can I cut out a person or an object?", answer: "Cropping always gives you a rectangle. To cut along the outline of something, use Background Remover." },
    ],
    about: ["Cropping takes away what does not help the picture. It can also fix a photo that is slightly off, or fit one picture to several places.", "Hidden data, such as the place where a photo was taken, is left out of the new file."],
  },
  "image/png-to-jpg": {
    lead: "Turn PNG pictures into smaller JPG files that open everywhere.",
    steps: [
      add("PNG files", "They become JPG right away."),
      { title: "Check the result", body: "Drag the handle to compare. If your picture has see-through parts, pick the color that goes behind them." },
      { title: "Download", body: "Save one file, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "What happens to a transparent background?", answer: "JPG cannot be see-through, so those parts get a color. It is white unless you choose another one. To keep them see-through, stay with PNG or use WebP." },
      { question: "Is JPG always smaller?", answer: "For photos, almost always, and often by a lot. For logos, drawings and screenshots with few colors, PNG can be smaller and sharper." },
      uploaded,
      { question: "Can I convert many files at once?", answer: "Yes. Add them all together. Your device works on several at the same time." },
      hidden,
    ],
    about: [
      "PNG keeps every pixel exactly, which is good for logos and screenshots and wasteful for photos. JPG leaves out detail the eye does not notice, so photos take far less room.",
      "This tool picks the JPG quality for each picture by checking how close the result looks, instead of using one number for all.",
    ],
  },
  "image/jpg-to-png": {
    lead: "Save JPG pictures as PNG, with every pixel kept.",
    steps: [
      add("JPG files", "They become PNG right away."),
      { title: "Choose exact or smaller", body: "Keep every pixel, or let the tool use fewer colors for a smaller file." },
      { title: "Download", body: "Save one file, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "Does PNG make my picture look better?", answer: "No. Detail that JPG left out does not come back. PNG makes sure that nothing more is lost when you edit and save the picture again." },
      { question: "Why is the PNG so much larger?", answer: "PNG stores every pixel exactly, and photos have many. Turn on “Make the PNG smaller”, or keep photos as JPG." },
      { question: "Will the background become transparent?", answer: "No, changing the type does not remove anything. Use Background Remover for that. It saves a PNG as well." },
      uploaded,
      { question: "Can I convert many files at once?", answer: "Yes. Add them all together. Your device works on several at the same time." },
    ],
    about: ["PNG is the safe choice when a picture will be edited again, when a program asks for it, or when text and lines must stay sharp.", "The tool writes the PNG in the most compact way it finds, without changing a pixel."],
  },
  "image/webp-to-png": {
    lead: "Open WebP pictures in any program by saving them as PNG.",
    steps: [
      add("WebP files", "They become PNG right away."),
      { title: "Choose exact or smaller", body: "Keep every pixel, or let the tool use fewer colors for a smaller file." },
      { title: "Download", body: "Save one file, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "Is transparency kept?", answer: "Yes. See-through and half see-through parts stay the way they are." },
      { question: "What about animated WebP files?", answer: "You get the first picture of the animation. PNG files made here do not move." },
      { question: "Why is the PNG larger than the WebP?", answer: "WebP packs pictures more tightly. PNG needs more room for the same pixels, and in return it opens nearly everywhere." },
      uploaded,
      { question: "Can I convert many files at once?", answer: "Yes. Add them all together. Your device works on several at the same time." },
    ],
    about: ["Websites like WebP because it loads fast. Office programs, printers and older editing software often do not know it. PNG works in almost all of them.", "Every pixel of the WebP ends up in the PNG unchanged, as long as “Make the PNG smaller” is off."],
  },
  "image/heic-to-jpg": {
    lead: "Turn iPhone photos into JPG files that open on any computer.",
    steps: [
      add("HEIC photos", "They become JPG right away."),
      { title: "Pick the quality", body: "“Best” keeps the look of the original. “Balanced” makes a smaller file for mail and the web." },
      { title: "Download", body: "Save one photo, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "Why does my iPhone save HEIC files?", answer: "They take about half the room of a JPG. To take JPG photos from now on, go to the Camera settings on your iPhone, open Formats and choose Most Compatible." },
      { question: "Does this work on Windows and Android?", answer: "Yes. The page brings its own HEIC reader, so your system does not need to know the format." },
      { question: "Why is the JPG larger?", answer: "HEIC is the more modern format, and JPG needs more room for the same quality. Choose “Balanced” if size matters." },
      uploaded,
      hidden,
      { question: "What happens to Live Photos and portrait mode?", answer: "You get the still photo as it shows in your gallery. The short video and the depth information are not part of a JPG." },
    ],
    about: [
      "HEIC is the format iPhones have used for photos since 2017. Many websites, printers and older programs still ask for JPG.",
      "Photos are turned the right way up, and the wide colors of newer iPhones are kept in the JPG.",
    ],
  },
  "image/watermark-image": {
    lead: "Put your name or logo on one picture or on all of them at once.",
    steps: [
      add("pictures", "The same mark goes on every one."),
      { title: "Write your text or add a logo", body: "Choose the font, color and place, or repeat the mark over the whole picture." },
      { title: "Adjust the look", body: "Change the size, strength and angle. The preview follows at once." },
      { title: "Download", body: "Save one picture, or all of them together in a ZIP file." },
    ],
    faqs: [
      { question: "Can someone remove my watermark?", answer: "A small mark in a corner can be cut off or painted over. A mark that repeats over the whole picture is much harder to remove, but no watermark is impossible to take out." },
      { question: "Which logo file works best?", answer: "A PNG or SVG with a see-through background. A JPG logo brings its own white box along." },
      { question: "Will the mark have the same size on every picture?", answer: "It has the same share of the width, so it looks alike on small and large pictures." },
      uploaded,
      { question: "Does it change my original?", answer: "No. You get new files with “-watermarked” in the name. Keep the originals, because the mark cannot be taken out again." },
    ],
    about: ["A watermark tells people whose picture they are looking at, also after it has been shared a few times.", "White text at about 60% strength is easy to read on most photos without hiding them. On light pictures, use black."],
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
  "image/image-upscaler": {
    lead: "Enlarge small or blurry pictures 2 or 4 times, with sharper edges.",
    steps: [
      add("pictures", "Small and blurry ones gain the most."),
      { title: "Choose 2 or 4 times", body: "You see how far along it is and about how long it takes." },
      { title: "Set how crisp it looks", body: "Move “Added detail” down if skin or grass looks painted. This does not start the work again." },
      { title: "Download", body: "Compare before and after at 100%, then save." },
    ],
    faqs: [
      { question: "Does it bring back real detail?", answer: "No. It draws detail that fits the picture, learned from many others. Edges, hair and text look sharper, but do not rely on it to read a number plate or to recognize a face." },
      { question: "How long does it take?", answer: "It depends on your device and on the size of the picture. Each part is worked out on your own processor, so a small picture takes seconds and a large photo can take a minute or more." },
      uploaded,
      { question: "Why do faces look too smooth?", answer: "The network cleans up noise, and it can take skin for noise. Move “Added detail” toward Natural to mix the original back in." },
      { question: "How large can the result be?", answer: "Up to about 160 megapixels on a computer and 64 megapixels on a phone. If 4 times is too much, use 2 times." },
    ],
    about: [
      "Ordinary enlarging spreads out the pixels, which looks soft. This tool uses a small neural network, Real-ESRGAN, that has learned what sharp pictures look like.",
      "The network runs in your browser in our own engine. The picture is cut into parts, and every core of your processor works on one of them.",
    ],
  },
  "image/background-remover": {
    lead: "Cut out people, animals and products, and give them a new background.",
    steps: [
      add("photos", "The first time, the tool downloads about 50 MB. After that it starts right away."),
      { title: "Check the edges", body: "Drag the handle to compare, and zoom in on hair and corners. If something is missing or left over, choose “Fix by hand” and paint over it." },
      { title: "Choose a background", body: "Leave it see-through or pick a color. You can also trim the empty space around the subject." },
      { title: "Download", body: "PNG and WebP can be see-through. JPG is there once you pick a color." },
    ],
    faqs: [
      { question: "Which photos work best?", answer: "Photos with one clear subject that stands out from what is behind it: a person, an animal, a car or a product. Busy scenes with many things in the same distance are harder." },
      { question: "What if it leaves something out?", answer: "Choose “Fix by hand”. The Restore brush brings parts of your photo back, and the Erase brush takes away what should not be there. Every stroke can be undone." },
      uploaded,
      { question: "Why does it download 50 MB?", answer: "That is the neural network that finds the subject. It comes to your browser so that your photo does not have to go anywhere. Your browser keeps it for the next time." },
      { question: "Why is it slow on my computer?", answer: "The tool uses your graphics card when the browser allows it. Without one, the processor does the work, which can take several seconds per photo." },
      { question: "Is the result smaller than my photo?", answer: "No. The cut-out has the same number of pixels as the photo you added." },
    ],
    about: [
      "A neural network, IS-Net, marks the subject in a small copy of your photo. Our own engine then follows the real edges in the full-size photo.",
      "Soft edges, such as hair and fur, always hold a little of the old background’s color. It is taken out, so that the cut-out does not glow on a new background.",
    ],
  },
};
