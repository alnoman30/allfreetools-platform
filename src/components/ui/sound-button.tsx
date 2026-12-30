"use client";

import { Volume2, VolumeX } from "lucide-react";

import { setSound, useSound } from "@/lib/sound";
import { cn } from "@/lib/utils";

/** Turns the sounds on and off. Turning them on plays one, so people hear how loud it is. */
export function SoundButton({ sample, compact, className }: { sample: () => void; /** Only the picture, for a narrow row. */ compact?: boolean; className?: string }) {
  const on = useSound();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      aria-label={compact ? (on ? "Sound on" : "Sound off") : undefined}
      title={compact ? (on ? "Turn the sound off" : "Turn the sound on") : undefined}
      onClick={() => {
        setSound(!on);
        if (!on) sample();
      }}
      className={cn("flex items-center gap-2 rounded-control text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-soft", compact ? "size-11 justify-center" : "h-10 px-3", className)}
    >
      <Icon aria-hidden className="size-5" strokeWidth={1.75} />
      {!compact && <span className="max-[23rem]:sr-only">{on ? "Sound on" : "Sound off"}</span>}
    </button>
  );
}
