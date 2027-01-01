# AllFreeTools

৮০০+ online tool-এর platform-এর frontend। এখন আছে homepage, সব tool-এর তালিকা, ২৪টা category page আর ১১০টা tool page।

**৭৫টা tool আসলেই কাজ করে: ১০টা Image, ৬টা Unit converter, ৭টা Date & Time, ৭টা Business & Finance, ৫টা Game, ৯টা Generator, ৪টা Home & DIY, ৮টা Writing & Text, ৮টা Health & Fitness, ৩টা Education, ২টা Social Media, ২টা Development, Merge PDF, Caesar Cipher, CPM Calculator আর Keyboard Tester।** ছবি বা PDF কোথাও upload হয় না, সব কাজ visitor-এর নিজের browser-এ হয়। বাকি ৩৫টা tool এখনো নমুনা: File বেছে নেওয়া যায়, কিন্তু কাজ হয় না, আর page-এ সেটা স্পষ্ট করে লেখা আছে।

## চালানো

Node.js 20.9 বা তার নতুন version লাগবে।

```bash
npm install
npm run dev
```

তারপর browser-এ http://localhost:3000 খুলুন।

| Command | কাজ |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Production build চালানো |
| `npm run lint` | Code-এর নিয়ম পরীক্ষা |
| `npm run typecheck` | TypeScript পরীক্ষা |

## Vercel-এ তোলা

1. Project টা GitHub-এ push করুন।
2. Vercel-এ repo টা import করুন। কোনো setting বদলাতে হবে না।
3. Environment variable দিন: `NEXT_PUBLIC_SITE_URL` = আপনার আসল domain, যেমন `https://example.com`। Canonical link আর sitemap এটা ব্যবহার করে।

`npm run dev` আর `npm run build` নিজে থেকেই ONNX Runtime-এর file গুলো `public/ort`-এ আর PDF.js-এর file গুলো `public/pdfjs`-এ copy করে নেয়। এই দুটো folder Git-এ রাখতে হয় না।

অন্য কোথাও host করলে `next.config.ts`-এর `headers` গুলো কাজ করছে কি না দেখে নিন। ওগুলো ছাড়াও সব চলে, শুধু graphics card নেই এমন device-এ Background Remover ধীর হয়।

## যে tool গুলো কাজ করে

| Tool | Code |
| --- | --- |
| Compressor, Resizer, PNG/JPG/WebP/HEIC converter, Crop, Watermark | `src/components/image/tools/` |
| Flip a Coin | `src/components/coin/`, `src/lib/coin/`, `src/lib/random.ts` |
| Unit converter ছয়টা | `src/components/units/`, `src/lib/units/` |
| Date & Time-এর সাতটা tool | `src/components/time/`, `src/lib/time/` |
| Business & Finance-এর সাতটা calculator | `src/components/money/`, `src/lib/money/`, `src/data/finance-content.ts` |
| পাঁচটা game | `src/components/games/`, `src/lib/games/` |
| QR Code Generator | `src/components/image/tools/qr-maker.tsx`, `src/lib/qr/` |
| Square Footage, Gravel, Roofing, Board Foot | `src/components/home/`, হিসাব `src/lib/home/`, পাথরের ছবি `public/assets/gravel/` |
| Keyboard Tester | `src/components/keyboard/`, key-এর জায়গা আর নিয়ম `src/lib/keyboard/` |
| Character Counter, Syllable Counter, Cursive, Bold, Morse, Binary, NATO, Invisible Character | `src/components/text/`, হিসাব `src/lib/text/`, ভূতের ছবি `public/assets/text/` |
| TDEE, Macro, Water, One Rep Max, Sleep, Period, Ovulation, Reaction Time | `src/components/health/`, সূত্র আর সংখ্যা `src/lib/health/` |
| Merge PDF | `src/components/pdf/`, কাজ `src/lib/pdf/`, page-এর লেখা `src/data/pdf-content.ts` |
| Caesar Cipher | `src/components/security/`, হিসাব `src/lib/text/caesar.ts`, ছাপানোর চাকা `src/lib/text/wheel-pdf.ts`, page-এর লেখা `src/data/security-content.ts` |
| CPM Calculator | `src/components/marketing/`, হিসাব `src/lib/marketing/cpm.ts`, page-এর লেখা `src/data/marketing-content.ts` |
| Discord Timestamp Generator, Instagram Fonts | `src/components/social/`, হিসাব `src/lib/social/`, time zone `src/lib/time/zones.ts`, page-এর লেখা `src/data/social-content.ts` |
| GPA Calculator, Multiplication Chart, Typing Test | `src/components/education/`, হিসাব `src/lib/education/`, type করার শব্দ আর বাক্য `src/data/typing.ts`, page-এর লেখা `src/data/education-content.ts` |
| Yes or No Wheel, Random Number Wheel | `src/components/generators/`, চাকাটা `wheel.tsx`, হিসাব `src/lib/generators/wheel.ts` |
| Icebreaker, Would You Rather, Random Object | `src/components/generators/`, প্রশ্ন আর জিনিসের তালিকা `src/data/icebreakers.ts`, `would-you-rather.ts`, `things.ts` |
| Fantasy Name, Nickname | `src/components/generators/`, নাম বানানোর নিয়ম `src/lib/generators/fantasy.ts`, `nicknames.ts` |
| Image Upscaler | `src/components/image/tools/upscaler.tsx`, `src/lib/image/upscale/` |
| Background Remover | `src/components/image/tools/background-remover.tsx`, `src/lib/image/cutout/` |

- Rust code `engine/`-এ, আর কীভাবে build করতে হয় সেটা `engine/README.md`-এ। Site চালাতে Rust লাগে না।
- একসাথে কয়েকটা ছবির কাজ চলে (`src/lib/image/pool.ts`), তাই page আটকে যায় না।
- Background Remover প্রথমবার প্রায় ৫০ MB download করে (network আর তার runtime), তারপর browser সেটা রেখে দেয়।
- Background Remover-এর "Fix by hand" brush: `src/components/image/retoucher.tsx` আর `src/lib/image/retouch.ts` (preview), `engine/src/matte.rs`-এর `retouch` (পুরো মাপের file)। হিসাব দুই জায়গায় এক, বদলালে দুটোই বদলাবেন।
- **401(k)-এর সীমা প্রতি বছর বদলায়।** IRS সাধারণত November-এ নতুন সংখ্যা দেয়। তখন `src/lib/money/growth.ts`-এর `LIMITS` আর `src/data/finance-content.ts`-এর প্রথম প্রশ্নের উত্তর (আর title-এর বছর) বদলাবেন। এখন ২০২৭ সালের সংখ্যা আছে (IRS Notice 2026-66)।
- Image converter-গুলো শুধু নামের format-টাই নেয় (`src/components/image/tools/converter.tsx`-এর `endings`)। নতুন converter বানালে `endings` আর `converters`-এ একটা করে line যোগ করবেন।
- Image Upscaler আর Background Remover "Pro" হিসেবে চিহ্নিত, কিন্তু payment নেই বলে এখন সবার জন্য খোলা।

## কোথায় কী আছে

```text
src/
  app/                    Page আর route
    tools/                /tools/, /tools/image/, /tools/image/crop-image/
    (info)/               Pricing, About, Contact, Privacy, Terms, Sign in
    globals.css           সব রং, মাপ আর font size
  components/
    ui/                   shadcn/ui ধাঁচের button, dialog, switch...
    sections/             Homepage-এর একেকটা অংশ
    search/               Search bar, নিজে নিজে লেখা হওয়া উদাহরণ (`typing-hint.tsx`), panel আর Ctrl K dialog
    tools/                Tool card, filter তালিকা, tool page-এর নিচের section-গুলো (`page-sections.tsx`)
    workspace/            Tool page-এর কাজের জায়গা (file, text, form, play)
    image/                Image tool-এর interface
  data/                   Tool, category, plan আর লেখা
    sections/             প্রতিটা চালু tool-এর page-এর section-গুলোর লেখা
  lib/                    Search, filter, recent tools
  lib/api/                Go API-এর জন্য type আর client
  lib/image/, lib/qr/     Image engine-এর সাথে যোগাযোগ
  config/site.ts          নাম, menu, file মোছার সময়
engine/                   Rust code
public/assets/home/       Homepage-এর চলন্ত ছবি (SVG)
public/icons/             Tool আর category-র icon (SVG)
public/models/            দুটো neural network
```

## সাধারণ কাজ

**নাম বদলানো:** `src/config/site.ts`-এ `name`। Logo: `src/components/brand/logo.tsx` (SVG, গাঢ় background-এর রং আলাদা দেওয়া আছে)। Favicon: `src/app/favicon.ico`, `icon.png` আর `apple-icon.png`।

**Tool-এর তালিকা:** `src/data/tools.ts`। এখানে আছে team-এর tool sheet-এর ১০০টা tool, আর sheet-এর বাইরে বানানো হয়ে যাওয়া ১০টা (Image tool আর QR Code)। যেগুলো বানানো হয়নি সেগুলো `planned`, গায়ে "Soon" থাকে।

**নতুন tool যোগ করা:** `src/data/tools.ts`-এ category-র নিচে একটা লাইন যোগ করুন, আর `public/icons/<category>/<slug>.svg`-এ তার icon রাখুন। Icon না থাকলে build থেমে গিয়ে কোন file টা নেই সেটা বলে দেবে। ছক ভরার tool হলে `form`, লেখা বসানোর হলে `text`, game বা চাপ দিয়ে চালানোর জিনিস (Stopwatch, wheel, test) হলে `workspace: "play"`।

```ts
["avif-to-png", "AVIF to PNG", "Change AVIF images into PNG files.", "i:AVIF", "i:PNG", "avif", "convert, transparent"],
```

Search, filter, category page আর নিজের page, সব জায়গায় tool টা নিজে থেকেই চলে আসবে।

**নতুন category:** `src/data/categories.ts`-এ একটা object, `public/icons/<slug>.svg`-এ তার icon, তারপর `tools.ts`-এ তার tool গুলো। যে category-তে এখনো কোনো tool নেই, সেটা list-এর শেষে "Coming soon" হয়ে থাকে। প্রথম tool যোগ করলেই নিজের জায়গায় চলে আসে, আর তখনই search engine-এর sitemap-এ ঢোকে।

**PNG to JPG, JPG to PNG, WebP to PNG, HEIC to JPG:** চারটা একই component, `src/components/image/tools/converter.tsx`। একটা ছবির সারি `converter-row.tsx`-এ, আর বড় করে পাশাপাশি দেখা `side-by-side.tsx`-এ। প্রতিটা ছবির নিজের settings থাকে `picture-store.ts`-এর `choices`-এ, আর "For all" সেগুলো সব ছবিতে একসাথে বদলায়। নতুন image converter (যেমন PNG to WebP) বানালে এই component-টাই ব্যবহার করুন।

**Flip a Coin:** ফলাফল আসে `src/lib/random.ts` থেকে (browser-এর `crypto`), নিয়ম আর হিসাব `src/lib/coin/game.ts`-এ। শব্দ কোনো ফাইল নয়, `src/lib/coin/samples.ts` অঙ্ক কষে বানায়। Coin-এর ছবি `src/components/coin/heads.svg` আর `tails.svg`। নতুন কোনো random tool (Dice, Random Number) বানালে `random.ts`-ই ব্যবহার করুন, `Math.random` নয়।

**KG to LBS:** লেখা সংখ্যা পড়া আর দেখানো `src/lib/units/number.ts`-এ, ওজনের হিসাব `src/lib/units/weight.ts`-এ। নতুন converter (যেমন CM to Inches) বানালে `number.ts`-টাই ব্যবহার করুন, তাহলে "1,234.5" আর "70,5" সব জায়গায় একইভাবে কাজ করবে। দুই পাতার একই রকম অংশ (box, copy button, হিসাব) `src/components/units/parts.tsx`-এ, আর তালিকায় কোন কোন ওজন থাকবে সেটা `kg-to-lbs.tsx` আর `lbs-to-kg.tsx`-এর `lists`-এ।

**LBS to KG:** Pounds and ounces আর stone পড়া হয় `weight.ts`-এর `readPair`-এ। Gym-এর plate-এর হিসাব `src/lib/units/plates.ts`, baby chart `baby-chart.tsx`, আর spreadsheet থেকে অনেক ওজন একসাথে বদলানো `list-converter.tsx`। একসাথে কত লাইন নেবে সেটা ওখানকার `MAX_LINES`।

**MM, CM to Inches আর Celsius, Fahrenheit:** দৈর্ঘ্যের হিসাব `src/lib/units/length.ts`-এ (ভগ্নাংশ, ফুট-ইঞ্চি, "30 x 20 x 10"), তাপমাত্রার হিসাব `src/lib/units/temperature.ts`-এ (oven আর gas mark-সহ)। Page দুটো `src/components/units/length.tsx` আর `temperature.tsx`, প্রতিটা দুটো করে tool চালায়। টেনে মাপ বসানোর ruler আর thermometer একই component, `scale.tsx`। তালিকা `quick-table.tsx`, একসাথে অনেক মাপ `column-converter.tsx`। Inches to CM বানালে `length.tsx`-এর `SwapButton`-এর জায়গায় `SwapLink` দিন, তাহলে swap চাপলে ওই page-এ যাবে।

**Date & Time-এর সাতটা tool:** সব হিসাব `src/lib/time/`-এ, আর React ছাড়াই চলে: ঘড়ির সময় `clock.ts`, তারিখ আর বয়স `calendar.ts`, বেতন আর overtime `time-card.ts`, stopwatch `stopwatch.ts`। প্রতিটা tool-এর page `src/components/time/`-এ, আর সবার common অংশ (সময় আর তারিখের input, উত্তরের box) `parts.tsx`-এ। এখনকার সময় লাগলে `src/lib/use-now.ts`-এর `useNow` বা `useToday` ব্যবহার করুন, সরাসরি `new Date()` নয়, না হলে server আর browser-এর লেখা মিলবে না। Time Card আর Stopwatch-এর তথ্য visitor-এর নিজের browser-এ থাকে (`src/lib/use-saved.ts`)। Page-এর লেখা `src/data/time-content.ts` আর `time-explainers.ts`-এ।

**পাঁচটা game (2048, Snake, Tic Tac Toe, CPS Test, Magic 8 Ball):** নিয়ম `src/lib/games/`-এ, React ছাড়াই চলে। সবার common কাঠামো `src/components/games/frame.tsx`: চওড়া card, full screen, score আর শেষের বার্তা (`Verdict`)। Key আর swipe `controls.ts`-এ, confetti `confetti.tsx`-এ, শব্দ `src/lib/games/sounds.ts`-এ। জেতা আর হারার animation `globals.css`-এ (`hop`, `sag`, `jolt`, `pop-join`)। Snake canvas-এ আঁকা হয়, সেটা `snake-engine.ts`। নতুন game বানালে `GamePage` ব্যবহার করলেই চওড়া screen, sound button আর full screen পাবেন। শব্দ on/off সব tool-এ একটাই setting (`src/lib/sound.ts`)।

**Input-এর focus border:** Click করলে শুধু category-র রঙের ১px border দেখায়। একা input, textarea বা select-এ এটা নিজে থেকেই হয় (`globals.css`)। Input-এর সাথে একই box-এ একক বা button থাকলে box-এ `field` class দিন।

**সূত্রের section ("The KG to LBS formula"):** Unit converter আর calculator-এর নিচে সূত্র, উদাহরণ, ধাপে ধাপে হিসাব আর দুই এককের পরিচয় দেখায়। লেখা `src/data/unit-explainers.ts`-এ, design `src/components/units/explain.tsx`-এ। নতুন converter-এ চাইলে `unit-explainers.ts`-এ একটা অংশ লিখে `unit-content.ts`-এ `explain` দিন। উদাহরণের সংখ্যা হাতে লেখা, তাই বসানোর আগে মিলিয়ে নিন।

**Tool অন্য category-তে সরানো:** `tools.ts`-এ লাইনটা নতুন category-র নিচে নিন। Tool-টা যদি `live` হয়, পুরোনো ঠিকানাটা `next.config.ts`-এর `moved` list-এ যোগ করুন, নাহলে পুরোনো link কাজ করবে না।

**Tool page-এর section-গুলো:** প্রতিটা চালু tool-এর নিচে একই ক্রমে থাকে: পরিচয় আর ছোট ছবি, ধাপের card, (থাকলে) সূত্র, Features, রোজকার কাজে ব্যবহার, প্রশ্ন, শেষের লেখা আর button, আরও tool আর blog-এর guide। লেখা `src/data/sections/`-এ, category ধরে একেকটা file, সব একসাথে হয় `index.ts`-এ। কোন ঘরে কী লিখতে হবে সেটা `src/data/types.ts`-এর `PageSections`-এ। Design `src/components/tools/page-sections.tsx`-এ।

- লেখার ভেতরে অন্য tool-এর link দিতে `[Merge PDF](pdf/merge-pdf)` লিখুন। ভুল ঠিকানা দিলে build থেমে যায়।
- `uses`-এর icon-এর নামগুলো `src/components/tools/use-icons.ts`-এ। ধাপের card-এর icon নিজে থেকেই আসে, ধাপের শিরোনামের শব্দ দেখে (`step-icon.ts`)।
- কোনো tool `live` করলে তার লেখা না থাকলে production build থেমে গিয়ে নামটা বলে দেয়। `planned` tool-এ শুধু ধাপ, প্রশ্ন আর আরও tool দেখায়।

**ধাপ, প্রশ্ন আর "About this tool"-এর লেখা:** Image tool-এর জন্য `src/data/image-content.ts`, Generator-এর জন্য `src/data/generator-content.ts`, Unit converter-এর জন্য `src/data/unit-content.ts`, Writing & Text-এর জন্য `src/data/text-content.ts`, Health & Fitness-এর জন্য `src/data/health-content.ts`, Date & Time-এর জন্য `src/data/time-content.ts`, Home & DIY-এর জন্য `src/data/home-content.ts`, Network & Web-এর জন্য `src/data/network-content.ts`, Game-এর জন্য `src/data/game-content.ts`, Development-এর জন্য `src/data/code-content.ts`, বাকিদের জন্য `src/data/tool-content.ts`। কোনো tool-এর নিজের লেখা না থাকলে তিনটা section তার তথ্য থেকে নিজেই তৈরি হয়। Google আর browser tab-এ আলাদা শিরোনাম চাইলে একই জায়গায় `title` দিন।

**Generator-এ নতুন প্রশ্ন বা জিনিস যোগ করা:** `src/data/icebreakers.ts`, `src/data/would-you-rather.ts` বা `src/data/things.ts`-এ একটা লাইন যোগ করলেই হয়। জিনিসের ছবি আসে `lucide-react` থেকে। Page-এর লেখায় মোট সংখ্যা (১৫০, ১২০, ২২৩) বলা আছে, সেটা `src/data/generator-content.ts`-এ বদলাবেন।

**পাথর, কাঠ আর shingle-এর মাপ:** এক cubic yard পাথরের ওজন `src/lib/home/gravel.ts`-এ, কাঠের ওজন আর রং `src/lib/home/lumber.ts`-এ, এক square-এ কত felt আর পেরেক লাগে সেটা `src/lib/home/roof.ts`-এ।

**Keyboard Tester:** কোন keyboard-এ কোন key কোথায় থাকবে সেটা `src/lib/keyboard/layouts.ts`-এ, key-এর নাম `names.ts`-এ। কত দ্রুত দুবার এলে সেটা "type twice", আর কতক্ষণ চাপা থাকলে "stay down", সেই সীমা `test.ts`-এর শুরুতে (`TWICE_WITHIN`, `STUCK_AFTER`)। Key চাপার শব্দ `sounds.ts` অঙ্ক কষে বানায়, কোনো ফাইল নয়। কে কী চাপল সেটা কোথাও রাখা হয় না, শুধু বেছে নেওয়া keyboard-এর নামটা visitor-এর browser-এ থাকে।

**কাজ করে এমন নতুন tool:** component বানিয়ে `src/components/workspace/workspace.tsx`-এর `apps`-এ যোগ করুন, আর `tools.ts`-এ `status: "live"` দিন।

**Smooth scroll (Lenis):** `src/components/layout/smooth-scroll.tsx`। আরও ধীর বা দ্রুত করতে `new Lenis({ ... })`-এ `lerp` দিন: default `0.1`, ছোট সংখ্যা মানে আরও নরম। নতুন কোনো popup বা panel-এর নিজের scroll থাকলে তাতে `data-lenis-prevent` দিন।

**Pro-র দাম বসানো:** `src/data/plans.ts`-এ `proPrice`, যেমন `{ amount: "$9", per: "month" }`। তখন "Price at launch"-এর জায়গায় দাম দেখাবে। Plan-এর সুবিধা আর তুলনার সারিও একই file-এ।

**Homepage-এর "Popular tools":** এটা হাতে সাজানো, ব্যবহারের হিসাব নয়। `status: "live"` দেওয়া tool গুলো নিজে থেকেই আসে, প্রথম ১২টা। কোনটা আগে থাকবে সেটা `tools.ts`-এর `featured` সংখ্যা দিয়ে ঠিক হয়। যেগুলো `live` নয় সেগুলোর গায়ে "Soon" থাকে, live করলেই চলে যায়।

**Category-র রং:** `src/data/categories.ts`-এর `color`। ওই একটা রং থেকেই category-র file box, button, menu আর tint তৈরি হয় (`globals.css`-এর `tone`)। রঙের উপরে সাদা লেখা বসে, তাই সাদার সাথে contrast অন্তত ৪.৫ রাখুন। নতুন কোনো অংশে category-র রং লাগলে `style={toneOf(slug)}` আর `className="tone"` দিন, তারপর `bg-brand`, `text-brand-text` লিখলেই সেই রং আসবে। রং বদলালে category-র icon-গুলোর রংও বদলাতে হবে।

**Writing & Text:** কোন app-এ কত অক্ষর ধরে সেটা `src/lib/text/count.ts`-এর `limits`-এ, app নিয়ম বদলালে শুধু ওখানে বদলাবেন। Syllable গোনার নিয়ম `src/lib/text/syllables.ts`-এ, আর যেসব শব্দ নিয়ম মানে না সেগুলো `src/data/syllables.ts`-এ। ওই তালিকা CMU Pronouncing Dictionary থেকে বানানো, licence-এর লেখাটা ফাইলের শুরুতে আছে, মুছবেন না। Morse-এর শব্দ `morse-sound.ts` অঙ্ক কষে বানায়। কেউ যা লেখে তা কোথাও পাঠানো বা রাখা হয় না।

**Health & Fitness:** ক্যালরির সূত্র আর পানির হিসাব `src/lib/health/body.ts`-এ, one rep max `strength.ts`-এ, ঘুমের ঘণ্টা (CDC) `sleep.ts`-এ, মাসিকের দিন `cycle.ts`-এ, reaction-এর গড় `reaction.ts`-এ। ১২০০ (মেয়ে) আর ১৫০০ (ছেলে) ক্যালরির নিচে কোনো লক্ষ্য দেখানো হয় না, এই সীমা `lowest`-এ, এটা কমাবেন না। Period আর Ovulation-এর তারিখ কোথাও রাখা হয় না, link-এও যায় না। Water-এ শুধু আজ কত গ্লাস হলো সেটা visitor-এর browser-এ থাকে।

**Education:** Grade-এর নম্বর আর Honors/AP-র বাড়তি নম্বর `src/lib/education/gpa.ts`-এ (College Board-এর scale)। Grade শুধু visitor-এর browser-এ থাকে (`allfreetools.gpa`)। Multiplication Chart-এর PDF কোনো library ছাড়া `table-pdf.ts` নিজে লেখে। Typing-এর গড় ৫২ (Aalto University, ১,৬৮,০০০ জন) `typing.ts`-এর `AVERAGE`-এ। Type করার সময় header আর আশেপাশের লেখা মিলিয়ে যায়: `html`-এ `data-quiet` বসে, আর যে অংশে `data-hush` আছে সেগুলো লুকায় (`globals.css`)।

**Development (Binary to Decimal, XML Formatter):** Binary-র সব হিসাব `src/lib/code/bases.ts`-এ, `BigInt` দিয়ে, তাই শত অঙ্কের সংখ্যাও শেষ অঙ্ক পর্যন্ত ঠিক থাকে (`tsconfig.json`-এর `target` এজন্য ES2020)। XML পড়া, ভুল ধরা, ঠিক করা আর সাজানো `src/lib/code/xml.ts`-এ, কোনো library ছাড়া। নতুন কোনো ভুল চিনতে শেখাতে `report` (পড়া চলবে) বা `stop` (পড়া থামবে) দিয়ে একটা অংশ যোগ করুন, ঠিক করার উপায় থাকলে `fix` দিন। ফলাফল দেখানোর অংশ `src/components/code/code-view.tsx`: শুধু চোখের সামনের লাইনগুলো আঁকে, তাই পাঁচ লাখ লাইনেও আটকায় না। JSON বা HTML formatter বানালে এটাই ব্যবহার করুন। কারো লেখা বা file কোথাও পাঠানো বা রাখা হয় না।

**Merge PDF:** PDF পড়া, page-এর ছবি আঁকা আর page copy করা হয় [PDF.js](https://mozilla.github.io/pdf.js/) দিয়ে (Mozilla-র, Apache-2.0 licence, `package.json`-এ version নির্দিষ্ট করা)। এটা page-এর সাথে link, form আর bookmark-ও আনে। তার উপর আমাদের কাজ `src/lib/pdf/merge.ts`-এ: page ঘোরানো, প্রতিটা file-এর bookmark, একই নামের form field আলাদা করা আর শেষে file টা আবার খুলে page গোনা। `objects.ts` PDF.js-এর লেখা PDF-এর ভেতরটা পড়ে আর বদলায়, `make.ts` ছবি থেকে আর ফাঁকা page থেকে PDF বানায়। PDF.js-এর worker-এ আমাদের একটাই বদল আছে, সেটা `scripts/copy-runtime.mjs`-এর শেষে। PDF.js-এর version বাড়ালে ওই জায়গাটা দেখে নিন, না মিললে build নিজেই থেমে যায়। Split PDF বা Rotate PDF বানালে `use-pdf-files.ts`, `page-card.tsx` আর `use-sortable.ts` আবার ব্যবহার করা যাবে।

**Caesar Cipher:** Key খুঁজে বের করার জন্য ২৫টা key দিয়েই পড়ে দেখা হয়, আর ইংরেজিতে কোন অক্ষরের পরে কোনটা কত ঘন ঘন আসে তার সাথে মেলানো হয় (`findKey`)। অন্য ভাষার জন্য সব key-র তালিকা আছে। এটা খেলা আর শেখার জন্য, আসল গোপন তথ্যের জন্য না, page-এও সেটা লেখা আছে।

**CPM Calculator:** কোনো বাজারদর বা গড় CPM লেখা নেই, কারণ যাচাই করা সংখ্যা ছাড়া সেটা দেওয়া ঠিক হতো না। Example-গুলো বানানো, page-এ সেটা বলা আছে।

**Social Media:** Discord-এর ৯টা style আর code বানানো `src/lib/social/discord.ts`-এ। সব time zone আর ঘড়ি বদলানোর নিয়ম browser-এর নিজের তালিকা থেকে আসে, আলাদা library নেই। Visitor-এর শহরের তালিকা শুধু তার browser-এ থাকে (`allfreetools.places`)। Instagram-এর অক্ষরগুলো `src/lib/social/fonts.ts`-এ; নতুন look যোগ করতে `fonts` list-এ এক লাইন দিন। @নাম, #tag আর link সবসময় সাধারণ অক্ষরে থাকে, না হলে কাজ করে না।

**Pro ব্যাজ:** মুকুটটা `public/assets/crown.svg`, রং আর লেখা `src/components/ui/badge.tsx` আর `src/components/tools/plan-badge.tsx`-এ।

**Menu:** উপরের bar-এ কোন category থাকবে সেটা `src/data/menu.ts`-এর `quickLinks`। "All tools"-এ বামে সব category, ডানে বাছাই করা category-র সর্বোচ্চ ৯টা tool, তাই tool বাড়লেও menu লম্বা হয় না। কোন tool আগে আসবে সেটা `menuFirst`, আর বড় category ছোট list-এ ভাগ করতে `menuLists`। যে tool এখনো চালু হয়নি সেটা menu-তে আসে না, শুধু category page-এ থাকে। Desktop menu `src/components/layout/main-nav.tsx`, phone-এর menu `mobile-menu.tsx`। Footer-এ শুধু চালু (`live`) tool আসে।

**File box:** `src/components/workspace/drop-zone.tsx`। রং নিজে থেকেই category অনুযায়ী বদলায়। পাশের তীর চিহ্নের menu-তে নতুন উপায় যোগ করতে `others` দিন।

**Homepage-এর চলন্ত ছবি:** সব `public/assets/home/`-এ, আলাদা SVG file হিসেবে। Animation file-এর ভেতরেই CSS দিয়ে লেখা, তাই page-এর code-এ কোনো drawing নেই। `hero.svg` হিরোর window, আর `photo.svg`, `units.svg` "Small jobs" section-এর প্রথম দুটো ছবি (এগুলো scroll করে কাছে গেলে তবেই load হয়)। ওই section-এর finance আর games-এর ছবি দুটো সাধারণ HTML, `spotlights.tsx`-এ। Hero-র ছবি পাঁচটা কাজ করে দেখায়, প্রতিটা ৪ সেকেন্ড। Search box-এর লেখাগুলো (`typing-hint.tsx`-এর `examples`) একই ক্রমে একই সময়ে চলে, তাই একটা বদলালে অন্যটাও মিলিয়ে নেবেন। যাদের device-এ কম নড়াচড়া চালু, তাদের কাছে সব স্থির থাকে।

**Blog:** প্রতিটা লেখা `src/content/blog/`-এ একটা file। নতুন লেখা দিতে একটা file বানিয়ে `src/content/blog/index.ts`-এর `posts`-এ তার নাম যোগ করুন, সবচেয়ে নতুনটা আগে। List, নিজের page (`/blog/<slug>/`) আর sitemap নিজে থেকেই হয়ে যায়।

**Help আর Contact:** Help-এর প্রশ্নগুলো `src/app/(info)/help/page.tsx`-এর `groups`-এ। Contact page-এ email দেখাতে `NEXT_PUBLIC_CONTACT_EMAIL` বসান। না থাকলে page নিজেই বলে দেয় যে ঠিকানা এখনো দেওয়া হয়নি।

**ভাষা:** Footer আর mobile menu-র "English" button-এর list `src/data/languages.ts`-এ। এখন শুধু English চালু, বাকিগুলো দেখা যায় কিন্তু বাছা যায় না। কোনো ভাষার page তৈরি হলে তার পাশে `ready: true` দিন, আর `language-picker.tsx`-এ সেই ভাষার ঠিকানায় যাওয়ার অংশটা যোগ করুন।

**Icon:** সব `public/icons`-এ, একেকটা আলাদা SVG file। ঠিকানা page-এর মতোই: category `public/icons/image.svg`, tool `public/icons/image/crop-image.svg`, homepage-এর চারটা ধাপ `public/icons/steps/`। মাপ 48 × 48, কোণা 8px। বদলাতে চাইলে একই নামে নতুন SVG বসালেই হয়, code-এ হাত দিতে হয় না। দেখানোর component `src/components/tools/icon-tile.tsx`। Browser একদিন পর্যন্ত পুরোনো icon মনে রাখতে পারে।

**Hover:** দুইটা class, দুটোই `src/app/globals.css`-এ। Card `lift` (category-র রঙে হালকা বদলায়, shadow নেই), button `sweep`। Button-এর উপর দিয়ে কোন রং বইবে সেটা `src/components/ui/button.tsx`-এর `--sweep`। CTA button-এ `variant="amber"` দিন, tool-এর ভেতরের button-এ কিছু দিতে হয় না।

## Newsletter চালু করা

Footer-এর form (`src/components/layout/newsletter-form.tsx`) এখন কোথাও email পাঠায় না। কেউ Subscribe চাপলে লেখা আসে যে newsletter এখনো চালু হয়নি, ঠিকানা রাখা হয়নি।

1. `NEXT_PUBLIC_NEWSLETTER_URL`-এ আপনার server-এর ঠিকানা দিন। Form সেখানে `POST {"email": "..."}` পাঠাবে।
2. Server ঠিকানাটা email service-এ (Mailchimp, Brevo, Kit) দেবে। Service-এর গোপন key শুধু server-এ রাখবেন, `NEXT_PUBLIC_` নামে নয়।
3. Service-এ double opt-in চালু রাখুন। 2xx উত্তর পেলে form বলে একটা confirm email পাঠানো হয়েছে, তাই email টা সত্যিই যেতে হবে।

## Go API যুক্ত করা

1. `NEXT_PUBLIC_API_URL` দিন (`.env.example` দেখুন)।
2. `src/lib/api/types.ts`-এর type গুলো backend-এর সাথে মিলিয়ে নিন। এগুলো প্রস্তাব, চূড়ান্ত নয়।
3. `src/components/workspace/file-workspace.tsx`-এর Start button-এ `createJob` আর `getJob` বসান। Uploading, Processing, Ready আর Failed অবস্থার UI `file-row.tsx`-এ তৈরি আছে।
4. Tool টা সত্যি কাজ করলে `tools.ts`-এ `status: "live"` দিন। তখন Start button চালু হবে, আর page টা sitemap ও Google-এ যাবে।

## Launch-এর আগে

- [ ] `src/config/site.ts`-এ file মোছার সময় (`deletedAfter`) আর কী রাখা হয় (`kept`)
- [ ] Privacy Policy, Terms আর Contact page-এর লেখা (এখন search engine থেকে লুকানো)
- [ ] Newsletter চালু করার আগে Privacy Policy-তে email জমা রাখার কথা লেখা
- [ ] Pro-র দাম আর limit
- [ ] Background Remover-এর network-এর licence (`engine/README.md` দেখুন): commercial ব্যবহারের অনুমতি পরিষ্কার নয়
- [ ] HEIC খোলার জন্য HEVC patent-এর বিষয়ে আইনি মত
- [ ] Homepage-এর "What happens to your file" অংশের চারটা কথা backend-এ সত্যি হওয়া: HTTPS upload, live progress, save করার আগে preview, আর নিজে থেকে file মুছে যাওয়া

ব্যবহার করা software-এর licence: `public/licenses.txt`। Font: Archivo, Archivo Narrow আর JetBrains Mono (শুধু Typing Test-এ), SIL Open Font License (`src/app/fonts/OFL.txt`)।
