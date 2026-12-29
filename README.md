# Kitform (working name)

৮০০+ online tool-এর platform-এর frontend। এখন আছে homepage, সব tool-এর তালিকা, ১২টা category page আর ৯৬টা নমুনা tool page।

**কোনো tool এখনো আসল কাজ করে না।** File বেছে নেওয়া যায়, কিন্তু upload বা processing হয় না। প্রতিটা tool page এটা স্পষ্ট করে বলে।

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

## কোথায় কী আছে

```text
src/
  app/                    Page আর route
    tools/                /tools/, /tools/pdf/, /tools/pdf/pdf-to-word/
    (info)/               Pricing, About, Contact, Privacy, Terms, Sign in
    globals.css           সব রং, মাপ আর font size (Figma variable-এর সাথে এক)
  components/
    ui/                   shadcn/ui ধাঁচের button, dialog, switch...
    sections/             Homepage-এর একেকটা অংশ
    search/               Search bar, panel আর Ctrl K dialog
    tools/                Tool card, row, filter তালিকা, file label
    workspace/            Tool page-এর কাজের জায়গা (file, text, form)
  data/                   Tool, category, plan আর লেখা
  lib/                    Search, filter, recent tools
  lib/api/                Go API-এর জন্য type আর client
  config/site.ts          নাম, menu, file মোছার সময়
```

## সাধারণ কাজ

**নাম বদলানো:** `src/config/site.ts`-এ `name`। Logo: `src/components/brand/logo.tsx` আর `src/app/icon.svg`।

**নতুন tool যোগ করা:** `src/data/tools.ts`-এ category-র নিচে একটা লাইন যোগ করুন।

```ts
["avif-to-png", "AVIF to PNG", "Change AVIF images into PNG files.", "file-image", "i:AVIF", "i:PNG", "avif", "convert, transparent"],
```

Search, filter, category page আর নিজের page, সব জায়গায় tool টা নিজে থেকেই চলে আসবে।

**নতুন category:** `src/data/categories.ts`-এ একটা object, তারপর `tools.ts`-এ তার tool গুলো।

**Tool page-এর লেখা (ধাপ, প্রশ্ন, বর্ণনা):** `src/data/tool-content.ts`।

**Smooth scroll (Lenis):** `src/components/layout/smooth-scroll.tsx`। আরও ধীর বা দ্রুত করতে `new Lenis({ ... })`-এ `lerp` দিন: default `0.1`, ছোট সংখ্যা মানে আরও নরম। নতুন কোনো popup বা panel-এর নিজের scroll থাকলে তাতে `data-lenis-prevent` দিন।

**Popular tools বদলানো:** `tools.ts`-এ `featured` সংখ্যা। এটা হাতে সাজানো, ব্যবহারের হিসাব নয়।

## Go API যুক্ত করা

1. `NEXT_PUBLIC_API_URL` দিন (`.env.example` দেখুন)।
2. `src/lib/api/types.ts`-এর type গুলো backend-এর সাথে মিলিয়ে নিন। এগুলো প্রস্তাব, চূড়ান্ত নয়।
3. `src/components/workspace/file-workspace.tsx`-এর Start button-এ `createJob` আর `getJob` বসান। Uploading, Processing, Ready আর Failed অবস্থার UI `file-row.tsx`-এ তৈরি আছে।
4. Tool টা সত্যি কাজ করলে `tools.ts`-এ `status: "live"` দিন। তখন Start button চালু হবে, আর page টা sitemap ও Google-এ যাবে।

## Launch-এর আগে

- [ ] আসল নাম আর logo
- [ ] `src/config/site.ts`-এ file মোছার সময় (`deletedAfter`) আর কী রাখা হয় (`kept`)
- [ ] Privacy Policy, Terms আর Contact page-এর লেখা (এখন search engine থেকে লুকানো)
- [ ] Pro-র দাম আর limit
- [ ] Homepage-এর "What happens to your file" অংশের চারটা কথা backend-এ সত্যি হওয়া: HTTPS upload, live progress, save করার আগে preview, আর নিজে থেকে file মুছে যাওয়া

Font: Archivo ও Archivo Narrow, SIL Open Font License (`src/app/fonts/OFL.txt`)।
