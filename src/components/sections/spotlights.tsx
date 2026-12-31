import Link from "next/link";
import { ArrowRight, ArrowLeftRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { IconTile } from "@/components/tools/icon-tile";
import { ToolLink } from "@/components/tools/tool-link";
import { Button } from "@/components/ui/button";
import { categoryHref, getTool, toneOf, toolId, toolIcon } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Four groups up close. The pictures are drawn here and show what the tools really answer. */
const spots = [
  {
    category: "image",
    title: "Get a picture ready",
    body: "Cut out the background, crop it, make it smaller or change its format. You see the result before you save it.",
    link: "Open the image tools",
    tools: ["image/background-remover", "image/image-compressor", "image/heic-to-jpg", "image/image-upscaler"],
    Picture: PhotoPicture,
  },
  {
    category: "unit-converters",
    title: "Switch units while you type",
    body: "Pounds and ounces, inches as a fraction, an oven that only knows Fahrenheit. Type in either box and the other one follows.",
    link: "Open the unit converters",
    tools: ["unit-converters/kg-to-lbs", "unit-converters/cm-to-inches", "unit-converters/fahrenheit-to-celsius", "unit-converters/mm-to-inches"],
    Picture: UnitPicture,
  },
  {
    category: "business-finance",
    title: "Know what it costs before you sign",
    body: "Put in a loan, a savings plan or a price tag, and see the whole sum. Charts show how it changes from year to year.",
    link: "Open the finance tools",
    tools: ["business-finance/loan-calculator", "business-finance/401k-calculator", "business-finance/budget-calculator", "business-finance/tip-calculator"],
    Picture: LoanPicture,
  },
  {
    category: "fun-games",
    title: "Take five minutes off",
    body: "Join tiles, steer the snake or beat the computer at Tic Tac Toe. The games open right on the page, full screen if you like.",
    link: "Open the games",
    tools: ["fun-games/2048-game", "fun-games/snake-game", "fun-games/tic-tac-toe", "fun-games/cps-test"],
    Picture: TilesPicture,
  },
] as const;

export function Spotlights() {
  return (
    <section aria-labelledby="spot-title" className="section-y border-t">
      <div className="shell">
        <SectionHeading
          id="spot-title"
          title="Small jobs, done in a minute"
          description="Each tool does one thing and has a page of its own, so there is nothing to look for once you are there."
        />
        <div className="grid gap-14 lg:gap-24">
          {spots.map(({ category, title, body, link, tools, Picture }, index) => (
            <div key={category} style={toneOf(category)} className="tone grid items-center gap-x-10 gap-y-7 lg:grid-cols-2 xl:gap-x-20">
              <div
                className={cn(
                  "flex aspect-[4/3] items-center justify-center overflow-hidden rounded-panel bg-brand-soft p-[6%] sm:aspect-[8/5] [&>*]:shrink-0",
                  index % 2 === 1 && "lg:order-last",
                )}
              >
                <Picture />
              </div>
              <div className="lg:max-w-135">
                <h3 className="text-[1.625rem] leading-8 font-bold tracking-[-0.02em] text-balance lg:text-[2.125rem] lg:leading-10">{title}</h3>
                <p className="mt-3 text-pretty text-muted-foreground md:text-lead">{body}</p>
                <ul className="mt-5 grid gap-x-3 gap-y-1 sm:grid-cols-2">
                  {tools
                    .flatMap((id) => getTool(id) ?? [])
                    .map((tool) => (
                      <li key={toolId(tool)}>
                        <ToolLink
                          tool={tool}
                          className="-ml-2 flex min-h-12 items-center gap-3 rounded-control px-2 font-medium transition-colors duration-120 hover:bg-brand-soft"
                        >
                          <IconTile src={toolIcon(tool)} size="sm" />
                          {tool.name}
                        </ToolLink>
                      </li>
                    ))}
                </ul>
                <Button asChild variant="amber" className="mt-6">
                  <Link href={categoryHref(category)}>
                    {link}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const paper = "rounded-panel border bg-card";

function PhotoPicture() {
  const formats = ["heic-to-jpg", "png-to-jpg", "webp-to-png"];
  return (
    <div aria-hidden className="relative aspect-[6/5] h-[min(100%,22rem)] min-h-0 max-w-[82%]">
      <div className={cn(paper, "size-full overflow-hidden p-2 md:p-2.5")}>
        {/* eslint-disable-next-line @next/next/no-img-element -- the same small still as in the hero */}
        <img src="/hero/background-remover.webp" alt="" width={600} height={500} loading="lazy" decoding="async" className="size-full rounded-control object-cover" />
      </div>
      {formats.map((slug, index) => (
        <IconTile
          key={slug}
          src={`/icons/image/${slug}.svg`}
          className={cn("absolute size-[19%]", ["top-[8%] -left-[11%]", "top-[42%] -right-[11%]", "bottom-[8%] -left-[11%]"][index])}
        />
      ))}
    </div>
  );
}

function UnitPicture() {
  const rows = [
    ["5 kg", "11 lb 0.4 oz"],
    ["10 kg", "22 lb 0.7 oz"],
    ["50 kg", "110 lb 3.7 oz"],
  ];
  return (
    <div aria-hidden className={cn(paper, "w-full max-w-120 p-4 tabular-nums md:p-6")}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2 md:gap-3">
        <div>
          <p className="mb-1.5 text-sm font-medium">Kilograms</p>
          <p className="flex h-14 items-center justify-between rounded-control border border-input px-3 md:h-17 md:px-4">
            <span className="text-2xl font-bold md:text-[2rem]">70</span>
            <span className="text-tertiary">kg</span>
          </p>
        </div>
        <span className="mb-2.5 grid size-9 place-items-center rounded-full border border-input text-brand-text md:mb-3.5 md:size-10">
          <ArrowLeftRight className="size-4.5" />
        </span>
        <div>
          <p className="mb-1.5 text-sm font-medium">Pounds</p>
          <p className="flex h-14 items-center justify-between rounded-control border border-brand-line bg-brand-tint px-3 md:h-17 md:px-4">
            <span className="text-2xl font-bold md:text-[2rem]">154.32</span>
            <span className="text-tertiary">lb</span>
          </p>
        </div>
      </div>
      <dl className="mt-3 max-sm:hidden md:mt-4">
        {rows.map(([from, to]) => (
          <div key={from} className="flex h-10 items-center justify-between border-t">
            <dt className="text-muted-foreground">{from}</dt>
            <dd className="font-semibold">{to}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** $250,000 over 30 years at 6.5%: what is still owed at the end of every second year. */
const owed = Array.from({ length: 15 }, (_, index) => {
  const rate = 0.065 / 12;
  const paid = (index + 1) * 24;
  return (1 - ((1 + rate) ** paid - 1) / ((1 + rate) ** 360 - 1)) * 100;
});

function LoanPicture() {
  return (
    <div aria-hidden className={cn(paper, "flex w-full max-w-120 flex-col p-4 md:p-6")}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Monthly payment</p>
          <p className="text-[1.75rem] leading-9 font-bold tracking-[-0.02em] tabular-nums md:text-[2.375rem] md:leading-12">$1,580.17</p>
        </div>
        <p className="text-right text-sm leading-5 text-muted-foreground">
          $250,000
          <br />
          30 years at 6.5%
        </p>
      </div>
      <div className="mt-4 flex h-28 items-end gap-[2.5%] border-b sm:h-36 md:mt-6">
        <span className="h-full flex-1 rounded-t-[3px] bg-brand" />
        {owed.slice(0, 14).map((share, index) => (
          <span key={index} className="flex-1 rounded-t-[3px] bg-brand" style={{ height: `${share.toFixed(1)}%`, opacity: 1 - index * 0.045 }} />
        ))}
      </div>
      <p className="mt-2 flex justify-between text-sm text-tertiary">
        <span>Today</span>
        <span>What you still owe</span>
        <span>28 years</span>
      </p>
    </div>
  );
}

function TilesPicture() {
  const board = [
    [2, 4, 16, 64],
    [0, 8, 32, 128],
    [4, 2, 256, 512],
    [0, 0, 4, 1024],
  ];
  const looks: Record<number, string> = {
    0: "bg-brand-tint",
    2: "bg-card",
    4: "bg-[#fff1cc]",
    8: "bg-[#ffd985]",
    16: "bg-[#ffc247]",
    32: "bg-[#ff9f45]",
    64: "bg-[#cc4d10] text-white",
    128: "bg-[#cf3b26] text-white",
    256: "bg-[#cc2f67] text-white",
    512: "bg-[#9a3fb0] text-white",
    1024: "bg-[#5b46d6] text-white",
  };
  return (
    <div aria-hidden className="grid aspect-square h-full max-w-full grid-cols-4 gap-[3%] rounded-panel bg-brand p-[2.6%]">
      {board.flat().map((value, index) => (
        <span key={index} className={cn("@container grid place-items-center rounded-chip font-bold tabular-nums", looks[value], !value && "opacity-30")}>
          <span className={value > 999 ? "text-[34cqw]" : "text-[40cqw]"}>{value || ""}</span>
        </span>
      ))}
    </div>
  );
}
