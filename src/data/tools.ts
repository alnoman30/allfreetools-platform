import type { IconName } from "@/lib/icons";
import type { CategorySlug } from "./categories";
import type { Format, FormatFamily, Plan, Runtime, Tool, ToolStatus, Workspace } from "./types";

/**
 * The image tools, Flip a Coin, KG to LBS and the QR code generator work. All others are SAMPLE
 * DATA for tools the platform plans to offer: they are "planned", their page says that they are
 * not connected yet, and search engines are told not to index it. Set `status: "live"`
 * once a tool works.
 *
 * To add a tool, add one row under its category. It then appears in search, its
 * category, the A to Z list, the sitemap (when live) and on its own page.
 */

const F: Record<string, FormatFamily> = { d: "document", i: "image", m: "media", t: "text", n: "data" };

type Row = [
  slug: string,
  name: string,
  description: string,
  icon: IconName,
  /** "family:label", for example "d:PDF" */
  input: string,
  output: string,
  accepts?: string,
  keywords?: string,
  extra?: { plan?: Plan; workspace?: Workspace; runtime?: Runtime; status?: ToolStatus; multiple?: boolean; featured?: number; isolated?: boolean },
];

function format(value: string): Format {
  const [family, label] = value.split(":");
  return { family: F[family], label };
}

function define(category: CategorySlug, defaults: { workspace: Workspace; runtime: Runtime; status?: ToolStatus }, rows: Row[]): Tool[] {
  return rows.map(([slug, name, description, icon, input, output, accepts = "", keywords = "", extra = {}]) => ({
    slug,
    category,
    name,
    description,
    icon,
    input: format(input),
    output: format(output),
    accepts: accepts ? accepts.split(" ") : [],
    multiple: extra.multiple ?? false,
    keywords: keywords ? keywords.split(",").map((k) => k.trim()) : [],
    plan: extra.plan ?? "free",
    workspace: extra.workspace ?? defaults.workspace,
    runtime: extra.runtime ?? defaults.runtime,
    status: extra.status ?? defaults.status ?? "planned",
    ...(extra.isolated ? { isolated: true } : {}),
    ...(extra.featured ? { featured: extra.featured } : {}),
  }));
}

const IMG = "jpg jpeg png webp heic heif avif";
const VID = "mp4 mov webm avi mkv";
const AUD = "mp3 wav m4a ogg flac";

export const tools: readonly Tool[] = [
  ...define("date-time", { workspace: "form", runtime: "browser" }, [
    ["age-calculator", "Age Calculator", "Get an exact age in years, months and days.", "calculator", "n:Birthday", "n:Age", "", "birthday, how old"],
    ["date-difference", "Date Difference", "Count the days between two dates.", "calculator", "n:Two dates", "n:Days", "", "days between, duration"],
    ["timestamp-converter", "Timestamp Converter", "Change Unix time to a date, and back.", "history", "n:Unix time", "n:Date", "", "epoch, unix"],
  ]),
  ...define("unit-converters", { workspace: "form", runtime: "browser" }, [
    ["kg-to-lbs", "KG to LBS", "Turn kilograms into pounds and ounces, or pounds into kilograms.", "weight", "n:Kilograms", "n:Pounds", "", "kilograms to pounds, kilogram, kilo, kilos, kgs, lb, lbs to kg, pounds to kilograms, pound, ounces, oz, stone, weight converter, mass, body weight, luggage", { status: "live" }],
    ["unit-converter", "Unit Converter", "Convert length, weight, heat and volume.", "arrow-left-right", "n:Miles", "n:Kilometers", "", "metric, imperial, kg, lbs, feet"],
  ]),
  ...define("business-finance", { workspace: "form", runtime: "browser" }, [
    ["loan-calculator", "Loan Calculator", "Estimate monthly payments and interest.", "calculator", "n:Loan", "n:Payment", "", "mortgage, interest, emi"],
    ["discount-calculator", "Discount Calculator", "Find the sale price and what you save.", "calculator", "n:Price", "n:Sale price", "", "sale, percent off"],
    ["tip-calculator", "Tip Calculator", "Add a tip and split the bill.", "calculator", "n:Bill", "n:Total", "", "restaurant, split bill"],
  ]),
  ...define("generators", { workspace: "form", runtime: "browser" }, [
    ["flip-a-coin", "Flip a Coin", "Get heads or tails, or put your own names on the coin.", "coins", "n:Two choices", "t:One answer", "", "heads or tails, coin toss, coin flip, coin flipper, toss a coin, best of 3, best of three, best of 5, random, decide, decision, yes or no, fifty fifty", { status: "live" }],
    ["qr-code-generator", "QR Code Generator", "Make a QR code from a link or some text.", "qr-code", "t:Link", "i:QR code", "", "barcode, scan, url", { featured: 8, status: "live" }],
    ["uuid-generator", "UUID Generator", "Create random unique IDs.", "plus", "n:Amount", "t:UUIDs", "", "guid, random id"],
    ["lorem-ipsum-generator", "Lorem Ipsum Generator", "Make filler text for a layout.", "type", "n:Length", "t:Text", "", "placeholder, dummy text"],
  ]),
  ...define("ai", { workspace: "text", runtime: "server" }, [
    ["summarize-text", "Summarize Text", "Get the main points of a long text.", "wand-sparkles", "t:Text", "t:Summary", "txt", "shorten, tldr, key points", { plan: "pro" }],
    ["paraphrase-text", "Paraphrase Text", "Say the same thing in different words.", "wand-sparkles", "t:Text", "t:New wording", "txt", "rewrite, reword", { plan: "pro" }],
    ["translate-text", "Translate Text", "Move text from one language to another.", "wand-sparkles", "t:Text", "t:Translation", "txt", "language, translator", { plan: "pro" }],
    ["alt-text-writer", "Alt Text Writer", "Describe an image for screen readers.", "wand-sparkles", "i:Image", "t:Alt text", IMG, "accessibility, image description", { plan: "pro", workspace: "image" }],
  ]),
  ...define("text", { workspace: "text", runtime: "browser" }, [
    ["word-counter", "Word Counter", "Count words, characters and reading time.", "whole-word", "t:Text", "n:Word count", "txt", "character count, essay, length", { featured: 9 }],
    ["grammar-checker", "Grammar Checker", "Find spelling and grammar slips.", "check", "t:Text", "t:Fixed text", "txt", "spelling, proofread", { runtime: "server" }],
    ["case-converter", "Case Converter", "Switch text to upper, lower or title case.", "type", "t:Text", "t:Text", "txt", "uppercase, lowercase, capitalize"],
    ["find-and-replace", "Find and Replace", "Swap words across a long text at once.", "scan-search", "t:Text", "t:Text", "txt", "substitute, change words"],
    ["remove-duplicate-lines", "Remove Duplicate Lines", "Keep one copy of each line.", "type", "t:Lines", "t:Unique lines", "txt", "dedupe, unique, list"],
    ["remove-line-breaks", "Remove Line Breaks", "Join broken lines into full paragraphs.", "type", "t:Text", "t:Text", "txt", "newline, pdf text"],
    ["sort-lines", "Sort Lines", "Put a list in A to Z or number order.", "type", "t:Lines", "t:Sorted lines", "txt", "alphabetical, order, list"],
    ["text-compare", "Text Compare", "Spot the differences between two texts.", "files", "t:Two texts", "t:Changes", "txt", "diff, difference"],
    ["slug-generator", "Slug Generator", "Turn a title into a clean web address.", "type", "t:Title", "t:Slug", "", "url, permalink"],
  ]),
  ...define("health-fitness", { workspace: "form", runtime: "browser" }, [
    ["bmi-calculator", "BMI Calculator", "Work out body mass index from height and weight.", "calculator", "n:Height, weight", "n:BMI", "", "body mass index"],
  ]),
  ...define("math", { workspace: "form", runtime: "browser" }, [
    ["percentage-calculator", "Percentage Calculator", "Work out percentages, rises and drops.", "calculator", "n:Numbers", "n:Percent", "", "percent, increase, decrease"],
  ]),
  ...define("education", { workspace: "form", runtime: "browser" }, [
    ["gpa-calculator", "GPA Calculator", "Turn grades and credits into a GPA.", "calculator", "n:Grades", "n:GPA", "", "college, school, grade point"],
  ]),
  ...define("image", { workspace: "image", runtime: "browser", status: "live" }, [
    ["image-compressor", "Image Compressor", "Cut image file size and keep it looking good.", "image-down", "i:Image", "i:Smaller image", IMG, "compress, reduce, optimize, kb, shrink photo", { featured: 4, multiple: true }],
    ["image-resizer", "Image Resizer", "Change an image to the exact size you need.", "scaling", "i:Image", "i:Resized image", IMG, "dimensions, pixels, scale, width, height", { featured: 5, multiple: true }],
    ["png-to-jpg", "PNG to JPG", "Change PNG images into JPG files.", "file-image", "i:PNG", "i:JPG", "png", "convert, jpeg", { featured: 6, multiple: true }],
    ["jpg-to-png", "JPG to PNG", "Change JPG images into PNG files.", "images", "i:JPG", "i:PNG", "jpg jpeg", "convert, jpeg, transparent", { featured: 7, multiple: true }],
    ["crop-image", "Crop Image", "Cut an image down to the part you want.", "crop", "i:Image", "i:Image", IMG, "trim, cut, aspect ratio"],
    ["webp-to-png", "WebP to PNG", "Open WebP images anywhere by saving as PNG.", "file-image", "i:WebP", "i:PNG", "webp", "convert", { multiple: true }],
    ["heic-to-jpg", "HEIC to JPG", "Turn iPhone photos into JPG files.", "smartphone", "i:HEIC", "i:JPG", "heic heif", "iphone, apple photo, convert", { multiple: true }],
    ["watermark-image", "Watermark Image", "Add text or a logo over an image.", "stamp", "i:Image", "i:Image", IMG, "logo, copyright, stamp", { multiple: true }],
    ["image-upscaler", "Image Upscaler", "Make a small image larger and sharper.", "image-upscale", "i:Image", "i:Larger image", IMG, "enlarge, enhance, increase resolution", { plan: "pro", multiple: true }],
    ["background-remover", "Background Remover", "Cut the subject out of its background.", "scissors", "i:Photo", "i:PNG", IMG, "remove bg, transparent, cutout", { plan: "pro", multiple: true, isolated: true }],
  ]),
  ...define("pdf", { workspace: "document", runtime: "server" }, [
    ["pdf-to-word", "PDF to Word", "Turn a PDF into a Word file you can edit.", "file-pen-line", "d:PDF", "d:DOCX", "pdf", "docx, doc, convert, edit pdf, pdf 2 word", { featured: 1 }],
    ["merge-pdf", "Merge PDF", "Join several PDFs into one, in your order.", "combine", "d:PDFs", "d:One PDF", "pdf", "combine, join, append, bind", { featured: 2, multiple: true }],
    ["compress-pdf", "Compress PDF", "Make a PDF smaller so it is easy to send.", "file-archive", "d:PDF", "d:Smaller PDF", "pdf", "reduce, shrink, small, optimize, size", { featured: 3 }],
    ["split-pdf", "Split PDF", "Pull pages out into separate PDF files.", "scissors", "d:PDF", "d:PDFs", "pdf", "extract pages, separate, cut"],
    ["rotate-pdf", "Rotate PDF", "Turn sideways pages the right way up.", "rotate-cw", "d:PDF", "d:PDF", "pdf", "turn, orientation, landscape"],
    ["organize-pdf", "Organize PDF", "Reorder, remove and add PDF pages.", "files", "d:PDF", "d:PDF", "pdf", "reorder, arrange, delete pages, sort"],
    ["pdf-to-jpg", "PDF to JPG", "Save each PDF page as a JPG image.", "file-image", "d:PDF", "i:JPG", "pdf", "image, picture, export pages"],
    ["pdf-to-excel", "PDF to Excel", "Move tables from a PDF into a spreadsheet.", "file-pen-line", "d:PDF", "n:XLSX", "pdf", "table, spreadsheet, xls", { plan: "pro" }],
    ["ocr-pdf", "OCR PDF", "Make scanned pages searchable and selectable.", "scan-search", "d:Scan", "d:PDF", "pdf jpg jpeg png", "text recognition, scanned, searchable", { plan: "pro" }],
    ["sign-pdf", "Sign PDF", "Add your signature to a PDF.", "file-pen-line", "d:PDF", "d:Signed PDF", "pdf", "signature, esign, contract"],
    ["watermark-pdf", "Watermark PDF", "Put text or a logo on every page.", "file-text", "d:PDF", "d:PDF", "pdf", "stamp, logo, draft"],
    ["crop-pdf", "Crop PDF", "Trim the margins of PDF pages.", "crop", "d:PDF", "d:PDF", "pdf", "margins, trim"],
    ["word-to-pdf", "Word to PDF", "Save a Word file as a PDF.", "file-text", "d:DOCX", "d:PDF", "doc docx", "convert, doc"],
    ["excel-to-pdf", "Excel to PDF", "Save a spreadsheet as a PDF.", "file-text", "n:XLSX", "d:PDF", "xls xlsx", "convert, spreadsheet"],
    ["powerpoint-to-pdf", "PowerPoint to PDF", "Save slides as a PDF.", "file-text", "d:PPTX", "d:PDF", "ppt pptx", "convert, slides, presentation"],
    ["epub-to-pdf", "EPUB to PDF", "Turn an ebook into a PDF.", "file-text", "d:EPUB", "d:PDF", "epub", "ebook, kindle, convert"],
  ]),
  ...define("video-audio", { workspace: "media", runtime: "server" }, [
    ["video-converter", "Video Converter", "Change a video to MP4, MOV, WebM and more.", "clapperboard", "m:Video", "m:MP4", VID, "mp4, mov, avi, convert"],
    ["compress-video", "Compress Video", "Shrink a video so it uploads faster.", "clapperboard", "m:Video", "m:Smaller video", VID, "reduce, size, mb"],
    ["trim-video", "Trim Video", "Keep only the part of a clip you need.", "scissors", "m:Video", "m:Short clip", VID, "cut, shorten"],
    ["video-to-gif", "Video to GIF", "Turn a short clip into a looping GIF.", "images", "m:Video", "i:GIF", VID, "animated, loop, meme"],
    ["mute-video", "Mute Video", "Remove the sound from a video.", "audio-lines", "m:Video", "m:Silent video", VID, "remove audio, silent"],
    ["resize-video", "Resize Video", "Fit a video to the shape and size you need.", "scaling", "m:Video", "m:Video", VID, "vertical, square, aspect ratio, resolution"],
    ["merge-videos", "Merge Videos", "Join clips together into one video.", "combine", "m:Clips", "m:One video", VID, "combine, join", { plan: "pro", multiple: true }],
    ["audio-converter", "Audio Converter", "Change sound files to MP3, WAV, M4A and more.", "audio-lines", "m:Audio", "m:MP3", AUD, "wav, m4a, convert"],
    ["mp4-to-mp3", "MP4 to MP3", "Save the sound from a video as an MP3.", "audio-lines", "m:MP4", "m:MP3", "mp4", "extract audio, video to audio"],
    ["trim-audio", "Trim Audio", "Cut the start, end or middle of a recording.", "scissors", "m:Audio", "m:Short audio", AUD, "cut, ringtone, shorten"],
    ["merge-audio", "Merge Audio", "Join several recordings into one track.", "combine", "m:Tracks", "m:One track", AUD, "join, combine", { multiple: true }],
    ["change-volume", "Change Volume", "Make a recording louder or quieter.", "audio-lines", "m:Audio", "m:Audio", AUD, "louder, gain, normalize"],
    ["noise-reducer", "Noise Reducer", "Lower hiss and hum behind a voice.", "audio-lines", "m:Audio", "m:Clean audio", AUD, "denoise, hum, hiss, background noise", { plan: "pro" }],
  ]),
  ...define("development", { workspace: "text", runtime: "browser" }, [
    ["json-formatter", "JSON Formatter", "Tidy up JSON and find where it breaks.", "file-braces", "t:JSON", "t:Tidy JSON", "json", "beautify, pretty print, validate, lint", { featured: 10 }],
    ["html-formatter", "HTML Formatter", "Indent messy HTML so it is easy to read.", "code-xml", "t:HTML", "t:Tidy HTML", "html htm", "beautify, pretty print"],
    ["css-minifier", "CSS Minifier", "Strip spaces and comments from CSS.", "code-xml", "t:CSS", "t:Smaller CSS", "css", "compress, minify"],
    ["sql-formatter", "SQL Formatter", "Lay out SQL queries clearly.", "code-xml", "t:SQL", "t:Tidy SQL", "sql", "beautify, query"],
    ["base64-encoder", "Base64 Encoder", "Encode and decode Base64 text.", "code-xml", "t:Text", "t:Base64", "", "decode, encode"],
    ["url-encoder", "URL Encoder", "Encode and decode text for web addresses.", "code-xml", "t:Text", "t:URL text", "", "percent encoding, decode, uri"],
    ["regex-tester", "Regex Tester", "Try a pattern against sample text.", "scan-search", "t:Pattern", "t:Matches", "", "regular expression, match"],
    ["jwt-decoder", "JWT Decoder", "Read what is inside a JSON Web Token.", "file-lock", "t:JWT", "t:JSON", "", "token, auth"],
    ["markdown-to-html", "Markdown to HTML", "Turn Markdown into HTML you can paste.", "code-xml", "t:MD", "t:HTML", "md", "convert, readme"],
  ]),
  ...define("security", { workspace: "form", runtime: "browser" }, [
    ["password-generator", "Password Generator", "Create strong, random passwords.", "file-lock", "n:Length", "t:Password", "", "random, strong, secure"],
    ["password-strength-checker", "Password Strength Checker", "See how hard a password is to guess.", "shield-check", "t:Password", "n:Score", "", "secure, test password"],
    ["hash-generator", "Hash Generator", "Make SHA-256 and other hashes.", "file-lock", "t:Text", "t:Hash", "", "sha256, md5, checksum"],
    ["protect-pdf", "Protect PDF", "Add a password to a PDF.", "file-lock", "d:PDF", "d:Locked PDF", "pdf", "encrypt, password, lock", { workspace: "document", runtime: "server" }],
    ["unlock-pdf", "Unlock PDF", "Remove a password you know from a PDF.", "lock", "d:Locked PDF", "d:PDF", "pdf", "decrypt, remove password", { workspace: "document", runtime: "server" }],
    ["remove-image-metadata", "Remove Image Metadata", "Strip location and camera data from photos.", "shield-check", "i:Photo", "i:Clean photo", "jpg jpeg png heic", "exif, gps, privacy, location", { workspace: "image" }],
  ]),
  ...define("productivity", { workspace: "document", runtime: "server" }, [
    ["compare-documents", "Compare Documents", "See what changed between two versions.", "files", "d:Two files", "d:Changes", "pdf docx", "diff, versions, redline", { plan: "pro", multiple: true }],
  ]),
  ...define("social-media", { workspace: "form", runtime: "server" }, [
    ["open-graph-preview", "Open Graph Preview", "See how a link looks when it is shared.", "image", "t:Link", "i:Preview", "", "facebook, social card, og"],
  ]),
  ...define("seo", { workspace: "form", runtime: "browser" }, [
    ["meta-tag-generator", "Meta Tag Generator", "Write title and description tags for a page.", "code-xml", "t:Page info", "t:HTML", "", "title tag, description, head"],
    ["serp-preview", "Search Result Preview", "See how a page title may look in search.", "scan-search", "t:Page info", "i:Preview", "", "google, snippet, serp"],
    ["robots-txt-generator", "Robots.txt Generator", "Tell crawlers which pages to skip.", "file-text", "t:Rules", "t:TXT", "", "crawler, disallow"],
    ["sitemap-generator", "Sitemap Generator", "Build an XML sitemap from a list of links.", "file-braces", "t:Links", "t:XML", "", "xml, index"],
    ["keyword-density-checker", "Keyword Density Checker", "See how often each word appears.", "whole-word", "t:Text", "n:Report", "txt", "frequency, count", { workspace: "text" }],
  ]),
  ...define("convert", { workspace: "form", runtime: "server" }, [
    ["zip-files", "ZIP Files", "Pack several files into one ZIP.", "file-archive", "d:Files", "d:ZIP", "*", "compress, archive, folder", { multiple: true }],
    ["unzip-files", "Unzip Files", "Open a ZIP and take out its files.", "file-archive", "d:ZIP", "d:Files", "zip", "extract, archive, rar"],
    ["svg-to-png", "SVG to PNG", "Turn vector art into a PNG image.", "file-image", "i:SVG", "i:PNG", "svg", "vector, convert", { workspace: "image", runtime: "browser" }],
    ["json-to-csv", "JSON to CSV", "Turn JSON records into spreadsheet rows.", "arrow-left-right", "t:JSON", "n:CSV", "json", "convert, spreadsheet", { workspace: "text", runtime: "browser" }],
    ["csv-to-json", "CSV to JSON", "Turn spreadsheet rows into JSON records.", "arrow-left-right", "n:CSV", "t:JSON", "csv", "convert", { workspace: "text", runtime: "browser" }],
    ["xml-to-json", "XML to JSON", "Turn XML data into JSON.", "arrow-left-right", "t:XML", "t:JSON", "xml", "convert", { workspace: "text", runtime: "browser" }],
    ["ebook-converter", "Ebook Converter", "Change ebooks between EPUB and MOBI.", "files", "d:EPUB", "d:MOBI", "epub mobi", "kindle, book"],
    ["font-converter", "Font Converter", "Change fonts between TTF, OTF and WOFF2.", "type", "d:TTF", "d:WOFF2", "ttf otf woff woff2", "webfont, typeface"],
    ["csv-to-excel", "CSV to Excel", "Open a CSV as a clean Excel file.", "file-text", "n:CSV", "n:XLSX", "csv", "spreadsheet, convert", { workspace: "document" }],
  ]),
];
