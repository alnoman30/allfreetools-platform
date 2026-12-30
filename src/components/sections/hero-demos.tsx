"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

const noop = () => () => {};
/** True when the browser asks sites to use less data. */
const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * Short films of the tools at work. Each one links to its tool. The films load after the
 * page, play only while they are on screen, and never start by themselves for people who
 * prefer less motion or less data. They see the still picture and can press Play.
 */
export function HeroDemos({ tools }: { tools: readonly Tool[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const lessMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const lessData = useSyncExternalStore(noop, savesData, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !(lessMotion || lessData);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !playing) return;
    const videos = [...list.querySelectorAll("video")];
    const pause = () => videos.forEach((video) => video.pause());
    let onScreen = false;
    const play = () => {
      if (!onScreen || document.readyState !== "complete") return;
      videos.forEach((video) => {
        // Browsers only let silent films start without a press.
        video.muted = true;
        video.play().catch(() => {});
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) play();
      else pause();
    });
    observer.observe(list);
    window.addEventListener("load", play);
    return () => {
      observer.disconnect();
      window.removeEventListener("load", play);
      pause();
    };
  }, [playing]);

  return (
    <div className="shell pb-5 md:pb-8 lg:pb-[4svh]">
      {/* On low, wide screens the row gets narrower, so that the pictures are never cropped much. */}
      <div className="lg:mx-auto lg:max-w-[max(58rem,(34svh-4rem)*6.25+4rem)]">
        <div className="mb-1 flex justify-end lg:mb-2">
          <button
            type="button"
            onClick={() => setChoice(!playing)}
            className="-mr-2 flex h-9 items-center gap-1.5 rounded-control px-2 text-sm text-on-brand-muted transition-colors duration-120 hover:text-primary-foreground"
          >
            {playing ? <Pause aria-hidden className="size-4" strokeWidth={1.75} /> : <Play aria-hidden className="size-4" strokeWidth={1.75} />}
            {playing ? "Pause" : "Play"}
            <span className="sr-only"> the tool films</span>
          </button>
        </div>
        <ul ref={listRef} className="grid grid-cols-6 gap-2.5 md:gap-4 lg:grid-cols-5">
          {tools.map((tool, index) => (
            // Phones and tablets: two large cards, then three small ones. The smallest phones: two in a row.
            <li key={tool.slug} className={cn("max-lg:col-span-2 max-[22rem]:col-span-3 max-[22rem]:last:col-span-6", index < 2 && "max-lg:col-span-3")}>
              <ToolLink
                tool={tool}
                className="group block overflow-hidden rounded-panel bg-background text-foreground transition-[translate] duration-350 ease-lift hover:-translate-y-1 md:rounded-[0.875rem]"
              >
                <video
                  aria-hidden
                  tabIndex={-1}
                  muted
                  loop
                  playsInline
                  disablePictureInPicture
                  preload="none"
                  width={600}
                  height={500}
                  poster={`/hero/${tool.slug}.webp`}
                  src={`/hero/${tool.slug}.mp4`}
                  className={cn(
                    "pointer-events-none aspect-square w-[calc(100%+1px)] max-w-none bg-brand-soft object-cover md:max-lg:aspect-[4/3] lg:aspect-auto lg:h-[clamp(8rem,34svh-4rem,15rem)]",
                    index === tools.length - 1 && "max-[22rem]:aspect-[2/1]",
                  )}
                />
                <span
                  className={cn(
                    "block truncate px-3 pt-2 pb-2.5 text-sm font-semibold group-hover:text-brand-text max-[24rem]:px-2.5 max-[24rem]:text-[0.8125rem] max-[24rem]:tracking-tight max-[22rem]:text-xs md:px-4 md:py-3 md:text-[0.9375rem] md:leading-5 lg:max-xl:px-2.5",
                    index > 1 && "max-md:px-2 max-md:text-[0.8125rem] max-md:tracking-tight max-[24rem]:px-1.5 max-[24rem]:text-xs max-[22rem]:px-2.5",
                  )}
                >
                  {tool.name}
                </span>
              </ToolLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
