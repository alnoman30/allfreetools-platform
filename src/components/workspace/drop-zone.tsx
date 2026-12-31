"use client";

import { DropdownMenu } from "radix-ui";
import { ChevronDown, FilePlus2 } from "lucide-react";

import { cn } from "@/lib/utils";

interface DropZoneProps {
  /** Written on the drawn sheet, such as "PDF". */
  label: string;
  /** What the middle sheet shows. */
  drawing: "picture" | "lines";
  button: string;
  hint: string;
  dragging: boolean;
  onBrowse: () => void;
  /** Other ways to bring a file in. They open from the arrow next to the button. */
  others?: readonly { label: string; Icon: React.ComponentType<{ className?: string }>; onSelect: () => void }[];
}

/** The place where a file comes in, in the color of the category. The whole area opens the file dialog. */
export function DropZone({ label, drawing, button, hint, dragging, onBrowse, others = [] }: DropZoneProps) {
  return (
    <div
      onClick={onBrowse}
      className={cn(
        "on-brand group/zone cursor-pointer rounded-panel bg-[color-mix(in_oklab,var(--bg-brand)_84%,white)] p-2 transition-colors duration-200 hover:bg-brand-deep md:p-2.5",
        dragging && "bg-brand-deep",
      )}
    >
      <div
        className={cn(
          "flex min-h-72 flex-col items-center justify-center rounded-[0.25rem] border border-dashed border-white/75 bg-brand px-5 py-9 text-center text-white transition-colors duration-200 md:min-h-80",
          dragging && "border-white bg-brand-hover",
        )}
      >
        <Sheets label={label} drawing={drawing} open={dragging} />
        <div
          // The button and its menu do their own work. Without this, the area below would open the dialog again.
          onClick={(event) => event.stopPropagation()}
          className="mt-5 flex max-w-full overflow-hidden rounded-control bg-card text-foreground"
        >
          <button
            type="button"
            onClick={onBrowse}
            className="flex h-14 min-w-0 items-center gap-3 px-5 font-bold tracking-[0.02em] uppercase transition-colors duration-120 hover:bg-brand-soft focus-visible:-outline-offset-4 focus-visible:outline-brand md:px-7"
          >
            <FilePlus2 aria-hidden className="size-6 shrink-0" strokeWidth={1.75} />
            <span className="truncate">{button}</span>
          </button>
          {others.length > 0 && (
            <DropdownMenu.Root modal={false}>
              <DropdownMenu.Trigger
                aria-label="Other ways to add a file"
                className="grid w-13 shrink-0 place-items-center border-l transition-colors duration-120 hover:bg-brand-soft focus-visible:-outline-offset-4 focus-visible:outline-brand data-[state=open]:bg-brand-soft [&_svg]:transition-[rotate] [&_svg]:duration-200 data-[state=open]:[&_svg]:rotate-180"
              >
                <ChevronDown aria-hidden className="size-5" strokeWidth={2.25} />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="menu-panel z-50 min-w-60 rounded-control border bg-popover p-1.5 shadow-overlay"
                  onClick={(event) => event.stopPropagation()}
                >
                  {others.map(({ label, Icon, onSelect }) => (
                    <DropdownMenu.Item
                      key={label}
                      onSelect={onSelect}
                      className="flex h-11 cursor-pointer items-center gap-3 rounded-chip px-3 font-medium outline-none data-highlighted:bg-muted"
                    >
                      <Icon className="size-5 text-muted-foreground" />
                      {label}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}
        </div>
        <p className="mt-4 font-medium">{dragging ? "Let go to add" : "or drop files here"}</p>
        <p className="mt-1.5 max-w-120 text-sm leading-5 text-pretty">{hint}</p>
      </div>
    </div>
  );
}

/** Three sheets in one hand, like the tiles of the logo. They open when a file comes near. */
function Sheets({ label, drawing, open }: { label: string; drawing: DropZoneProps["drawing"]; open: boolean }) {
  const turn = "origin-[50%_120%] transition-[rotate,translate] duration-350 ease-lift [transform-box:fill-box]";
  return (
    <svg aria-hidden viewBox="0 0 176 92" className="h-23 w-44 overflow-visible" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <g className={cn(turn, "-rotate-24 group-hover/zone:-rotate-30", open && "-rotate-34")}>
        <Sheet />
        <path d="M71 33h22M71 41h30" />
      </g>
      <g className={cn(turn, "rotate-24 group-hover/zone:rotate-30", open && "rotate-34")}>
        <Sheet />
        <path d="M75 33h30M83 41h22" />
      </g>
      <g className={cn(turn, "group-hover/zone:-translate-y-1", open && "-translate-y-2.5")}>
        <Sheet label={label} />
        {drawing === "picture" ? (
          <>
            <circle cx="77" cy="30" r="4.5" />
            <path d="M65 56l12-13 9 9 9-11 16 16" />
          </>
        ) : (
          <path d="M72 28h16M72 37h32M72 46h32M72 55h22" />
        )}
      </g>
    </svg>
  );
}

function Sheet({ label }: { label?: string }) {
  return (
    <>
      <path d="M66 10h32l14 14v60a5 5 0 0 1-5 5H66a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5Z" className="fill-brand transition-[fill] duration-200" />
      <path d="M98 10v10a4 4 0 0 0 4 4h10" />
      {label && (
        <text x="86.5" y="78.5" textAnchor="middle" stroke="none" fill="currentColor" fontSize="13" fontWeight="700" letterSpacing="0.3">
          {label}
        </text>
      )}
    </>
  );
}
