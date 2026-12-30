"use client";

/** Folds the tiles of the logo and opens them again when the mouse comes to it. It always ends open. */
export function LogoMotion({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      className={className}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        for (const tile of event.currentTarget.querySelectorAll<SVGGElement>("[data-fold]")) {
          if (tile.getAnimations().some((animation) => animation.playState === "running")) continue;
          const fold = Number(tile.dataset.fold);
          tile.animate(
            [
              { transform: "rotate(0deg)", easing: "cubic-bezier(0.5, 0, 0.3, 1)" },
              { transform: `rotate(${fold}deg)`, offset: 0.36, easing: "cubic-bezier(0.3, 1.4, 0.5, 1)" },
              { transform: "rotate(0deg)" },
            ],
            // The outer tiles have further to go, so they follow a little later.
            { duration: 900, delay: Math.abs(fold) > 40 ? 50 : 0 },
          );
        }
      }}
    >
      {children}
    </span>
  );
}
