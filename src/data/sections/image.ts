import type { PageSections } from "../types";

export const imageSections: Record<string, PageSections> = {
  "image/image-compressor": {
    intro:
      "Is a photo too large for a form, an email or your website? This free image compressor makes JPG, PNG, WebP, HEIC and AVIF files smaller, right in your browser. Add one picture or a whole folder, compare each result with the original, and save them one by one or all in a ZIP file. The work is done on your own device, so your pictures are never uploaded.",
    how: ["How to compress an image in three steps", "To make an image smaller, add it, choose how small it should be, and download the result. Most photos are ready in a few seconds."],
    features: ["Features of our free image compressor", "Small files that still look right, without a program to install."],
    why: {
      title: "Benefits of smaller images",
      points: [
        ["Forms accept them", "many sites refuse a file above a certain size. Type that size, and the tool stays under it."],
        ["Pages load faster", "pictures are often the heaviest part of a web page, above all on a phone."],
        ["Mail goes through", "ten small photos fit into one message, where ten large ones would bounce."],
        ["More room", "the same album takes less space on a phone, a disk or in the cloud."],
      ],
    },
    here: {
      title: "Benefits of using this compressor",
      points: [
        ["Made for each picture", "it tries several settings and keeps the smallest file that still looks close to the original."],
        ["Private", "your pictures stay on your device from start to finish."],
        ["Never larger", "as long as you keep the file type, you do not get a file bigger than yours."],
        ["Free, with no sign-up", "no account, and no mark on your pictures."],
      ],
    },
    uses: {
      title: "Making images smaller for everyday jobs",
      lead: "These are the usual reasons to compress a picture, with the setting we suggest for each.",
      items: [
        ["id", "Application and visa forms", "Choose “Stay under a size” and type the limit of the form, such as 100 KB. If it also asks for a size in pixels, set that first with [Image Resizer](image/image-resizer)."],
        ["web", "Your own website", "“Balanced” is right for most pages. Bring a photo down to about 2,000 pixels in width before, because nobody sees more than that on a page."],
        ["mail", "Photos by email", "Add them all, take “Balanced”, and send the ZIP file. The people who get it still have pictures that look good on a screen."],
        ["shop", "Products in a shop", "Use “Best look” for the large picture and “Balanced” for the small ones. Zoom in to 200% to check labels and fabric."],
      ],
    },
    close: {
      title: "Compress your images now",
      text: "One photo for a form or a hundred for a website: add them at the top of this page, choose how small they should be, and compare before you save. It is free, it needs no account, and your pictures stay with you.",
      button: "Compress an image",
    },
  },
  "image/image-resizer": {
    intro:
      "Need a picture that is exactly 1,200 pixels wide, or half as large as it is now? This free image resizer changes the size of one picture or a whole batch. Type a width, move the percentage or pick a ready size for posts, banners and screens. You decide if the edges are cut or a border is added, and all of it happens in your browser, without an upload.",
    how: ["How to resize an image in four steps", "To resize a picture, add it, type the new width or height, and download it. The other side follows by itself, so nothing looks stretched."],
    features: ["Features of our free image resizer", "The right number of pixels for every place, for one picture or for many."],
    why: {
      title: "Benefits of the right image size",
      points: [
        ["It fits", "profile pictures, banners and print orders ask for a certain size, and a wrong one is cut in strange places."],
        ["It loads faster", "a page rarely needs more than 2,000 pixels, and a phone photo has about twice as many."],
        ["It looks sharp", "a picture in the right size is not blown up or squeezed by the site that shows it."],
        ["It matches", "a row of pictures with the same width looks tidy in a shop or a gallery."],
      ],
    },
    here: {
      title: "Benefits of using this resizer",
      points: [
        ["A whole batch at once", "set one width, and every picture keeps its own shape."],
        ["Ready sizes", "pick a post, a banner or a screen instead of looking up numbers."],
        ["True colors", "small bright details, such as leaves and city lights, keep their brightness."],
        ["Private and free", "nothing is uploaded, and there is no account to create."],
      ],
    },
    uses: {
      title: "Resizing pictures for everyday jobs",
      lead: "Where a certain size matters, and what we suggest to set.",
      items: [
        ["phone", "Social media posts", "Pick the ready size for the app and choose “Fill”. If a head or a word is cut off, move the frame yourself with [Crop Image](image/crop-image)."],
        ["web", "Pictures for a web page", "Set the width to 1,600 or 2,000 pixels for a large picture, and to 800 for one in the text. Then run it through [Image Compressor](image/image-compressor)."],
        ["print", "Photos for print", "Multiply the inches by 300. A 4 x 6 inch photo needs 1,200 x 1,800 pixels. If yours has fewer, [Image Upscaler](image/image-upscaler) can help."],
        ["work", "Slides and documents", "1,920 pixels in width fill a slide. Smaller pictures keep the file light enough to send by mail."],
      ],
    },
    close: {
      title: "Give your pictures the right size",
      text: "Add your pictures at the top of this page, type a width or pick a ready size, and take them home in one ZIP file. It costs nothing, works on phones and computers, and your originals stay as they are.",
      button: "Resize an image",
    },
  },
  "image/crop-image": {
    intro:
      "Too much sky, a stranger at the edge, or a square that has to be a square? Crop a picture here in a few seconds. Drag the frame, pick a shape such as 1:1 or 16:9, or type the exact size in pixels. You can also turn and mirror the picture. This free crop tool works in your browser, so your photo is never uploaded and nothing has to be installed.",
    how: ["How to crop an image in four steps", "To crop a picture, add it, move the frame over the part you want to keep, and download that part. The rest is left out."],
    features: ["Features of our free image cropper", "A clean cut, by eye or to the pixel."],
    why: {
      title: "Benefits of cropping a picture",
      points: [
        ["The subject stands out", "without the empty space around it, people see at once what the picture is about."],
        ["It fits the place", "a post, a story and a banner each have a shape of their own."],
        ["Distractions are gone", "a bin, a finger or half a person at the edge can simply be cut off."],
        ["It gets smaller", "fewer pixels also mean a smaller file."],
      ],
    },
    here: {
      title: "Benefits of using this cropper",
      points: [
        ["No loss where it counts", "PNG and WebP are saved exactly as they are, and JPG in a very high quality."],
        ["Exact when you need it", "type the width and the height in pixels instead of guessing."],
        ["Works without a mouse", "the arrow keys move the frame, and Shift with an arrow changes its size."],
        ["Private and free", "the photo stays on your device, and there is no account."],
      ],
    },
    uses: {
      title: "Cropping photos for everyday jobs",
      lead: "The shape depends on where the picture goes. These four come up most.",
      items: [
        ["person", "Profile pictures", "Choose 1:1 and leave some room above the head, since many apps cut the square into a circle."],
        ["phone", "Posts and stories", "Take 4:5 for a portrait post and 9:16 for a story. Keep words and faces away from the top and the bottom."],
        ["video", "Thumbnails and slides", "16:9 fits videos, slides and most screens. Put the subject to one side if a title has to go next to it."],
        ["receipt", "Scans and receipts", "Cut away the table around the paper and turn the picture the right way up. The text gets larger and easier to read."],
      ],
    },
    close: {
      title: "Crop your picture now",
      text: "Add a picture at the top of this page, drag the frame, and save the part that matters. It is free, there is no sign-up, and the place where the photo was taken is left out of the new file.",
      button: "Crop an image",
    },
  },
  "image/png-to-jpg": {
    intro:
      "Is a PNG too heavy to send, or does a site only take JPG? This free converter turns PNG pictures into JPG files right in your browser. Add one or many, choose the quality for each of them, and pick the color that goes behind see-through parts. Nothing is uploaded and nothing has to be installed, and you can save all files together in one ZIP.",
    how: ["How to convert PNG to JPG in three steps", "To turn a PNG into a JPG, add the file, check the quality and the background color, and download it. The conversion starts by itself."],
    features: ["Features of our free PNG to JPG converter", "Smaller pictures that open everywhere, each with its own settings."],
    why: {
      title: "Benefits of JPG for photos",
      points: [
        ["Much smaller", "a photo saved as PNG can take several times the space of a JPG that looks the same."],
        ["Opens everywhere", "every phone, browser, printer and office program reads JPG."],
        ["Accepted by forms", "job portals and offices often ask for JPG by name."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Quality by eye", "the tool checks how close each picture looks to the original, instead of using one number for all."],
        ["No black boxes", "see-through parts become white, or any color you like."],
        ["Many files at once", "every file has its own quality and its own download."],
        ["Private and free", "your pictures stay on your device, and there is no account."],
      ],
    },
    uses: {
      title: "When to turn a PNG into a JPG",
      lead: "JPG is not always better. These are the cases where it pays off.",
      items: [
        ["camera", "Photos saved as PNG", "Editing programs and some phones save photos as PNG. “Balanced” makes them far smaller, and you will hardly see it."],
        ["id", "Online forms", "If the form also has a size limit, run the JPG through [Image Compressor](image/image-compressor) and type the limit there."],
        ["shop", "Product pictures", "For a shop that wants a white background, leave the color on white. The cut-out then looks as if it was photographed that way."],
        ["work", "Pictures for reports", "JPG keeps a document light. For screenshots with small text, stay with PNG, because the letters are sharper."],
      ],
    },
    close: {
      title: "Convert your PNG files to JPG",
      text: "Drop your PNG files at the top of this page, and they become JPG while you watch. Change the quality if you like, then save one file or all of them. It is free and your pictures never leave your device.",
      button: "Convert PNG to JPG",
    },
  },
  "image/jpg-to-png": {
    intro:
      "Some programs, printers and shops ask for PNG, and a picture that is edited again and again is safer in that format. This free converter turns JPG and JPEG files into PNG in your browser, with every pixel kept. Add one picture or many, choose between best quality and a small file, and download them one by one or together in a ZIP. Nothing is uploaded.",
    how: ["How to convert JPG to PNG in three steps", "To turn a JPG into a PNG, add the file, choose the quality, and download it. “Best quality” keeps every pixel as it is."],
    features: ["Features of our free JPG to PNG converter", "An exact copy of your picture, in the format that loses nothing more."],
    why: {
      title: "Benefits of PNG",
      points: [
        ["No more loss", "a JPG gets a little worse each time it is saved, and a PNG does not."],
        ["Sharp text and lines", "letters, drawings and screenshots keep clean edges when you save them again."],
        ["Ready for transparency", "PNG can have see-through parts, so you can cut something out later."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Every pixel kept", "the picture is packed as tightly as possible, without changing it."],
        ["Small file when you want it", "fewer colors, or 75%, 50% and 25% of the size, make the PNG lighter."],
        ["Many files at once", "each one has its own settings, or you change all of them together."],
        ["Private and free", "the work is done on your device, without an account."],
      ],
    },
    uses: {
      title: "When to turn a JPG into a PNG",
      lead: "PNG files are larger, so it is worth knowing when you need one.",
      items: [
        ["paint", "Before you edit", "Convert first, then edit and save as often as you like. Only the last version has to become a JPG again."],
        ["print", "Printing on shirts and mugs", "Many print shops ask for PNG. To take the background away too, use [Background Remover](image/background-remover), which also saves PNG."],
        ["picture", "Logos and drawings", "If all you have is a JPG logo, a PNG keeps it from getting worse. The small blocks around the edges stay, though."],
        ["code", "Programs that insist", "Some games, apps and sign cutters only open PNG. “Small file” is enough for most of them."],
      ],
    },
    close: {
      title: "Convert your JPG files to PNG",
      text: "Add your pictures at the top of this page and take them back as PNG, exact to the pixel. It is free, it works on phones and computers, and your files stay on your device.",
      button: "Convert JPG to PNG",
    },
  },
  "image/webp-to-png": {
    intro:
      "You saved a picture from a website, and now your program does not open it? It is probably a WebP. This free converter turns WebP pictures into PNG files that open nearly everywhere, and see-through parts stay see-through. Add one or many and download them as single files or in a ZIP. The work happens in your browser, so nothing is uploaded or installed.",
    how: ["How to convert WebP to PNG in three steps", "To turn a WebP into a PNG, add the file and download it. With “Best quality” and “Full size”, no pixel changes."],
    features: ["Features of our free WebP to PNG converter", "From the format of the web to the one that every program knows."],
    why: {
      title: "Benefits of PNG over WebP",
      points: [
        ["Opens in older programs", "office software, photo printers and older editors often do not know WebP."],
        ["Keeps transparency", "logos and cut-outs work on any background, as before."],
        ["Safe to edit", "a PNG can be saved as often as you like without getting worse."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Exact", "every pixel of the WebP ends up in the PNG."],
        ["Lighter if you want", "“Small file” uses fewer colors, and you can shrink the picture on the way."],
        ["Many files at once", "save them one by one, or all in one ZIP file."],
        ["Private and free", "your pictures stay with you, and there is no sign-up."],
      ],
    },
    uses: {
      title: "When a WebP has to become a PNG",
      lead: "WebP is fine in a browser. Elsewhere it can get in the way.",
      items: [
        ["work", "Documents and slides", "Turn the picture into a PNG before you put it into a document, so that it also shows on a colleague’s older computer."],
        ["print", "Print orders", "Most upload forms for prints do not take WebP. Keep the full size, since paper shows more than a screen."],
        ["picture", "Logos from a website", "“Best quality” keeps the soft see-through edge, so the logo sits cleanly on any color."],
        ["paint", "Editing and crafting", "Older editors and cutting machines want PNG. For photos that do not need transparency, [PNG to JPG](image/png-to-jpg) makes them smaller afterwards."],
      ],
    },
    close: {
      title: "Open your WebP pictures anywhere",
      text: "Drop your WebP files at the top of this page and save them as PNG. It takes a moment, costs nothing, and your pictures never leave your device.",
      button: "Convert WebP to PNG",
    },
  },
  "image/heic-to-jpg": {
    intro:
      "Your iPhone saves photos as HEIC, but the form, the printer or the Windows computer wants JPG? This free converter opens HEIC and HEIF photos in your browser and turns them into JPG files that work everywhere. Add one photo or a whole trip, choose the quality, and save them together in a ZIP. Your photos are never uploaded.",
    how: ["How to convert HEIC to JPG in three steps", "To turn a HEIC photo into a JPG, add it, keep “Best quality” or take “Balanced”, and download it. It also works on Windows and Android."],
    features: ["Features of our free HEIC to JPG converter", "iPhone photos for everyone, without a program or an account."],
    why: {
      title: "Benefits of JPG for your photos",
      points: [
        ["Everyone can open them", "JPG works on every phone, computer, television and printer."],
        ["Websites accept them", "many upload forms still turn HEIC away."],
        ["Easy to edit", "every photo program reads JPG, also an old one."],
      ],
    },
    here: {
      title: "Benefits of using this converter",
      points: [
        ["Brings its own reader", "your system does not have to know HEIC, so it also works on Windows."],
        ["The right way up", "photos are turned as they should be, and wide colors are kept."],
        ["You decide about hidden data", "date, camera and location are left out unless you want to keep them."],
        ["Private and free", "the conversion runs on your device, with no sign-up."],
      ],
    },
    uses: {
      title: "When iPhone photos have to be JPG",
      lead: "Four situations where a HEIC file gets in the way, and what to set.",
      items: [
        ["laptop", "Photos on a Windows PC", "Add the whole folder, keep “Best quality”, and save one ZIP file. The photos then open with a double click."],
        ["id", "Forms and applications", "Take “Balanced”. If the file is still above the limit, use [Image Compressor](image/image-compressor) and type the size that is allowed."],
        ["print", "Prints and photo books", "“Best quality” is the one for paper. Turn on “Keep date, camera and location” if the shop sorts photos by date."],
        ["chat", "Sharing with family", "Not everyone has an iPhone. A JPG shows up in every chat and on every television."],
      ],
    },
    close: {
      title: "Turn your iPhone photos into JPG",
      text: "Add your HEIC photos at the top of this page and get JPG files back in a few seconds. It is free, it works on any system, and nobody but you sees your pictures.",
      button: "Convert HEIC to JPG",
    },
  },
  "image/watermark-image": {
    intro:
      "Before you share your photos, put your name on them. This free tool adds a text or a logo to one picture or to a whole batch. Choose the font, the color, the place and the strength, or repeat the mark across the picture. The preview follows each change. Everything runs in your browser, so your unmarked originals never leave your device.",
    how: ["How to add a watermark in four steps", "To watermark a photo, add it, write your text or choose a logo, set the place and the strength, and download the new picture. Your original stays as it is."],
    features: ["Features of our free watermark tool", "One mark for all of your pictures, in the size that suits each."],
    why: {
      title: "Benefits of a watermark",
      points: [
        ["People know who made it", "your name travels along when a picture is shared."],
        ["It brings visitors", "a web address in the corner leads back to you."],
        ["It puts off copycats", "a repeated mark makes a picture hard to use without asking."],
        ["Previews stay previews", "clients can choose from marked pictures before they pay for clean ones."],
      ],
    },
    here: {
      title: "Benefits of using this tool",
      points: [
        ["Same look everywhere", "the mark takes the same share of each picture, large or small."],
        ["Text or logo", "PNG and SVG logos keep their see-through background."],
        ["A whole batch at once", "save all of them in one ZIP file."],
        ["Private and free", "no upload, no account, and no mark of ours next to yours."],
      ],
    },
    uses: {
      title: "Watermarks for everyday jobs",
      lead: "How strong the mark should be depends on what you want it to do.",
      items: [
        ["camera", "Photographers", "For a client’s first look, repeat the mark over the whole picture at about 30% strength. Faces stay visible, and the picture stays yours."],
        ["shop", "Shops and makers", "A small logo in a corner at 60% is enough. Put it where the product is not, and keep the same corner for all."],
        ["home", "Flats, houses and cars", "Write your name and number. Pictures from listings are copied often, and buyers can then still find the right one."],
        ["paint", "Art and recipes", "Place the mark close to the middle rather than at the edge, where it could be cut off with one crop."],
      ],
    },
    close: {
      title: "Put your name on your pictures",
      text: "Add your photos at the top of this page, write your text or choose your logo, and save them all at once. It is free, your originals stay unmarked, and nothing is uploaded.",
      button: "Add a watermark",
    },
  },
  "image/image-upscaler": {
    intro:
      "A small or blurry picture does not have to stay that way. This free image upscaler makes it 2 or 4 times as large and draws sharper edges, with a neural network that runs in your own browser. Compare before and after, and set how crisp the result should look. There is no queue and no account, and your picture is not uploaded to anyone.",
    how: ["How to upscale an image in four steps", "To enlarge a picture, add it, choose 2 or 4 times, set the amount of detail, and download it. A small picture takes seconds, a large photo a minute or more."],
    features: ["Features of our free image upscaler", "More pixels and cleaner edges than ordinary enlarging gives you."],
    why: {
      title: "Benefits of a larger picture",
      points: [
        ["Good enough for paper", "a print needs about 300 pixels for each inch, and small pictures look soft on it."],
        ["Fits large screens", "an old photo fills a television without turning to mush."],
        ["Room to crop", "with more pixels, you can cut out a part and still have enough."],
      ],
    },
    here: {
      title: "Benefits of using this upscaler",
      points: [
        ["Sharper, not only bigger", "the network has learned what clear edges, hair and letters look like."],
        ["You set the strength", "move “Added detail” down if skin or grass looks painted. It does not start over."],
        ["Runs on your device", "every core of your processor helps, and your picture stays with you."],
        ["Free, with no sign-up", "no credits to buy and no mark on the result."],
      ],
    },
    uses: {
      title: "Enlarging pictures for everyday jobs",
      lead: "It works best on pictures that are small, but not badly damaged.",
      items: [
        ["picture", "Old digital photos", "Cameras of twenty years ago had few pixels. Take 2 times, and keep “Added detail” in the middle, so that faces stay natural."],
        ["print", "Posters and canvas", "Work out the pixels you need first: inches times 300, or times 150 for a poster seen from a distance. Then choose 2 or 4 times."],
        ["shop", "Small product pictures", "Suppliers often send tiny ones. 4 times gives a shop enough to zoom in. Run the result through [Image Compressor](image/image-compressor) for the web."],
        ["game", "Drawings and game art", "Flat colors and clear lines gain the most. Turn “Added detail” up, and compare at 100%."],
      ],
    },
    close: {
      title: "Make your picture larger and sharper",
      text: "Add a picture at the top of this page, choose 2 or 4 times, and look at both versions side by side. It is free, it runs on your own device, and you only save the result if you like it.",
      button: "Upscale an image",
    },
  },
  "image/background-remover": {
    intro:
      "Cut out a person, an animal or a product without drawing a single line. This free background remover finds the subject by itself, follows the edges down to the hair, and lets you fix by hand what it missed. Keep the background see-through or give it a color. The network comes to your browser, so your photo does not have to go anywhere.",
    how: ["How to remove a background in four steps", "To remove a background, add your photo, check the edges, pick see-through or a color, and download the cut-out. The first start takes longer, since about 50 MB are loaded once."],
    features: ["Features of our free background remover", "Clean cut-outs in full size, with brushes for the last bit."],
    why: {
      title: "Benefits of a clean background",
      points: [
        ["The subject is all that counts", "nobody looks at the kitchen behind your product."],
        ["It goes on anything", "a see-through picture fits on a poster, a slide or a website of any color."],
        ["One look for all", "photos from different places match when they share a background."],
        ["Shops ask for it", "many marketplaces want the main picture on plain white."],
      ],
    },
    here: {
      title: "Benefits of using this remover",
      points: [
        ["Full size", "the cut-out has as many pixels as your photo."],
        ["Clean hair and fur", "the old color is taken out of soft edges, so they do not glow on a new background."],
        ["Fix by hand", "one brush brings parts back, the other takes them away, and every stroke can be undone."],
        ["Private and free", "your photo stays on your device, and there is no account."],
      ],
    },
    uses: {
      title: "Cut-outs for everyday jobs",
      lead: "One clear subject gives the best result. These are the usual ones.",
      items: [
        ["shop", "Products for a shop", "Choose white, trim the empty space, and save a JPG. Take the photo in even light, so that the edges are easy to find."],
        ["person", "Profile and team photos", "Give everyone the same calm color. Zoom in on the hair, and use the Restore brush if a strand is missing."],
        ["paint", "Stickers, shirts and cards", "Keep it see-through and save a PNG. With [Image Upscaler](image/image-upscaler) it also gets large enough for print."],
        ["pet", "Pets and children", "Fur is hard for most tools. Photos where the animal stands out from the grass or the sofa work best."],
      ],
    },
    close: {
      title: "Remove a background now",
      text: "Add a photo at the top of this page and see your subject on its own a moment later. Fix the edges, choose a color or none, and save it in full size. It is free, and your photo stays yours.",
      button: "Remove a background",
    },
  },
};
